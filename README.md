# Shane’s Shoveling Shitshow

Open **index.html** to play. The game is self-contained, with a new illustrated Shane, original music and effects, five jobs, and a local locker and scorebook. Nothing needs to be installed to play from disk.

## Cod Rush

Choose **Cod Rush** for a 30-second round. The clock waits for your first move. All players start with the Scoop and the same sequence of golden fish. Chase three to ride a giant cod, then steer into snowmen to send them bouncing across the driveway. Fresh snow keeps falling. Your results show a personal best, rank and distance to the next rank. One tap starts another attempt. The first run teaches movement and fish catches in place. Share the scorecard for a rematch on the same route; hosted copies include a play link.

Golden cod also appear in ordinary jobs. Catch three for 4.8 seconds of faster digging and triple points on snow clears and snowmen. A snowman that bounces into another pays an extra 1,250 points. The close-shave bonus is worth 1,500 points for digging just above the red danger zone as a plow passes without hitting you. The locker has a floppy fish hat, a crown and a flame decal to earn.

## Playing

Drag across the driveway or use the arrow keys or WASD. Shane digs as you move. Hold Space to dig without moving. Release after three clears to hit a snowman, or to knock out a drift once the snowmen are gone. The last few patches are marked with yellow exclamation points. Move above the red zone when you hear a horn or see a plow warning.

Use P or Escape to pause. Settings includes separate music and effects levels, mute, reduced motion, and an optional joystick. Leaving the window pauses the job.

- **Start shift** takes you through Nan’s Late for Bingo, Bin Day, The Shared Driveway, Where’s the Honda? and The Last Pass. A missed deadline costs one of three lives. Choose an upgrade between jobs. Beat a street to open the next one. A finished shift also opens the optional **Buddy Just Plowed Me In** bonus: hear the horn, get uphill, then cut a lane through the fresh ridge in 12 seconds.
- **Daily storm** gives everyone the same starting Scoop, weather and upgrade draws for matching choices. The date rolls over at midnight in St. John’s. Copy a result from the end screen to share it yourself.
- **Endless** cycles through harder waves. Getting plowed costs a life here too. See how long you last.
- **Locker** holds starting equipment, coats, shovel decals, poses and achievements. Earn medals for finishing a job, beating its target time and doing its trick.
- **Records** keeps separate local bests and links to the original game. Scores are scoped to the browser and site address. File URL storage varies by browser. For old scores, use the same host, port and browser as the original.

### Street antics

- **The Boot Came Off:** Step into a marked deep drift and Shane loses a boot. Hop to where it landed and hold to dig it out.
- **Garbage Day Bowling:** Move to the green **BOWL** marker and release. Steer the rolling snowball by dragging left or right, or with A/D or the arrow keys. Hit all three bins and a neighbour rolls out one more.
- **The Snowman Union:** After two snowmen go down, look for the picket line. Pick up the fallen carrot and bring it to the union. They’ll clear a strip of driveway for you.

- **The Neighbourhood Domino:** Get a strike, then clip the blue bonus bin on the side marked with an arrow. Watch what happens at Kev’s window.
- **Gull Heist:** Take too long to retrieve the boot and a gull grabs it. Get close and tap **Toss at gull** (or press **T**). A miss makes it perch on a bin; get closer and try again.
- **One More Honk:** As Nan leaves Bingo, tap **Honk back** (or press **H**). One honk gets a reply; three get the big one.

- **Kev’s Payback:** On Nan’s first job, charge a snowball and get close to Kev’s window on the right. Tap **Hit Kev’s window** or press **K**. Duck his bucket, or stand on the **BAIT HERE** marker so Nan’s windshield and wipers send the slush right back.
- **Gull Protection Racket:** Catch a golden cod to earn a bribe without giving up progress toward Cod Mode. When the boot thief comes within range, tap **Bribe with cod** or press **B**. It drops the boot and goes after Kev’s mitten instead. The normal toss still works.
- **Nan’s Getaway Driver:** After your first honk and Nan’s reply, tap **Take the wheel** or press **N**. Drag left/right or use A/D or the arrows to hit snowbanks during the five-second getaway. There’s a bonus for getting all seven. Prefer the three-honk gag? Keep pressing **H** instead.

- **Plow Bait:** When the warning appears, get near the yellow **DECOY** marker without crossing the red line. Tap **Build decoy** or press **V**, then get uphill. The plow sends the head through three bins and into Kev’s doorbell.
- **Nan’s Bingo Bag:** During the getaway, keep an eye out for the pink dabber. Steer over it before the gull steals it to earn a bingo-chip bonus.
- **The Neighbourhood Replay:** After a highlight, tap **Replay** (or press **R** while playing) to watch a three-second clip. It only plays if you ask, freezes the gameplay clock while you watch, and can be skipped with a tap or Escape.

These are optional in a shift, Daily Storm or Endless; Cod Rush and the ridge bonus keep their own rules.

### The Honda

Earn three medals to unlock the Honda as a starter, choose it as a shift upgrade, or dig it out on the fourth job. Keep the throttle down until it overheats to see Shane lose his temper. He can still dodge while he kicks it. He uses the shovel during cooldown. Release while the heat gauge is red to vent steam and clear snow instead.

## Development and distribution

- Run `npm start` and open [the local game](http://localhost:8080/).
- Run `npm test` for the simulation, saves and classic scoring tests.
- Run `npm run build` or `./scripts/build.sh` to refresh the static distribution. Serve the contents of `dist/` at any path, or open the extracted folder’s index directly.
- The current game lives under `game/`. The original source is in `classic/`. Its offline entry point is generated by the build. Watch the [Cod Rush preview](previews/cod-rush.mp4) or [Shane kicking the Honda](previews/honda-kick.mp4) in the source checkout.

The runtime uses browser APIs, local sprites and code-drawn scenery. There are no third-party runtime dependencies, accounts, analytics calls or remote assets.
