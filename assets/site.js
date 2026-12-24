// Draws the top bar, progress, next button, home page and "What changed" page
// from data/notes.json and data/changes.json. New notes only need new data there.
{
const root = new URL('../', document.currentScript.src).href;
const el = (tag, attrs = {}, ...kids) => {
  const svg = ['svg', 'path'].includes(tag);
  const n = svg ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined) n.setAttribute(k, v);
  n.append(...kids.filter((k) => k !== null && k !== undefined));
  return n;
};
const icon = (p) => el('svg', { viewBox: '0 0 64 64', 'aria-hidden': 'true', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
  el('path', { d: p.icon[0], stroke: '#16232F', 'stroke-width': 4.5 }), el('path', { d: p.icon[1], stroke: p.color, 'stroke-width': 6 }));
const day = (iso) => new Date(iso + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const get = (f) => fetch(root + 'data/' + f, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw Error(f); return r.json(); });
const page = document.body.dataset;
const top = el('nav', { class: 'top wrap' + (page.topic ? '' : ' wide') }, el('a', { class: 'logo', href: root + 'index.html' }, 'ML Notes'),
  el('a', { href: root + 'index.html', 'aria-current': page.page === 'home' ? 'page' : null }, 'Topics'),
  el('a', { href: root + 'changes.html', 'aria-current': page.page === 'changes' ? 'page' : null }, 'What changed'));
document.body.prepend(top);

const partsList = (t) => el('div', { class: 'parts' }, ...t.parts.map((p) => el('a', { href: root + p.file }, icon(p), el('span', {}, el('h3', {}, p.name), el('small', {}, p.sub)))));

Promise.all([get('notes.json'), get('changes.json')]).then(([notes, changes]) => {
  if (page.topic) {
    const t = notes.topics.find((x) => x.id === page.topic), i = Number(page.part) - 1;
    const latest = changes.find((c) => c.topic === t.id);
    top.after(el('div', { class: 'wrap' }, el('div', { class: 'steps' }, ...t.parts.map((p, n) => el('a', { href: root + p.file, class: n <= i ? 'done' : '', 'aria-label': 'Part ' + (n + 1) + ', ' + p.name, 'aria-current': n === i ? 'page' : null }))),
      el('div', { class: 'part' }, t.name + ', part ' + (i + 1) + ' of ' + t.parts.length + (latest ? '. Version ' + latest.version + ', ' + day(latest.date) : ''))));
    const next = t.parts[i + 1];
    if (next) document.getElementById('next').append(el('a', { class: 'btn', href: root + next.file }, 'Next: ' + next.name));
  }
  if (page.page === 'home') {
    const [first, ...rest] = [...notes.topics].reverse();
    document.getElementById('latest').append(el('h2', { style: 'margin:0' }, first.name), el('p', { style: 'margin:0' }, first.sub), ...partsList(first).childNodes);
    for (const t of rest) document.getElementById('more').append(el('h2', {}, t.name), el('p', {}, t.sub), partsList(t));
    document.getElementById('road').append(...notes.roadmap.map((r) => el('li', { class: r.done ? 'done' : '' }, r.name, r.note ? el('span', { class: 'small' }, ' ' + r.note) : null)));
    document.getElementById('log').append(...changes.slice(0, 4).map((c) => el('a', { href: root + 'changes.html#' + c.topic + '-' + c.version }, el('b', {}, c.title), el('span', {}, day(c.date) + ', by ' + c.by))));
  }
  if (page.page === 'changes') {
    const list = document.getElementById('vlist'), box = document.getElementById('vbox');
    const name = (id) => notes.topics.find((t) => t.id === id)?.name ?? id;
    const show = (c) => {
      list.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === c.topic + '-' + c.version));
      const isNow = changes.find((x) => x.topic === c.topic) === c;
      box.replaceChildren(...[el('h2', { style: 'margin:0 0 6px' }, name(c.topic) + ', version ' + c.version),
        c.asked ? el('p', { class: 'small' }, 'You asked: “' + c.asked + '”') : null,
        ...(c.removed || []).flatMap((x, n) => [n ? null : el('strong', { class: 'bad' }, 'Removed'), el('p', { class: 'del' }, x)]),
        ...(c.added || []).flatMap((x, n) => [n ? null : el('strong', { class: 'good' }, 'Added'), el('p', { class: 'add' }, x)]),
        el('p', {}, isNow ? 'This is the version on your site now.' : 'To go back, tell Claude: “Bring back version ' + c.version + ' of ' + name(c.topic) + ' in ' + notes.repo + '”.'),
        el('a', { href: 'https://github.com/' + notes.repo + '/commits/main/notes/' + c.topic }, 'See the full history on GitHub')].filter(Boolean));
    };
    list.append(...changes.map((c) => { const b = el('button', { type: 'button', 'data-id': c.topic + '-' + c.version }, el('i', {}, String(c.version)), el('span', {}, el('b', {}, c.title), name(c.topic) + ', ' + day(c.date) + ', by ' + c.by)); b.onclick = () => show(c); return b; }));
    show(changes.find((c) => '#' + c.topic + '-' + c.version === location.hash) || changes[0]);
  }
}).catch((e) => { console.error(e); top.after(el('p', { class: 'wrap' }, 'Part of this page could not load. Please refresh.')); });
}
