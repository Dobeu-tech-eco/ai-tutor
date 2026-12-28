import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/booking/route";
import { newAttemptId } from "@/components/BookingForm";

const { send } = vi.hoisted(() => ({ send: vi.fn() }));
vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));
vi.mock("@/lib/ratelimit", () => ({
  checkRateLimit: vi.fn().mockResolvedValue({ ok: true }),
  clientIp: () => "127.0.0.1",
}));

const attemptId = "3f8a2c1e-9b4d-4e6f-a1c2-5d7e8f901234";
const booking = { name: "Example Learner", email: "learner@example.invalid", goal: "Weekly reports" };

async function book(extra: Record<string, unknown> = {}) {
  const res = await POST(new Request("http://test/api/booking", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...booking, attemptId, ...extra }),
  }));
  return { status: res.status, body: await res.json() };
}

/** The idempotency key passed to the mail client on each send. */
const keys = () => send.mock.calls.map(([, options]) => options?.idempotencyKey as string);

beforeEach(() => {
  send.mockReset().mockResolvedValue({ data: { id: "sent" }, error: null });
  vi.stubEnv("RESEND_API_KEY", "re_fixture");
  vi.stubEnv("BOOKING_FROM_EMAIL", "from@example.invalid");
  vi.stubEnv("BOOKING_TO_EMAIL", "owner@example.invalid");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("a retried booking", () => {
  it("repeats the reference, the message and the idempotency key", async () => {
    const first = await book();
    // Padding and letter case in the id do not make it a new request.
    const retry = await book({ attemptId: attemptId.toUpperCase(), name: `  ${booking.name} ` });

    expect(first.body).toEqual({ ok: true, reference: expect.stringMatching(/^LWD-[0-9A-F]{8}$/) });
    expect(retry).toEqual(first);
    expect(send.mock.calls[1]).toEqual(send.mock.calls[0]);
    expect(keys()[0]).toMatch(/^booking\/[0-9a-f]{64}$/);
  });

  it("puts no visitor detail or attempt id in the key", async () => {
    await book();
    for (const value of [...Object.values(booking), attemptId]) expect(keys()[0]).not.toContain(value);
  });

  it.each(["name", "email", "goal"] as const)("changes key and reference with the %s", async (field) => {
    const first = await book();
    const other = await book({ [field]: field === "email" ? "other@example.invalid" : "Other" });
    expect(keys()[1]).not.toBe(keys()[0]);
    expect(other.body.reference).not.toBe(first.body.reference);
  });

  it("changes the key with the recipient", async () => {
    await book();
    vi.stubEnv("BOOKING_TO_EMAIL", "second@example.invalid");
    await book();
    expect(keys()[1]).not.toBe(keys()[0]);
  });

  it("gives another attempt its own key and reference", async () => {
    const first = await book();
    const other = await book({ attemptId: "7c1b0a2d-1111-4222-8333-944455556666" });
    expect(keys()[1]).not.toBe(keys()[0]);
    expect(other.body.reference).not.toBe(first.body.reference);
  });

  // Resend's two answers for a key it has seen: still sending, or used for other content.
  it.each(["concurrent_idempotent_requests", "invalid_idempotent_request"])(
    "does not confirm a booking on %s",
    async (name) => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      send.mockResolvedValueOnce({ data: null, error: { name, message: "conflict" } });
      expect(await book()).toEqual({
        status: 502,
        body: { error: "Could not send your request. Please retry." },
      });
    },
  );

  it("sends a request without an id as before, with no key", async () => {
    const first = await book({ attemptId: undefined });
    const second = await book({ attemptId: undefined });
    expect(send.mock.calls.map((call) => call.length)).toEqual([1, 1]);
    expect(second.body.reference).not.toBe(first.body.reference);
  });

  it.each(["", "not-a-uuid", 7])("refuses the id %j without sending", async (bad) => {
    expect((await book({ attemptId: bad })).status).toBe(400);
    expect(send).not.toHaveBeenCalled();
  });
});

describe("the form's attempt id", () => {
  const V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

  it("uses randomUUID where the browser has it", () => {
    expect(newAttemptId()).toMatch(V4);
  });

  it.each([0, 255])("builds a version 4 id from random bytes of %i", (byte) => {
    const source = {
      getRandomValues: <T extends ArrayBufferView | null>(array: T) => {
        (array as unknown as Uint8Array).fill(byte);
        return array;
      },
    };
    expect(newAttemptId(source)).toMatch(V4);
  });

  it("gives none when there is no random source", () => {
    expect(newAttemptId({})).toBeUndefined();
  });
});
