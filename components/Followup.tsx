import type { ReactNode } from "react";
import PageStart from "./PageStart";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function Followup({ children }: { children: ReactNode }) {
  return (
    <>
      <PageStart />
      <Navbar />
      <main id="main" className="followup" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </>
  );
}
