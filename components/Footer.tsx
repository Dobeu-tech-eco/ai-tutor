import Preferences from "./Preferences";
import { SESSION_CONTACT_EMAIL } from "@/lib/contact";

const LINKS = [
  { label: "Privacy Policy", href: "https://dobeu.net/privacy" },
  { label: "Session Terms", href: "https://dobeu.net/session-terms" },
  { label: "Explore Dobeu projects", href: "https://dobeu.net" },
] as const;

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <Preferences />
        <p>
          Dobeu Tech Solutions LLC, a New Jersey limited liability company ·{" "}
          <a href={`mailto:${SESSION_CONTACT_EMAIL}`}>{SESSION_CONTACT_EMAIL}</a>
        </p>
        <nav aria-label="Legal">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
