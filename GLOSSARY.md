# Museum Portfolio

An interactive portfolio presented as a pixel-art museum, where each of the author's projects is shown as an exhibit.

## Language

**Exhibit**:
One of the author's projects as presented in the portfolio, showing the product only: what it is, what it looks like, what it was built with, and where to find it.
_Avoid_: Project card, item, entry

**Museum**:
The walkable pixel-art world where visitors find Exhibits by exploring. It is where visitors land.
_Avoid_: Game, world, map

**Room Layout**:
A reusable room design: its walls, floor, doors and Displays. A layout may be used by many Rooms or by just one.
_Avoid_: Prefab, template, room type

**Room**:
One placed instance of a Room Layout in the Museum, with its own identity.

**Display**:
A named spot in a Room where one Exhibit can be shown, such as a wall frame or a pedestal. A Display with no Exhibit is not shown.
_Avoid_: Slot, pedestal, spot

**Under Construction**:
The state of a Room that has Displays but no Exhibits in any of them. Visitors can see it but not enter it.
_Avoid_: Closed, locked, coming soon

**Live Exhibit**:
An Exhibit whose product can run inside its Plaque, without leaving the Museum.

**Plaque**:
The details an Exhibit opens when a Visitor interacts with it: description, tech used, media and links.
_Avoid_: Modal, popup, details panel

**Cornerstone**:
A hidden Plaque, belonging to no Exhibit, that describes how the Museum itself is built.
_Avoid_: Easter egg, secret exhibit

**Founder Statue**:
A statue of the author, the Museum's founder, that presents a short bio and an email address.
_Avoid_: About room, about page, bio

**Visitor**:
The real person viewing the portfolio.
_Avoid_: User, player

**Avatar**:
The character a Visitor walks around the Museum with.
_Avoid_: Player, character, sprite

**Catalogue**:
The plain, fast view that lists every Exhibit with its links, for visitors who want to skip the Museum.
_Avoid_: List view, fallback, index
