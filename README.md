# ML Notes

Machine learning notes with diagrams, sliders and version history.
Live site: https://gh-rishabh.github.io/ml-notes/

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
├── data/
│   ├── topic-tree.json        Subjects and topics shown in the tree
│   └── version-history.json   The "What changed" page
├── components/
│   ├── navigation/            Header, footer, topic sidebar, progress bar, next button
│   ├── home/                  Hero, subject boxes, topic tree
│   ├── note-blocks/           Formula, callout, term list, comparison cards, bars
│   ├── diagrams/              Drawings that explain an idea
│   ├── interactive/           Sliders and graphs you can change
│   ├── pixel-art/             Draws the pixel characters
│   └── note-components.ts     Components that notes can use without an import
├── layouts/                   Page frames: one for every page, one for notes
├── lib/                       Helper code: note addresses, topic tree, perceptron maths
├── pages/                     Website addresses: home, notes, what changed, 404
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
