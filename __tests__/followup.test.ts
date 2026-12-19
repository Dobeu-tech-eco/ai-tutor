import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import GlobalError from "@/app/error";
import NotFound from "@/app/not-found";
import RequestReceived from "@/app/request-received/page";

it("keeps recovery and receipt pages on the same keyboard-accessible shell", () => {
  const error = createElement(GlobalError, { error: new Error("Internal detail"), reset() {} });
  for (const page of [error, createElement(NotFound), createElement(RequestReceived)]) {
    const html = renderToStaticMarkup(page);
    expect(html).toContain('href="#main"');
    expect(html).toMatch(/<main id="main"[^>]*tabindex="-1"/i);
    expect(html).toContain("Appearance");
    expect(html).toContain('href="https://dobeu.net/"');
  }
  const html = renderToStaticMarkup(error);
  expect(html).toContain("Try again");
  expect(html).not.toContain("Internal detail");
});
