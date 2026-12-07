import { Hero } from "@/components/hero/Hero";
import { DoorsSection } from "@/components/doors/DoorsSection";
import { StorySection } from "@/components/story/StorySection";
import { CtaSection } from "@/components/cta/CtaSection";
import { SiteFooter } from "@/components/cta/SiteFooter";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <DoorsSection />
        <StorySection />
        <CtaSection />
      </main>
      <SiteFooter />
    </>
  );
}
