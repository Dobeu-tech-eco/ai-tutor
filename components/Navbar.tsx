import { Mark } from "@/components/Mark";

export default function Navbar({ showRoute = false }: { showRoute?: boolean }) {
  return (
    <header className="site-head">
      <div className="wrap">
        <a className="brand" href="/" aria-label="Learn with Dobeu, home">
          <Mark />
          Learn with Dobeu
        </a>
        <a className="studio-link" href="https://dobeu.net/">dobeu.net</a>
      </div>
      {showRoute && (
        <div className="header-route" aria-hidden="true">
          <span className="header-route-fill" />
          {["hero", "session", "starting-points", "before-booking"].map((section) => (
            <span className="header-station" data-section={section} key={section} />
          ))}
        </div>
      )}
    </header>
  );
}
