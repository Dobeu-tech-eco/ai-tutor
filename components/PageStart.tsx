import { CookieBanner } from "./CookieBanner";

/** First on every page: the skip link, then the cookie notice that sits over the page. */
export default function PageStart() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to main content</a>
      <CookieBanner />
    </>
  );
}
