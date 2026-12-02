import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import RequestReceivedPage from "@/app/request-received/page";

it("renders the updated request-received copy and links", () => {
  const html = renderToStaticMarkup(createElement(RequestReceivedPage));

  expect(html).toContain("Thanks — we&#x27;ve got it.");
  expect(html).toContain("within 2 business days");
  expect(html).toContain('href="mailto:jeremyw@dobeu.net">jeremyw@dobeu.net</a>');
  expect(html).toContain('href="/terms">Session Terms</a>');
  expect(html).not.toMatch(/within a day|confirmation email|no payment is taken/i);
});
