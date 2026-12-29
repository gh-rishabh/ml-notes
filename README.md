# Linearly

Machine learning notes with diagrams, sliders and version history.
Live site: https://linearly.net/

Built with [Astro](https://astro.build). Notes are text files (MDX), and each file becomes one page.

## Where things are

```text
src/
├── content/notes/             The notes. One folder per topic, one file per part.
│   └── deep-learning/perceptron/
│       ├── 01-what-is-a-perceptron.mdx
│       ├── 02-make-a-prediction.mdx
│       ├── 03-a-perceptron-is-a-line.mdx
│       └── 04-neuron-terms-and-code.mdx
├── drawing-boards/            System design lessons, drawn step by step. One file per board.
├── data/
│   ├── drawing-boards.json    Title, summary and credit of each board
│   ├── topic-tree.json        Subjects with their colours, and topics in reading order
│   └── version-history.json   The "What changed" page
├── components/
│   ├── navigation/            Header, footer, topic sidebar, phone menu, progress bar
│   ├── home/                  Home page panels: hero, two ways to explain, numbers, new notes, boards
│   ├── blocks/                The logo and the 3D block of each subject (one scene file per subject)
│   ├── drawing-board/         The board page: drawing, explanation, controls, phone view
│   ├── note-blocks/           Formula, callout, term list, comparison cards, bars
│   ├── diagrams/              Drawings that explain an idea
│   ├── interactive/           Sliders and graphs you can change
│   ├── pixel-art/             The robot in callouts, and the arrow in buttons
│   └── note-components.ts     Components that notes can use without an import
├── layouts/                   Page frames: one for every page, one for notes, one for boards
├── lib/                       Helper code: note addresses, topic tree, search, maths, 3D block and board drawing tools
├── pages/                     Website addresses: home, topics, notes, system design, what changed, 404, sitemap
└── styles/                    Colours and fonts (design-tokens.css), base styles, note text
tests/                         Checks for the maths and the data files
.github/workflows/             Checks, builds and publishes the site after each push
```

## Commands

| Command          | What it does                                 |
| ---------------- | -------------------------------------------- |
| `npm install`    | Installs the tools (once)                    |
| `npm run dev`    | Opens the site on your computer              |
| `npm run verify` | Checks types, runs tests and builds the site |
| `npm run format` | Tidies the code                              |

## Adding notes

Ask Claude, or follow [CLAUDE.md](CLAUDE.md).
