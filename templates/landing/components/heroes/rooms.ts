import type { RoomsScene, Stay } from "@/lib/content";

/* The one rule of the room calendar, kept apart from the drawing: one room, one guest a night. */

export type Spot = { room: string; from: number };
export type Booking = Omit<Stay, "room"> & { room?: string };

export function blockerAt(stays: readonly Stay[], booking: Booking, spot: Spot) {
  return stays.find(
    (other) => other.id !== booking.id && other.room === spot.room && other.from < spot.from + booking.nights && spot.from < other.from + other.nights,
  );
}

export const insideWeek = (scene: RoomsScene, booking: Booking, from: number) => from >= 0 && from + booking.nights <= scene.days.length;

/** First room with those nights free, top to bottom. */
export const freeRoom = (scene: RoomsScene, stays: readonly Stay[], booking: Booking) =>
  scene.rooms.find((room) => !blockerAt(stays, booking, { room: room.no, from: booking.from }))?.no;

export const dates = (scene: RoomsScene, from: number, nights: number) => {
  const last = scene.days[from + nights - 1];
  return nights === 1 ? scene.days[from].name : `${scene.days[from].name} - ${last.name}`;
};

export const initials = (guest: string) =>
  guest
    .split(" ")
    .filter((part) => part !== "ve")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
