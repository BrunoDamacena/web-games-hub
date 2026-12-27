# Canos Estourados: Game Design Document

*Draft 1, 2026-12-26.*

A solo tile-laying puzzle for the Web Games Hub, in Brazilian Portuguese. A water main has burst in the middle of the house, and the player caps every pipe before running out of pieces. The mechanic is inspired by cooperative tunnel-sealing card games; the name, theme, art and card set are our own.

## Rules

- The house is an unlimited grid with no walls. The view scrolls, and the broken main is where play starts.
- A piece covers two squares. The player holds three and places one per turn, then draws.
- A piece must continue at least one open pipe, match every neighbouring piece (pipe to pipe, blank to blank).
- A piece may not leave a leak facing a square with no empty neighbour, since no two-square piece could ever reach it.
- Swapping sends the whole hand to the bottom of the deck. It costs nothing and can be repeated.
- **Win:** no open pipe ends. **Lose:** no remaining piece, in hand or deck, fits anywhere.

## Every deal can be won

Before a game starts, a computer player plays the shuffled deck out using only the moves a person has (placing and swapping). If it finds no winning line after that attempt, the deck is reshuffled. So each new game has at least one way to win, though a wrong move can still lose it.

## Difficulty

| Level | Exits on the main |
|---|---|
| Fácil | 3 |
| Normal | 5 |
| Difícil | 6 |

The deck has 31 pieces, defined in `src/games/burst-pipes/rules.mjs`.

Before deals were checked, a computer player won about 98% of easy, 74% of normal and 57% of hard shuffles. The rest are now reshuffled away. Adjust after playtesting.

## Not in the first version

- Pass-and-play and online co-op.
- Undo (it would reveal the next draw), hints, sound and drag and drop.
