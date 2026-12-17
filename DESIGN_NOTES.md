# Game design and implementation

## Goals and pacing

Each address changes what a clear driveway means. The opening job teaches lane clearing and snowballs. In Bin Day, tag both bins and clear the three columns in front of each. On the shared driveway, freeing Bev recruits a helper while freeing Kev earns a trick medal. On the fourth job, holding the shovel near the exhaust starts the motor on the fourth pull. The last job warns of three plow passes with increasing reach. Clearing the exit before the final reverse wins the shift.

There are three streets. Snow gets deeper, deadlines tighten and weather escalates. A daily storm uses a St. John’s date seed, independent draws for forecasts, offers, foes and complaints, and fixed simulation steps. Cosmetic particles and synthesized noise have no effect on results. Endless keeps upgrades and scales deadlines and snowfall with the wave. The difficulty ramp has a ceiling.

The post-shift bonus starts nearly clear. The last patches trigger one warned plow pass, which lays a fresh curb ridge and starts a separate 12-second cleanup clock. It never changes shift medals, lives, records or unlocks.

## Builds

Each job offers one upgrade from three cards while enough options remain. The Scoop grows into Double Wide and Curling Club. Higdon can mark a target and bring the Night Crew. The Honda gets Hot Start and Full Throttle, with an overheat burst at the final tier. A helper widens the discharge pattern. A giant rolling ball sweeps a row when it crosses ice. Breakfast gives five seconds of turbo in every twelve and Municipal Revenge sends plow snow back.

Regular clears give 100 base points in active lanes and 30 outside. A 2.4-second combo window adds 7.5% per clear up to 60. Working close to a passing or announced plow gives 2.2×. Snowmen, objectives, remaining time and job tricks add bonuses. Replaying a failed regular job does not bank the failed attempt’s points.

## Cod Rush and arcade bonuses

A Rush round lasts 1,800 fixed steps from the first move. It uses a fixed route seed, no street difficulty, and the Scoop. The clock is independent of the clear percentage. Three depleted rows refill every 1.65 seconds after the opening sweep. The next score threshold is visible in the HUD. Daily Storm has a separate seed.

Arcade rewards use a dedicated random stream. Three catches trigger a 4.8-second ride. Moving through snowmen turns them into bouncing snowballs that can transfer their momentum to another target. Contact, fish slaps and near misses are scored by the simulation. Cosmetic flecks and sound variations never change the outcome. Records are local. No daily login or session streak is required for an unlock.

## Runtime

- **content.js** holds job descriptions, milestones, seeded draws and tier definitions.
- **arcade.js** tracks the pickups, rank thresholds, ricochets, close shaves, score effects and Rush refills.
- **shift.js** advances the world at 60 Hz. Inputs are independent of drawing. Sound events and cosmetic particles are emitted by the simulation.
- **art.js** draws the village, vehicles, weather, animated poses and reactions. It uses the 32-frame transparent Shane sheet with an anchor at (108, 200) in 256-pixel frames. Code-drawn layers support the unlocked coats and the overheat sequence.
- **input.js** maps keyboard, drag and joystick input. **sound.js** schedules a jig and synthesized effects after a user gesture.
- **main.js** manages menus and transitions. **save.js** stores progress under shane-2-save and reads the classic keys without modifying them.

## QA

Run the automated suite and verify the menus and canvas at phone and desktop sizes. Check audio after a tap, background pause, settings, old scores, unlocked gear after reload and both win and loss. For a real iPhone pass, try a long press on the Honda, interruptions, safe areas, and joystick steering in portrait and landscape. The simulator tests move through all 45 combinations of street, starter and job. They establish reachability, not human difficulty or retention.
