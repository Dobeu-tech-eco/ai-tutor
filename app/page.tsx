import PageStart from "@/components/PageStart";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import HowItWorks from "@/components/HowItWorks";
import WhoItsFor from "@/components/WhoItsFor";
import SessionFacts from "@/components/SessionFacts";
import BookingForm from "@/components/BookingForm";
import Footer from "@/components/Footer";
import { LandingMotion } from "@/components/LandingMotion";
import { StructuredData } from "@/components/StructuredData";

export const metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <PageStart />
      <div className="lp">
        <Navbar showRoute />
        <main id="main" tabIndex={-1}>
          <Hero />
          <HowItWorks />
          <WhoItsFor />
          <SessionFacts />
          <BookingForm />
        </main>
        <Footer />
        <LandingMotion />
        <StructuredData />
      </div>
    </>
  );
}
