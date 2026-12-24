# ML Notes: rules for Claude

This repo is a study-notes website with hand-drawn style, served by GitHub Pages from `main`.
It has no build step: what is in the repo is the site. The owner chats, you write the note.

## When asked to add or change a note
1. Read `data/notes.json`, `data/changes.json` and one existing part, such as `notes/perceptron/1-what-it-is.html`.
2. New topic: make `notes/<topic-id>/` with one HTML file per part (1 to 5 short parts). Copy the page shell from an existing part. Set `data-topic` and `data-part` on `<body>`.
3. Add the topic to the END of `topics` in `data/notes.json` (the home page features the last one). Each part needs `file`, `name`, `sub`, `color` and a two-path `icon` drawn on a 64x64 grid. Update `roadmap` if it applies.
4. Add an entry at the TOP of `data/changes.json`: next version number for that topic, today's date, `by`, a short `title`, what the owner `asked`, and the `removed` and `added` text in plain words. Never edit or delete older entries.
5. Check it: run `python3 -m http.server` and open the page at 390px and 1280px wide. No sideways scroll, no script errors, sliders work.
6. Commit as `<topic>: v<number> <what changed>`. Say which topic changed and give the page link.

## Bringing back an old version
Find it with `git log -- notes/<topic-id>`, restore those files with `git checkout <commit> -- notes/<topic-id>`, and record it as a NEW version. Never rewrite history or force-push.

## Writing
- Simple English, short sentences, one idea per section. Start with what it is, then a picture, then details.
- Keep the owner's facts, numbers and examples. If something looks wrong, tell them; do not silently change it.
- Mark invented data as sample data on the page.
- Never put private information here: the repo and site are public.

## Style
- Use the classes in `assets/style.css`: `hl`, `lead`, `card`, `chip`, `band`, `two`, `three`, `row`, `trick`, `diff`, `bars`, `code`, `sum`, `verdict`, `btn`. Add a class there only if none fits.
- Draw diagrams as inline SVG: ink `#16232F` outlines 3.5 to 5px, round caps, slightly uneven curves, flat fills from the colours at the top of `style.css`, text 16px or larger, an `aria-label` that describes the picture.
- Every part should have one picture, graph or slider that explains the idea. Animate with CSS transforms; reduced motion is already handled.
- Do not tell classes apart by colour alone: also use shape or a label.
- No emoji, no frameworks, no libraries unless a note truly needs one.
