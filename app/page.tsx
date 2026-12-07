import { Hero } from "@/components/hero/Hero";
import { DoorsSection } from "@/components/doors/DoorsSection";
import { StorySection } from "@/components/story/StorySection";

export default function Home() {
  return (
    <main>
      <Hero />
      <DoorsSection />

      <StorySection />

      {/* Anchor for the nav; replaced by the real section in Phase 6. */}
      <section id="contact" className="pending" aria-label="Contact">
        <p>Contact arrives in Phase 6.</p>
      </section>
    </main>
  );
}
