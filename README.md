# Skyward Rescue

[![Make.fun competition](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![Rank](https://make.fun/badge/best-flight-game-20261220-1200/Nigesh-R/skyward-rescue/rank.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![Reward](https://make.fun/badge/best-flight-game-20261220-1200/Nigesh-R/skyward-rescue/reward.svg)](https://make.fun/c/best-flight-game-20261220-1200)

Fly Kestrel 04 into Morrow Basin, locate a distress beacon, drop medical supplies and recover at runway 36. Select a full sortie or start at the lake or final approach. Fly through the center of each marker for a better score. The landing bonus rewards low sink rate, remaining fuel and airframe condition.

Serve `game/` locally with any static server, or run `node serve.ts` with Node 22.18 or later. Open the local address in a WebGL-capable desktop browser. All scenery, aircraft geometry and engine audio are generated locally.

| Control | Action |
| --- | --- |
| S / Down, W / Up | Pull up, nose down |
| A / D, Left / Right | Bank |
| Q / E | Rudder |
| Shift / Ctrl, + / − | Increase / decrease throttle |
| Drag, scroll | Steer, adjust throttle |
| Space, double click | Drop supplies within the amber zone |
| C, M | Switch camera, toggle audio |
| P, H, R | Pause, controls, return to dispatch |

The runway threshold is at 177 ft above sea level. On final, reduce throttle early, cross the threshold below 87 kt and settle gently, with wings level and a sink rate under 4 m/s.

Run `MAKEFUN_OUTPUT_DIR=../out node main.ts` from the repository to build the competition dossier.

Wind shifts through the valley. The X-WIND instrument shows the direction and strength of lateral drift relative to the aircraft. Use rudder and bank to stay on the runway centerline. Landing grades A–D reward a gentle sink rate, centered touchdown, level wings, low lateral drift and an airspeed near 76 kt.

## Regression tests

Run `node --test tests/flight.test.mjs` with Node 22.18 or later to check the simulation without WebGL. The suite covers dispatch points, deterministic wind and state updates, mission progression, supply-release gating, safe and hard landings, and terminal state. The tests do not exercise rendering or browser input.
