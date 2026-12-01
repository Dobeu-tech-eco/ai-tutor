import { Mark } from "@/components/Mark";

export default function Navbar() {
  return (
    <header className="site-head">
      <div className="wrap">
        <a className="brand" href="/" aria-label="Learn with Dobeu, home">
          <Mark size={28} />
          Learn with Dobeu
        </a>
      </div>
    </header>
  );
}
