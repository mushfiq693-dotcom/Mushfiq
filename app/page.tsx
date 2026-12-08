import { Hero } from "@/components/hero/Hero";
import { DoorsSection } from "@/components/doors/DoorsSection";
import { StorySection } from "@/components/story/StorySection";
import { CtaSection } from "@/components/cta/CtaSection";
import { SiteFooter } from "@/components/cta/SiteFooter";

export default function Home() {
  const home = (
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
  // The artifact copy (npm run build:artifact) also serves the rooms from
  // this one page, by hash. The flag is inlined at build time, so the real
  // site's build drops this branch and never bundles the rooms here.
  if (process.env.NEXT_PUBLIC_ARTIFACT === "1") {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { ArtifactApp } = require("@/components/artifact/ArtifactApp") as typeof import("@/components/artifact/ArtifactApp");
    return <ArtifactApp home={home} />;
  }
  return home;
}
