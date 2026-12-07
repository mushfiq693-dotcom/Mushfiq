import { Hero } from "@/components/hero/Hero";
import { DoorsSection } from "@/components/doors/DoorsSection";

export default function Home() {
  return (
    <main>
      <Hero />
      <DoorsSection />

      {/* Anchors for the nav. Each is replaced by its real section in a later phase. */}
      <section id="story" className="pending" aria-label="My story">
        <p>My story arrives in Phase 5.</p>
      </section>
      <section id="contact" className="pending" aria-label="Contact">
        <p>Contact arrives in Phase 6.</p>
      </section>
    </main>
  );
}
