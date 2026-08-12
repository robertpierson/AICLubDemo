# AI Club — live neuroevolution demos

Two browser demos of the same idea: a population of tiny neural networks learns
to play a game with no training data, no human strategy, and no library. The
worst players die, the best get copied with small random changes, repeat. The
chart beside each game is the learning happening live.

Open `index.html` — no build step, no server, no dependencies.

| Demo | What it is |
|---|---|
| `flappy/` | 60 birds share one world. 5 senses in, flap or don't out. |
| `snake/` | 80 snakes each play their own 15×15 board; you watch the leader. 7 senses in, turn left / straight / right out. |

Each page shows three things at once: the game, the learning curve (best and
average of every generation), and the leading player's brain with live
activations.

## Proving it actually learns

Both demos run headless so you can show the curve without waiting for a browser:

```bash
node flappy/check.js
node snake/check.js
```

Each script pulls the DOM-free half of the page's script out of the HTML, runs
dozens of generations, and asserts that every run improves from near-zero and
reaches the cap. Typical output: flappy solves in 4–6 generations, snake climbs
from ~3 apples to 30 by generation 54.

## Talking points for the demo

- Nothing here is a language model. It is ~120 lines of matrix math per game.
- Generation 1 is genuinely random — the failure is the point, show it first.
- The learning curve is jagged. Evolution is noisy; the trend is the signal.
- When a run solves the game it wipes itself and starts over, so the room can
  watch it learn from scratch again.
