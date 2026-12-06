import Hero from "@/components/Hero";
import About from "@/components/About";
import Work from "@/components/Work";
import WhatIDo from "@/components/WhatIDo";
import TechStack from "@/components/TechStack";
import SocialLinks from "@/components/SocialLinks";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="relative bg-zinc-950">
      <SocialLinks />

      <div className="relative z-10">
        <Hero />
        <About />
        <Work />
        <WhatIDo />
        <TechStack />
        <Contact />
        <Footer />
      </div>
    </main>
  );
}