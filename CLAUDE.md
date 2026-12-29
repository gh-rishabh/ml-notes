# Rules for AI assistants working on Linearly

The owner chats, and you write the note. The site is built with Astro and published from `main`
by `.github/workflows/deploy-website.yml`. Read `README.md` for the folder map.

## Add or change a note

1. Read `src/data/topic-tree.json`, the top of `src/data/version-history.json`, and one existing note.
2. Put each part at `src/content/notes/<subject-id>/<topic-id>/<01>-<page-name>.mdx`. Use 1 to 5 short parts.
   The path decides the page address, and the ids must be in `topic-tree.json`.
3. Start each file with `title`, `shortTitle` (used on the "Next" button) and `intro`.
4. In `topic-tree.json`, add the topic if it is missing, move `"isNext": true` to the next topic, and set
   `featuredTopicId` to the newest written topic. "Ready to read" appears by itself.
5. Add an entry at the TOP of `src/data/version-history.json`: `topicId`, the next `version` for that topic,
   today's `date`, `author`, a short `title`, the owner's own words in `request` (empty if none), and what was
   `removed` and `added` in plain words. Use the topicId `website` for design or code changes.
   Never edit or delete older entries.
6. Run `npm install`, then `npm run verify`. Look at the page at 390px and 1280px wide.
7. Commit as `note(<topic-id>): v<number> <what changed>`. For code, use `feat:`, `fix:`, `docs:` or `refactor:`.
   Tell the owner what changed and give the page link.

## Writing

- Simple English, short sentences, one idea per section. First what it is, then a picture, then details.
- Keep the owner's facts, numbers and examples. If something looks wrong, tell them. Do not change it silently.
- Say on the page when data is only a sample.
- The repo and site are public. Never add private information.
- In MDX, write `&lt;` for a "less than" sign, and `x<sub>1</sub>` for a small number.

## Components for notes

Use these without an import: `Formula`, `Callout`, `TermList` with `Term`, `SideBySide`, `BarComparison`,
`NumberTiles`, `XBar` (for the average of x), and the diagrams and sliders listed in `src/components/note-components.ts`.
`FlowingDiagram` in `components/interactive/` draws boxes with squares moving along the lines. To use it, make a small
file with the boxes and lines, like `TrainingLoopFlow.astro`.
Give every part at least one picture, graph or slider. For a new one:

- Drawings go in `components/diagrams/`, things with controls go in `components/interactive/`.
  Then add them to `note-components.ts`.
- Name the file after what it shows, such as `GradientDescentGraph.astro`. No short forms like `gd.astro`.
- Draw with blocks and straight lines, in the colours from `styles/design-tokens.css`. Text at least 23 units
  high in a 480-unit-wide drawing, and an `aria-label` that says what the picture shows.
- Tell classes apart by shape too, not only by colour.
- Put maths in `src/lib/` as small functions, with a test in `tests/`.

## Add a system design board

A board is a lesson that a pencil draws step by step. It is for wide screens. Phones see the finished picture, which they can zoom.

1. Add the topic under `system-design` in `topic-tree.json` with `"isBoard": true`.
2. Write the lesson at `src/drawing-boards/<topic-id>.ts`. Copy the shape of an existing one. The tools are in
   `src/lib/drawing-board/board-canvas.ts`, and the board is 1240 wide and 740 high.
3. Tell it as a thought process: a problem, the simplest try, how it fails, a question for the reader, then the fix.
   Draw first, then explain with `say`. Keep the wrong turns that teach something.
4. Add its details to `src/data/drawing-boards.json`, and credit a video or article that gave the idea.
   Use your own words and drawings.
5. Save a picture of the finished board at `public/board-pictures/<topic-id>.webp`, 2000x1196. Phones show it,
   so describe it in `pictureDescription`.
6. Watch it to the end at 1280px. No text may touch a line, a box edge or other text.

## Look of the website

- Every page is made of coloured panels on a black frame. The idea is blocks on one straight line.
- Change colours in `design-tokens.css` only. The hero is `--hero-background`, the buttons are `--colour-highlight`.
- Headlines use `--font-display`. Buttons use the `button` class and small labels use `tag`, both in `global.css`.
- The reading area of a note stays light and calm. Keep loud colours for the title and the home page.
- A new subject needs a `colour` in `topic-tree.json` and a scene in `components/blocks/scenes/`, added to
  `SubjectBlock.astro`. Without a scene it shows a plain block.
- If the hero changes, make `public/link-preview.png` again (1200x630). Chat apps show it for shared links.

## Code

- One job per file. Folders and files in kebab-case, components in PascalCase, and full words in names.
- Styles stay inside their component. Shared colours and sizes go in `design-tokens.css`.
- A comment says why, or what a file is for. Do not repeat the code in words.
- No new library unless a note truly needs it.

## Bring back an old version

Find it with `git log -- src/content/notes/<subject-id>/<topic-id>`, restore those files with
`git checkout <commit> -- <path>`, and record it as a NEW version. Never rewrite history or force-push.
The first design of the website (hand-drawn, no build step) is commit `cf0c880`.
