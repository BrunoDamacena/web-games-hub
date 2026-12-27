# Quarto em Ordem: Game Design Document

*Working title. Draft 4, 2026-12-23.*

## 1. Overview

The player tidies a teenager's messy bedroom, zone by zone, putting every item where it belongs and then wiping the zone clean. There is no timer, score or game over. The reward is watching the room go from chaos to calm.

| | |
|---|---|
| Genre | Cozy sorting puzzle |
| Platform | Web Games Hub (static site, mobile and desktop) |
| Language | In-game text in Brazilian Portuguese |
| Session | 10–15 minutes for the whole room, resumable |
| Content | 1 bedroom, 5 zones, 60 items |
| Audience | Casual players of any age |

### Pillars

1. **Calm.** Nothing is lost or penalized.
2. **Satisfying.** Every correct placement visibly improves the room.
3. **A little thinking.** It starts obvious and gradually asks the player to read notes and compare items.

### Setting and tone

The room belongs to a teenager, who never appears and is not given a gender. Their things tell who they are: school, music, sports, games, friends, and one plush toy kept from childhood. The writing is relaxed and friendly, never nagging or making fun of the mess. The notes are reminders the teenager wrote to themselves.

## 2. Core loop

1. Look at the messy zone.
2. Select an item, then select where it goes.
3. A correct spot snaps the item in. A wrong one sends it back with a short, friendly message.
4. When every item is placed, pick up the feather duster and dust the surfaces.
5. The zone is marked done and the next one unlocks.

After the fifth zone, the player sees a before and after of the whole room.

## 3. Zones

Zones are played in order. Difficulty rises from common sense to written notes.

### 3.1 Chão (floor): 14 items, teaches the controls

| Items | Destination |
|---|---|
| 5 pieces of dirty clothing | Laundry hamper |
| 5 pieces of trash | Bin |
| Ball, skateboard, racket, sneakers (as one pair) | Sports crate |

### 3.2 Cama (bed): 8 items, introduces order

Sheet, then duvet, then throw, then 2 pillows, then 2 cushions and the childhood plush toy. A layer is accepted only after the layers under it are in place. Pillows can be placed in either order, and so can the cushions and the plush toy. The sheet, duvet and throw go on the mattress; the rest goes on the headboard.

### 3.3 Escrivaninha (desk): 12 items, introduces specific spots

| Items | Destination |
|---|---|
| 5 pens and pencils | Cup |
| 3 school notebooks | Drawer |
| Lamp | Left corner, marked by a dashed circle. An empty right corner makes it a choice |
| Headphones | Wall hook |
| 2 photos of friends | Pinboard |

### 3.4 Estante (bookshelf): 14 items, introduces notes

A sticky note on the shelf reads:

> Romances e quadrinhos em cima, do mais alto para o mais baixo. Livros da escola (com etiqueta) no meio. Embaixo, enfeites à esquerda e jogos à direita.

| Items | Destination |
|---|---|
| 4 novels and comics of different heights | Top shelf, tallest to shortest, left to right |
| 4 school books with a label | Middle shelf, any order |
| Trophy, globe, piggy bank | Bottom shelf, left side, any order |
| 3 video game cases | Bottom shelf, right side, any order |

### 3.5 Guarda-roupa (wardrobe): 12 items, combines everything

A note on the door reads:

> Camisetas da mais clara para a mais escura. Calças dobradas na prateleira. Cada gaveta, um par de meias.

| Items | Destination |
|---|---|
| 4 T-shirts | Hangers, lightest to darkest, left to right |
| 2 pairs of trousers | Shelf, any order |
| 6 socks (3 patterns) | 3 drawer compartments, one matching pair each, any compartment. An empty compartment accepts a sock only if its match has not been put away yet; a half-filled one accepts only the match |

## 4. Rules

- Every destination is a **slot** with an acceptance rule. Some rules depend on what is already placed (bed layers, sock pairs).
- Every accepted move must keep the zone finishable, so the player can never get stuck.
- A correctly placed item stays put. There is no undo because there is nothing to undo.
- A zone is **organized** when all its items are placed, and **done** when it has also been wiped.
- The room is complete when all 5 zones are done.
- Where ordered items have fixed positions (novels and comics, T-shirts), any item may be placed first, and only its own position accepts it.

### Cleaning

Once a zone is organized, a feather duster appears and dust shows only where it would settle: furniture tops, shelf boards, the floor and the rug. It never lies on walls, clothes, fresh bedding or the things just put away. The player swipes the duster over each patch, which clears once about 80% of it has been covered; the zone is done when every patch is clean. From a keyboard or screen reader, each press of Enter or Space on the duster cleans one patch.

### Hints

A **Dica** button highlights an item that can be placed right now, and its destination. Hints are unlimited and free.

### Wrong placement

The item returns to where it was and the status line explains why in one sentence, for example "Confira a ordem das alturas no bilhete." or "Essas meias não combinam."

## 5. Controls and UI

- **Tap or click:** select an item, then select a destination. This matches Anéis por Cor.
- **Drag and drop:** also supported with pointer events.
- **Keyboard:** Tab moves between items and slots, Enter or Space selects, Escape cancels.

Screen layout, top to bottom:

1. Title and a progress indicator (zones done, items left).
2. The play area, showing one zone at a time as a picture.
3. A status line for feedback, announced to screen readers.
4. Buttons: **Dica**, **Recomeçar** (asks for confirmation).

A row of labels above the play area shows which zones are finished. The before and after view compares all five zones once the room is complete. Showing one zone at a time keeps items large enough to tap on a phone.

## 6. Art, motion and sound

- Each zone is one illustrated picture, drawn as inline SVG, with loose items lying in it and destinations that are pieces of furniture.
- The floor and bed are seen from a corner of the room. The desk, bookshelf and wardrobe are close-ups seen head on, so that "left" and "top" in the notes are literal and every destination stays large enough to tap.
- Items have no labels. Picking one up shows its name, and every destination lights up.
- Warm, soft colors that work in both the light and dark themes. Posters and stickers give the room a teenage look without being childish.
- Items are built from a small set of reusable shapes, varied by color, size and pattern.
- Nothing relies on color alone. Sock pairs differ by pattern, school books have a label, and T-shirts have a print with a number of dots from 1 (lightest) to 4 (darkest).
- Short snap, bounce and sparkle animations, turned off when the player prefers reduced motion.
- No sound in version 1.

Art is the main cost: 60 items plus 5 zone pictures. Stickers and posters appear only where a picture has wall to spare.

## 7. Technical design

Plain HTML, CSS and JavaScript, following the other games in the hub.

```
src/games/tidy-room/
  page.html   markup and Portuguese text
  game.mjs    rendering and input
  rules.mjs   pure functions: can place, place, zone and room completion, hint
  room.mjs    data: zones, items, slots
  art.mjs     item drawings
  draw.mjs    scene drawing helpers
  scene.mjs   floor and bed pictures, layout of every zone
  closeups.mjs  desk, bookshelf and wardrobe pictures
  drag.mjs    drag and drop
  dust.mjs    dust and the feather duster
tests/tidy-room.test.mjs
```

The game also needs an entry in `scripts/build.mjs`, a card in `src/page.html` and a line in the README.

**Saved state** (through `src/storage.mjs`): current zone, placed items with their slots, the scatter seed, and which zones have been wiped. Partial wiping is not saved. An unreadable or outdated save starts a new game.

**Variation:** where loose items are scattered changes on each new game. Solutions stay the same.

**Tests:** every zone can be completed from any sequence of accepted moves, each rule rejects wrong placements, and saved state resumes correctly.

## 8. Scope and milestones

| Milestone | Delivers |
|---|---|
| 1. Prototype | Floor zone with placeholder shapes, tap controls, cleaning, rules and tests |
| 2. All zones | Five zones playable, notes, hints, saving |
| 3. Polish | Final SVG art, swipe to wipe, drag and drop, animations, before and after |

**Out of scope for version 1:** more rooms, generated messes, timers, scores, sound, accounts.

## 9. Open questions

- Is "Quarto em Ordem" the final name?
- Should there be a small story, such as visitors arriving once the room is ready?
