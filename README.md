# Farewell Express

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![Rank](https://make.fun/badge/best-card-game-20261218-0000/caizhaoqing1028-hash/makefun-farewell-express/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard)
[![Reward](https://make.fun/badge/best-card-game-20261218-0000/caizhaoqing1028-hash/makefun-farewell-express/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

**Every ticket you play becomes your rival's first passenger.** Take the last train through five stations and bring the lost souls home before sunrise.

Serve the `game` directory with any static HTTP server. For example, run `python -m http.server 8647 --bind 127.0.0.1 --directory game` and open [the station](http://127.0.0.1:8647/). Desktop Chrome, keyboard and mouse. No install or build step. The artwork, sound and rules all run locally.

## First departure

Read the rival's exposed ticket, then look for its first matching suit from the right. Trade any ticket for an equal number on the train to shorten that route or extend yours. Select your fare and pull from the left. The paid ticket stays aboard. The train turns after each hand.

Drag onto an equal number to trade, or click a hand card and then a carriage. Click **Depart** to commit. The guided deal is available under **How to play**.

For a repeatable match, choose **Quick duel**, type a train number from 0 through 999999, then pick a conductor or **Play journey**. A blank number deals a fresh game. Find the current number in the log. Each conductor has their own tendencies, and the same decisions reproduce the same line.

| Keys | Action |
| --- | --- |
| 1 to 5 | Choose a card |
| Q W E R T Y | Trade at a car from left to right |
| Enter | Confirm a ticket or choose a focused button |
| H / A / Z | Stage a hint / compare an alternative / undo |
| L / ? / M | Log / rules / sound |
| Tab or arrows / Space / Esc | Navigate / select / cancel |

## Checks

Use Node 22.18 or newer. Run `node tests/twoDepartures.mjs` to check the opening dilemma and `node tests/policy.mjs` to compare play styles across seeded deals. The make.fun hand-in runs with `node main.ts` and a new, empty `MAKEFUN_OUTPUT_DIR`.

[Design](DESIGN.md) · [Illustrations, sound and attribution](ASSETS.md) · [MIT](LICENSE)
