import type { Door } from "@/content/doors";
import { getProjectsForDoor } from "@/content/projects";
import { MotionRoom } from "@/components/motion/MotionRoom";
import { Room } from "./Room";

/** What is behind a door: the reel helix for motion, project cards for the rest. */
export function DoorRoom({ door }: { door: Door }) {
  if (door.id === "motion") return <MotionRoom door={door} />;
  return <Room door={door} projects={getProjectsForDoor(door.id)} />;
}
