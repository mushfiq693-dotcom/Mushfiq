import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { doors, getDoor } from "@/content/doors";
import { getProjectsForDoor } from "@/content/projects";
import { Room } from "@/components/room/Room";

type Params = { params: Promise<{ door: string }> };

// Only the four doors exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return doors.map((d) => ({ door: d.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const door = getDoor((await params).door);
  if (!door) return {};
  return {
    title: `${door.roomTitle} · Toji`,
    description: door.roomSubtitle,
  };
}

export default async function RoomPage({ params }: Params) {
  const door = getDoor((await params).door);
  if (!door) notFound();
  return <Room door={door} projects={getProjectsForDoor(door.id)} />;
}
