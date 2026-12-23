import { describe, expect, it } from "vitest";
import {
  clearOpenDoors,
  cutOffRooms,
  isUnderConstruction,
  openRooms,
  ropedOffDoors,
} from "./construction";
import type { Exhibit } from "./exhibit";
import type { Door, MuseumRoom } from "./museum";
import { resolveDisplays } from "./placement";
import type { NamedArea } from "./room";
import { startAt } from "./start";
import type { Heading } from "./stride";
import { takeStep, type Visit } from "./visit";

const backWall = { x: 0, y: 0, width: 640, height: 100 };
const backDoor = { x: 300, y: 40, width: 40, height: 60 };
const westWall = { x: 0, y: 0, width: 40, height: 360 };
const westDoor = { x: 10, y: 200, width: 30, height: 40 };
const plinth = { name: "plinth", area: { x: 400, y: 200, width: 40, height: 40 } };
const alcove = { name: "alcove", area: { x: 500, y: 200, width: 40, height: 40 } };

function room(id: string, displays: NamedArea[], ...doors: Door[]): MuseumRoom {
  return { id, layout: "gallery", collision: [backWall, westWall], doors, displays, plaques: [] };
}

function back(to: string): Door {
  return { name: "back", area: backDoor, to: { room: to, name: "back" } };
}

function west(to: string): Door {
  return { name: "west", area: westDoor, to: { room: to, name: "west" } };
}

const lobby = room("lobby", [], back("gallery"));
const gallery = room("gallery", [plinth, alcove], back("lobby"), west("attic"));
const attic = room("attic", [plinth], west("gallery"));
const rooms = [lobby, gallery, attic];

function exhibit(id: string, inRoom: string, name: string): Exhibit {
  return {
    id,
    title: id,
    tagline: "A tagline.",
    description: "A description.",
    tech: ["TypeScript"],
    links: { repo: "https://github.com/example/repo" },
    media: { screenshot: "exhibits/screenshot.png" },
    painting: "exhibits/painting.png",
    display: { room: inRoom, name },
  };
}

function displaysWith(...exhibits: Exhibit[]) {
  const placement = resolveDisplays(exhibits, rooms);
  if (!placement.ok) throw Error(placement.errors.join("\n"));
  return placement.displays;
}

const nothing = displaysWith();
const oneInGallery = displaysWith(exhibit("garden", "gallery", "alcove"));

describe("a Room Under Construction", () => {
  it("has Displays and no Exhibit in any of them", () => {
    expect(isUnderConstruction(gallery, nothing)).toBe(true);
  });

  it("opens when its first Exhibit is added, with other Displays still empty", () => {
    expect(isUnderConstruction(gallery, oneInGallery)).toBe(false);
  });

  it("stays so when only another Room receives an Exhibit", () => {
    expect(isUnderConstruction(attic, oneInGallery)).toBe(true);
  });

  it("is never a Room without Displays", () => {
    expect(isUnderConstruction(lobby, nothing)).toBe(false);
  });
});

describe("the doors of a Room", () => {
  it("are roped off where they lead to a Room Under Construction", () => {
    expect(ropedOffDoors(lobby, openRooms(rooms, nothing))).toEqual(["back"]);
    expect(ropedOffDoors(gallery, openRooms(rooms, oneInGallery))).toEqual(["west"]);
  });

  it("are not roped off where they lead to an open Room", () => {
    expect(ropedOffDoors(lobby, openRooms(rooms, oneInGallery))).toEqual([]);
  });

  it("are not roped off where they lead nowhere", () => {
    const shut = room("shut", [], { name: "back", area: backDoor, to: null });
    expect(ropedOffDoors(shut, [shut])).toEqual([]);
  });
});

it("leaves a barrier in the way only at a door that is roped off", () => {
  const sign = { x: 280, y: 0, width: 80, height: 120, door: "back" };
  const roped = { ...lobby, collision: [backWall, sign] };
  expect(clearOpenDoors(roped, ["back"]).collision).toEqual([backWall, sign]);
  expect(clearOpenDoors(roped, []).collision).toEqual([backWall]);
});

describe("the Avatar at a door", () => {
  function walkUp(displays: typeof nothing) {
    let visit: Visit = {
      room: lobby,
      avatar: { position: { x: 320, y: 150 }, heading: "down" },
      barred: new Set(),
    };
    const held = new Set<Heading>(["up"]);
    for (let i = 0; i < 100; i++) visit = takeStep(visit, openRooms(rooms, displays), held, 0.05);
    return { room: visit.room.id, ...visit.avatar };
  }

  it("stops in front of a Room Under Construction", () => {
    expect(walkUp(nothing)).toEqual({
      room: "lobby",
      position: { x: 320, y: 100 },
      heading: "up",
    });
  });

  it("goes in once the Room holds an Exhibit", () => {
    expect(walkUp(oneInGallery)).toMatchObject({ room: "gallery", heading: "down" });
  });
});

describe("Rooms the Visitor cannot walk to", () => {
  it("are those whose Exhibits stand behind a Room Under Construction", () => {
    const displays = displaysWith(exhibit("garden", "attic", "plinth"));
    expect(cutOffRooms(rooms, displays)).toEqual([
      'Room "attic" holds an Exhibit, but every way to it from Room "lobby" leads through a Room that is Under Construction',
    ]);
  });

  it("are none when each Room on the way is open", () => {
    const displays = displaysWith(
      exhibit("garden", "gallery", "plinth"),
      exhibit("tracker", "attic", "plinth"),
    );
    expect(cutOffRooms(rooms, displays)).toEqual([]);
  });

  it("are none in a Museum without Exhibits, where the Visitor still starts", () => {
    const empty = [gallery, attic];
    expect(cutOffRooms(empty, nothing)).toEqual([]);
    expect(startAt("/", empty, nothing).room.id).toBe("gallery");
  });

  it("include every Exhibit's Room when the Visitor starts in one Under Construction", () => {
    expect(cutOffRooms([attic, gallery], oneInGallery)).toHaveLength(1);
  });
});
