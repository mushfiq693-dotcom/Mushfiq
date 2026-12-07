import { Hero } from "@/components/hero/Hero";

export default function Home() {
  return (
    <main>
      <Hero />

      {/* Anchors for the nav. Each is replaced by its real section in a later phase. */}
      <section id="doors" className="pending" aria-label="Doors">
        <p>The doors arrive in Phase 2 and 3.</p>
      </section>
      <section id="story" className="pending" aria-label="My story">
        <p>My story arrives in Phase 5.</p>
      </section>
      <section id="contact" className="pending" aria-label="Contact">
        <p>Contact arrives in Phase 6.</p>
      </section>
    </main>
  );
}
