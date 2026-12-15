# The Lost Canvas · Living sketchbook

Use Node 24. Run `npm ci`, `npm run dev`, then open the Vite root. Run `npm run check` for type, save and API checks. Run `npm run build` before browser tests. Use `npm run test:book` for the story, `node roam-test.mjs` for touch exploration and out-of-order locks, `npm run test:challenges` for all 75 difficulty combinations and `npm run test:recovery` for keyboard play without storage or WebGL. After a build, `npm run test:bundle` checks that no password digest, letter text or private file reached `dist/`. The browser checks use Chrome by default. Set `CHROMIUM=/usr/bin/chromium` for Linux Chromium.

## Editing the web story

- `story.ts` contains the five worlds, 25 game titles, instructions, difficulty targets, rewards, wardrobe and main copy. The first five challenges are in `Challenge.tsx`. The remaining twenty are in `games/`. Each chapter loads its additional rules on demand. Edit panel text in `Book.tsx`, the lock in `lock.jsx` and finale in `Ending.tsx`.
- Start at camp in the continuous 3D valley. Drag to look around, tap the ground to walk or use the thumb pad, WASD or arrow keys. Shift runs, Space jumps, Q switches companions, V waits and G follows. Atlas gives a bird’s-eye view of the same terrain. Choose a landmark to walk there by road. Use Hint for a bearing. Investigate at the place described by the current clue. Walk up to an amber lantern and press E or select Play. Each district has five games. Completed lanterns turn mint. Explore enters the valley from the selected district. Practice clearing retains the original smaller walk. Two distinct wins restore a page.
- Edit the roads, landmarks and clues in `country.ts`. Movement and proximity live in `Roam.tsx`. `Valley.ts` controls the camera, characters and WebGL renderer. `valleyLand.ts` builds the terrain, scenery and bridges. The illustrated route is a fallback for devices without WebGL 2. Run `node valley-test.mjs` to verify that a lantern launches a game from the 3D world and returns the player to that checkpoint. The six adventure puzzles in `puzzles.jsx` lead into two new puzzles in `Ending.tsx`. Finish the puzzle, authenticate when prompted, answer any configured question, open the seal and keep the next clue. Revisit a landmark to replay its puzzle. The five-tap butterfly authenticates without awarding letters.
- The web game stores progress under `lost-canvas-arcade-v1` and retains a backup when upgrading. Returning to the title clears the authenticated response.
- Vercel serves `dist/index.html` and `POST /api/sketchbook`. The share card, `og:url` and canonical link use the Vercel production hostname automatically. Set `SITE_URL` at build time to use another address. The new cover, map and ending use the WebP illustrations in `public/`. `Painting.tsx` defines the garment shapes, `score.ts` plays the original music and `Folio.tsx` renders the final book. The original detective campaign is at `/legacy.html` and under Help → Detective Journal. Its standalone copy is `dist/Play.html`. The new experience needs HTTP and the server function.

## Vercel deployment

Before pushing to `main`, check the commit author with `git log -1 --format="%an <%ae>"`. Use a verified email or the GitHub noreply address from the account connected to the Vercel project. After pushing, check the Vercel status on the commit before sharing the link.

## Private gift settings

Set **SKETCHBOOK_LOCK** as a private server environment variable in Vercel or in the local server process before starting Vite. Never prefix it with VITE_. Use a JSON object with these fields, replacing the placeholders in your private settings. The digest is the lowercase SHA-256 hex digest of the trimmed, case-sensitive UTF-8 password. The API returns 503 if unconfigured.

```json
{
  "digest": "<64 hexadecimal characters>",
  "name": "<recipient>",
  "nickname": "<optional>",
  "date": "<optional display date>",
  "letters": [
    {
      "from": "<signature>",
      "text": "<message>",
      "photo": "<optional HTTPS image URL>",
      "voice": "<optional HTTPS audio URL>",
      "transcript": "<text of the voice note>",
      "doodle": "<optional handwritten aside>",
      "question": "<optional riddle>",
      "answer": "<answer if a question is present>"
    }
  ]
}
```

Provide eight entries in discovery order and omit unused fields. Use access-controlled media links. Audio needs a transcript. An optional top-level `portrait` image URL appears in the final illustration. External portraits may be omitted from the downloaded poster by the browser. Letter riddles are gameplay after authentication. Anyone with the password receives all letters and answers. The API limits unsuccessful requests per IP per running instance. Configure Vercel firewall limits for distributed enforcement. Never commit a configured file or share the legacy private build.

See [PLAN.md](PLAN.md) for the review and [CHECKLIST.md](CHECKLIST.md) for verification and remaining work.

## Original detective and offline editions

Open **dist/Play.html** for the portfolio game or **private-build/Play.html** for the birthday edition in a current desktop browser with WebGL 2 enabled. Each file contains its own assets. Use Play.html when opening from disk. Serve the web entry over HTTP. The legacy birthday build also has a legacy.html entry for HTTP.

The title screen uses the supplied painting. Select Wardrobe to change Mira and Pip's colors. Drag to rotate the preview. Begin investigation opens The Stolen Colours. Inspect the palette as Mira, interview Fern, then switch to Pip. Follow all three turquoise tracks, pass through the sliding wall and retrieve the brass seal. Switch back to Mira to decode the mixture and connect the evidence. The arrow points to the current objective. The number shows distance in game meters.

## Play

| Action | Control |
| --- | --- |
| Walk, run, brake | WASD, hold Shift, X |
| Look, zoom | Drag or arrow keys, scroll |
| Jump, front flip | Space, F |
| Climb the ledges | Walk forward while holding R |
| Toggle crouch, dance | C, B |
| Investigate, question, retrieve or advance the scene | E or the gold prompt |
| Open the Detective Journal | J or the DP counter |
| Switch between Mira and Pip | Q |
| Tell the companion to wait or follow | V, G |
| Pause or dismiss a panel | Escape |
| Show touch controls | Open the question mark and select Show touch controls |

On touch screens, drag the left pad to move and the scene to look. Hold Run or Climb with a second finger. Follow the compass, tap the gold action prompt and use Switch when the objective calls for your partner. Clues can be found in different orders. Gold rings off the main path are optional.

## The Erasure

The Detective Journal stores observations, witnesses, recovered items, puzzle completion and deductions in browser storage under lost-canvas.detective.v1. Two evidence pins and a supported theory close each case. After closing a case, walk to the ring to follow the next lead. A reload restarts the scene at its entrance with recorded discoveries intact. Returning to a solved district lets you look for missed secrets. Previous adventure progress is kept separate from the detective story.

| Case | Minimum DP |
| --- | --- |
| The Stolen Colours | 0 |
| The Library Without Words | 100 |
| The Silent City | 250 |
| The Case That Never Happened | 450 |
| The Missing Companions | 700 |
| The Detective's Paradox | 1000 |
| The Truth Behind The Erasure | All six previous cases solved |

Each threshold also requires solving the preceding cases. Earn 15 DP for each of three clues. Puzzle rewards start at 25 and rise by 10 per case. Deduction rewards start at 30 and rise by 40. Each secret adds 20. The full investigation yields 1750 DP plus up to 140 bonus DP. Reopening evidence cannot increase the score.

Run npm run build, then node detective-test.mjs for the seven-case playthrough and node field-test.mjs for the phone-size journal and secret checks. The main campaign uses Detective.jsx, InvestigationScene.jsx, cases.js, district.js, restoration.js and Deduction.jsx. The environments reuse the forest, character rigs and movement conventions. Each district loads as its own 3D scene with timed, skippable narrative transitions. The dialogue is written and the soundtrack synthesized.

## Private edition

The personalized ending is enabled only in birthday mode. Set the recipient in private/name.txt. Without that file the greeting uses Friend. Personal photographs, anecdotes and jokes are empty. To add these later, create a private folder beside package.json and add private/memories.json with an array of six entries in chapter order. Each entry can be an empty object or contain a text field and an optional photo filename relative to private/. Use small PNG or JPEG photos. Example with blank slots follows.

```json
[{}, {}, {}, {}, {}, {}]
```

Run npm run private after changing memories. The private output embeds these materials and is readable by anyone with the file. No password or encryption is applied. Share only dist/Play.html for a portfolio version. Keep the source directory, test screenshots, private folder and private-build local. This project is in a OneDrive folder, so existing sync settings may apply.

## Development

Use Node 24 and npm ci to restore dependencies. On Windows, npm.cmd works from PowerShell.

- npm run play opens the local portfolio development server.
- npm run gift opens the local birthday development server.
- npm run build builds dist and creates the offline portfolio file.
- npm run private builds private-build and creates the offline birthday file.
- npm test runs a Playwright Chrome playthrough against the offline birthday build. Run node smoke.mjs for the offline portfolio controls. Both tests require installed Chrome and write test-*.jpg previews.

React Three Fiber drives the Three.js scene. actors.js defines hierarchical joint rigs and gait, blink, jump and dance motion. world.jsx handles velocity, gravity, collision, following, camera and interactions. forest.js and decor.js generate instanced scenery, shader sky, textures and particles. puzzles.jsx contains challenge rules. main.jsx controls menus, progression and synthesized audio.

## Scope and limits

The main investigation spans seven stylized districts built on the same woodland terrain. The story is told through text, short in-engine camera moves and the finale. The puzzle panels use SVG and HTML, including the detective and rescue games. The characters use articulated shapes, procedural motion and color customization. There is one dress style, ribbon and collar. The cover illustration remains fixed when changing colors.

Collision covers trunks, shelves, terrain limits and steps. Small decorations are passable. The companion uses steering and catch-up repositioning when separated, with no navigation mesh. Climbing assists the marked steps. Camera obstruction handling is approximate. Music uses synthesized notes. The scene renders at browser resolution with pixel ratio capped at 1.6. Hardware acceleration is recommended. No film-quality assets, pre-rendered 4K sequences or guaranteed frame rate are provided. Desktop Chrome was tested with automated input. Physical mobile devices and sustained 1080p or 4K performance have not been benchmarked.


## Online sketchbook

Tap the golden butterfly above the title five times. The online page asks a friendship question and sends the answer to /api/sketchbook using POST. Only the server reads SKETCHBOOK_LOCK, a JSON production secret containing the recipient name in name and a SHA-256 hex digest in digest. A familiar name is easy to guess. Use stronger protection before adding sensitive content. Never commit the password or expose this setting as a VITE variable. The online version currently has no personal memory assets. Keep future photos in access-controlled storage and serve them only after authentication.

Lock sketchbook or refresh to return to the public edition. Each edition saves its own progress. The offline files keep their separate entry points. Run npm run build and node lock-test.mjs to test the online interface against a local simulated request with dummy details. Use a Vercel deployment to run the server function.


## Secret Birthday Chapter (local preview)

On Windows, double-click Play-Secret-Chapter.cmd and keep its terminal window open while you play. It runs the Vite development server on the loopback interface. Close the terminal after playing. The equivalent command is npm run play. Use the address starting with http://127.0.0.1 that Vite prints. The private name and answer come from the ignored private/name.txt and private/Sketchbook-password.txt files. The password check requires these files and runs on the local server.

Tap the golden butterfly five times. Open the three clue icons in order if needed. After answering, choose Follow the butterflies or press E. Walk to each gold marker and press E or tap the prompt. Continue past the blank frames and envelopes, play a melody, then steer Pip through the three paw prints in order. The arrow points to the next print even if you pass it. At the cake, watch the numbered flashes and repeat them. Replay the sequence as often as you like. After the reveal, turn the last page to see the closing quote. Return to title to replay the secret journey, visit the six original chapters, change outfits or lock the sketchbook.

The offline private-build/Play.html also has a Secret Birthday Chapter shortcut. This skips authentication, so keep the file private. The offline public build has no secret access. The photo frames and envelopes are blank and the personal letter is omitted. The music box plays three synthesized tunes. Edit birthday.jsx for text, melody and letter changes. The floating frames in birthday-world.js have plain inserts. Real private photos and audio require protected storage and a stronger authentication method before online use.

Run node birthday-test.mjs after npm run build to exercise the entire secret journey in local Chrome with the ignored private settings. Run node lock-test.mjs for dummy authentication and layout tests. The original campaign still uses npm run private followed by npm test.
