# Quarto em Ordem: Game Design Document

*Working title. Draft 6, 2026-12-27.*

## 1. Overview

The player tidies a teenager's packed bedroom, zone by zone. Things lie in piles, only what is on top can be picked up, and there is room for just two baskets at a time. A small backpack holds what has no basket yet. Fill it at the wrong moment and the zone is lost.

| | |
|---|---|
| Genre | Pile-sorting puzzle |
| Platform | Web Games Hub (static site, mobile and desktop) |
| Language | In-game text in Brazilian Portuguese |
| Session | The whole room in one sitting or resumed later |
| Content | 1 bedroom, 5 zones, 13 types of item |
| Audience | Casual players who want a challenge |

### Pillars

1. **Think ahead.** What you uncover matters as much as what you take.
2. **Always possible.** Every room dealt can be cleared.
3. **Different each time.** Types, items, piles and basket order change with every new game.
4. **Satisfying.** The room ends up visibly tidy.

There is no timer and no score.

## 2. Core loop

1. Look at the pile and at the two open baskets.
2. Tap an item with nothing on top. It goes to the basket of its type, or into the backpack if neither basket takes it.
3. A basket with 3 items leaves. The next one in the queue opens and takes what the backpack holds of its type, which may fill it too.
4. With everything put away, dust the zone with the feather duster.
5. The next zone unlocks. After the fifth, a before and after of the room.

**Losing:** the backpack is full and nothing within reach fits an open basket. **Tentar de novo** replays the same deal for that zone; finished zones stay finished.

## 3. Zones

Played in order. Each has more items than the one before.

| Zone | Types | Baskets | Items |
|---|---|---|---|
| Chão | 8 | 30 | 90 |
| Cama | 9 | 35 | 105 |
| Escrivaninha | 10 | 40 | 120 |
| Estante | 10 | 45 | 135 |
| Guarda-roupa | 10 | 50 | 150 |

Types: clothes, socks, trash, sports, stationery, books, bedding, toys, decorations, electronics, dishes, toiletries and music. Each has at least 5 different items. Clothes and socks never share a zone.

## 4. Rules

- An item is **buried** while something on top of it covers part of it. What counts is the drawn outline, not a box around it, and nothing is dimmed or marked: the player judges by eye. Tapping a buried item shakes what covers it.
- Two open baskets are never of the same type.
- The backpack has 5 spaces.
- **Dica** tries out each possible pick many times and points at the one that most often goes well. It is unlimited.

### Dealing a room

Everything comes from a seed. Things are picked and piled into heaps on each zone's own surfaces, later ones higher and nearer the middle. The dealer then plays the pile, choosing the next basket each time one leaves, so at least that order of picks clears the zone. Difficulty rises with the number of types and items.

### Cleaning

Once a zone is cleared, dust shows where it would settle: furniture tops, shelf boards, the floor and the rug. The player swipes the duster over each patch, which clears at about 80%. From a keyboard or screen reader, each press of Enter or Space on the duster cleans one patch.

## 5. Controls and UI

- **Tap or click** an item. Its destination is automatic.
- **Keyboard:** Tab moves between free items, Enter or Space picks one up.

Screen layout, top to bottom: progress and items left; the picture of the zone with its piles; the baskets, the number waiting, the backpack and a status line, which stay on screen while scrolling; **Dica** and **Recomeçar**.

## 6. Art, motion and sound

- Each zone keeps its illustrated picture. The floor and bed are seen from a corner of the room; the desk, bookshelf and wardrobe head on.
- Items are solid objects: a drawing with thickness, a cast shadow and a light edge, turned as they landed. Flat things are foreshortened as they lie; balls, boxes, cans and the like stand with their volume drawn in. Each has its own size.
- Baskets are woven, with a rim.
- Once a zone is cleared, its containers and furniture show a few things put away, and the bed is made after the Cama zone.
- Items fly to their basket or the backpack, turned off when the player prefers reduced motion.
- No sound in version 1.

## 7. Technical design

```
src/games/tidy-room/
  page.html     markup and Portuguese text
  game.mjs      rendering and input
  shapes.mjs    traced outline of every drawing, for overlaps and taps
  rules.mjs     pure functions: dealing, picking up, baskets, loss, hints, saving, dust
  room.mjs      data: types, items, zones
  art.mjs       item drawings, sizes and thickness
  draw.mjs      scene drawing helpers
  scene.mjs     floor and bed pictures, furniture and dust of every zone
  closeups.mjs  desk, bookshelf and wardrobe pictures
  dust.mjs      dust and the feather duster
tests/tidy-room.test.mjs
```

**Saved state** (through `src/storage.mjs`, version 4): the seed, the current zone, the items picked up in order and which zones were dusted. Deals are rebuilt from the seed, so changing the dealing rules or the type list needs a new version.

**Tests:** traced outlines, buried items, chained basket moves, loss, hundreds of deals cleared in every zone, and saved games.

## 8. Open questions

- Is the difficulty right? Basket size, backpack size and the zone table are the settings to tune.
- Is "Quarto em Ordem" the final name?
- Should there be helpers, such as undo or an extra backpack space?
