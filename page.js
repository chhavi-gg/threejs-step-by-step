import { PARTS, LESSONS } from './lessons.js';
const $ = (id) => document.getElementById(id);
const picture = (i) => `url(docs/${String(i + 1).padStart(2, '0')}.jpg)`;
const base = new URL('steps/', location.href).href.replace(/#.*/, '');

let count = 0;
$('strip').innerHTML = PARTS.map(([name, size]) => `<div><h3>${name}</h3><ol>${LESSONS.slice(count, count += size).map((lesson) => {
  const i = LESSONS.indexOf(lesson);
  return `<li><a href="#${i + 1}" title="${lesson.title}" aria-label="Step ${i + 1}: ${lesson.title}" style="background-image:${picture(i)}"></a></li>`;
}).join('')}</ol></div>`).join('');
const links = [...$('strip').querySelectorAll('a')];

const files = {}; // each file is fetched once; if that fails, the next try starts afresh
const load = (i) => files[i] ??= fetch(`steps/${LESSONS[i].file}`)
  .then((r) => { if (!r.ok) throw new Error(`Step ${i + 1} could not load. Check your connection and try again.`); return r.text(); })
  .then((text) => text.replaceAll('\r\n', '\n').trimEnd())
  .catch((error) => { delete files[i]; throw error; });

const mine = {}; // the code you changed
let now = -1, wanted = -1, original = '', lit = null;
async function open(i) {
  wanted = i;
  let text;
  try { text = await load(i); } catch (error) { return fail(error.message); }
  if (i !== wanted || i === now) return; // you went to another step while this one was loading
  now = i;
  original = text;
  const lesson = LESSONS[i];
  document.title = `${i + 1}. ${lesson.title} | three.js, step by step`;
  $('title').textContent = `${i + 1}. ${lesson.title}`;
  $('text').textContent = lesson.text;
  $('file').textContent = lesson.file;
  $('changes').innerHTML = lesson.changes.map(([name]) => `<button>${name}</button>`).join('');
  $('notes').innerHTML = lesson.notes.map(([, , title, words]) => `<button aria-pressed="false"><b>${title}</b>${words}</button>`).join('');
  $('back').disabled = i === 0;
  $('next').textContent = i === LESSONS.length - 1 ? 'Start again' : 'Next step';
  links.forEach((a, k) => { if (k === i) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
  const strip = $('strip'), here = links[i].getBoundingClientRect();
  strip.scrollLeft += here.left - strip.getBoundingClientRect().left - (strip.clientWidth - here.width) / 2;
  lit = null;
  $('editor').value = mine[i] ?? original;
  $('editor').scrollTop = $('editor').scrollLeft = 0;
  paint();
  run();
}

// The coloured text sits behind the see-through editor, line for line.
const safe = (text) => text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const PIECES = /(\/\/.*)|('(?:\\.|[^'\\\n])*')|\b(await|break|const|else|for|from|function|if|import|in|let|new|of|return|true|false|null|while|uniform|varying|attribute|void|float|vec[234]|int|mat[234]|sampler2D)\b|(?<![\w#.])(\d[\d_.]*)/g;
const colour = (line) => {
  let out = '', last = 0;
  for (const m of line.matchAll(PIECES)) {
    out += `${safe(line.slice(last, m.index))}<b class="${m[1] ? 'c' : m[2] ? 't' : m[3] ? 'k' : 'n'}">${safe(m[0])}</b>`;
    last = m.index + m[0].length;
  }
  return out + safe(line.slice(last));
};
function paint() {
  const code = $('editor').value, lines = code.split('\n'), before = original.split('\n'), known = new Set(before);
  const from = lit ? lines.findIndex((line) => line.startsWith(lit[0])) : -1;
  $('marks').innerHTML = lines.map((line, k) => `<i class="${from >= 0 && k >= from && k < from + lit[1] ? 'lit' : line && !known.has(line) ? 'changed' : ''}"><s>${colour(line)}</s>\n</i>`).join('');
  $('undo').hidden = code === original;
  LESSONS[now].changes.forEach(([, find, put], k) => {
    const b = $('changes').children[k], on = code.includes(put) && !code.includes(find);
    b.setAttribute('aria-pressed', on);
    b.disabled = !on && !code.includes(find);
  });
  follow();
  return from;
}
const follow = () => { $('marks').style.transform = `translateY(${-$('editor').scrollTop}px)`; $('marks').style.setProperty('--x', `${-$('editor').scrollLeft}px`); };
const show = (line) => { $('editor').scrollTop = Math.max(0, line - 4) * 23; $('editor').scrollLeft = 0; follow(); };

// Your code runs in its own small page, so a mistake there doesn't break this one.
function run() {
  $('error').hidden = true;
  const stage = $('stage'), old = stage.querySelectorAll('iframe'), view = document.createElement('iframe');
  view.title = LESSONS[now].title;
  stage.style.backgroundImage = picture(now);
  if (old.length && old[0].dataset.step !== String(now)) old.forEach((f) => f.remove());
  view.dataset.step = now;
  view.srcdoc = `<!doctype html><base href="${base}"><style>body{margin:0;overflow:hidden}canvas{display:block;touch-action:none}</style>
<script>
const tell = (data) => parent.postMessage(data, '*');
addEventListener('error', (e) => tell({ error: e.message || 'A file could not load. Check your connection.' }), true);
addEventListener('unhandledrejection', (e) => tell({ error: String(e.reason) }));
</script>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/"}}</script>
<script type="module">${$('editor').value.replaceAll('</script', '<\\/script')}
requestAnimationFrame(() => requestAnimationFrame(() => tell({ ready: true })));</script>`;
  stage.prepend(view);
}
const fail = (text) => { $('error').textContent = text; $('error').hidden = false; };
addEventListener('message', (e) => {
  const views = [...$('stage').querySelectorAll('iframe')], view = views.find((f) => f.contentWindow === e.source);
  if (!view || view !== views[0]) return; // from an older run
  if (e.data.error) fail(e.data.error);
  // Fade the new picture in, then take the old one away.
  if (e.data.ready) { view.classList.add('on'); window.drawn = now + 1; }
  if (e.data.ready || e.data.error) views.slice(1).forEach((f) => f.remove());
});

let soon;
$('editor').addEventListener('scroll', follow);
$('editor').addEventListener('input', () => { mine[now] = $('editor').value; paint(); clearTimeout(soon); soon = setTimeout(run, 900); });
let leaving = false;
$('editor').addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { leaving = true; return; }
  if (e.key === 'Tab' && !leaving && !e.shiftKey) { e.preventDefault(); document.execCommand('insertText', false, '  '); }
  if (e.key !== 'Shift') leaving = false;
});
function set(code) { clearTimeout(soon); mine[now] = code; $('editor').value = code; }
$('undo').onclick = () => { set(original); paint(); run(); };
$('changes').onclick = (e) => {
  const k = [...$('changes').children].indexOf(e.target.closest('button'));
  if (k < 0) return;
  const [, find, put] = LESSONS[now].changes[k], code = $('editor').value, on = code.includes(put) && !code.includes(find);
  const next = on ? code.replaceAll(put, find) : code.replaceAll(find, put);
  set(next);
  release();
  paint();
  show(next.split('\n').findIndex((line) => line.includes(on ? find : put)));
  run();
};
const release = () => { lit = null; [...$('notes').children].forEach((b) => b.setAttribute('aria-pressed', false)); };
$('notes').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const again = b.getAttribute('aria-pressed') === 'true';
  release();
  if (!again) { lit = LESSONS[now].notes[[...$('notes').children].indexOf(b)]; b.setAttribute('aria-pressed', true); }
  const from = paint();
  if (from >= 0) show(from);
};
$('back').onclick = () => { location.hash = now; };
$('next').onclick = () => { location.hash = now === LESSONS.length - 1 ? 1 : now + 2; };
const go = () => open(Math.min(LESSONS.length, Math.max(1, parseInt(location.hash.slice(1)) || 1)) - 1);
addEventListener('hashchange', go);
await go();
window.ready = true;
