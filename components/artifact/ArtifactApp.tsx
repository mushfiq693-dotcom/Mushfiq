"use client";

import { getDoor } from "@/content/doors";
import { getProjectsForDoor } from "@/content/projects";
import { useAppPath } from "@/lib/app-router";
import { Room } from "@/components/room/Room";

/**
 * The artifact copy is one HTML document: the home page, or a room when
 * the hash names one (#work-web-dev). See lib/app-router.tsx.
 */
export function ArtifactApp({ home }: { home: React.ReactNode }) {
  const door = getDoor(useAppPath().replace(/^\/work\//, ""));
  if (!door) return <>{home}</>;
  return <Room key={door.id} door={door} projects={getProjectsForDoor(door.id)} />;
}
