import { LESSONS } from './lessons.js';
const $ = (id) => document.getElementById(id);
const fresh = await fetch('steps/new-lines.json').then((r) => r.json());
const originals = {}, mine = {}; // the code as written, and what you changed
let now = -1, isNew = [];

LESSONS.forEach((lesson, i) => {
  const li = document.createElement('li'), a = document.createElement('a');
  a.href = `#${i + 1}`;
  a.innerHTML = `<b>${i + 1}</b><span>${lesson.title}</span>`;
  li.append(a);
  $('rail').append(li);
});

// Each file is fetched once. If that fails, the next try starts afresh.
const files = {};
const load = (i) => files[i] ??= fetch(`steps/${LESSONS[i].file}.js`)
  .then((r) => { if (!r.ok) throw new Error(`Could not load step ${i + 1}`); return r.text(); })
  .catch((error) => { delete files[i]; throw error; });

let wanted = -1;
async function open(i) {
  wanted = i;
  if (i === now) return;
  const lesson = LESSONS[i], name = `${lesson.file}.js`;
  originals[i] = await load(i);
  if (i !== wanted) return; // you went to another step while this one was loading
  now = i;
  document.title = `${i + 1}. ${lesson.title} | three.js, step by step`;
  $('number').textContent = `Step ${i + 1} of ${LESSONS.length}`;
  $('title').textContent = lesson.title;
  $('text').textContent = lesson.text;
  $('done').textContent = lesson.done;
  $('file').textContent = `steps/${name}`;
  $('tries').innerHTML = lesson.tries.map((t) => `<li>${t}</li>`).join('');
  $('back').disabled = i === 0;
  $('next').textContent = i === LESSONS.length - 1 ? 'Start again' : 'Next step';
  [...$('rail').querySelectorAll('a')].forEach((a, k) => { a.classList.toggle('past', k < i); if (k === i) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
  $('rail').children[i].scrollIntoView({ block: 'nearest', inline: 'center' });
  const lines = originals[i].split('\n');
  isNew = new Set(fresh[name].map((n) => lines[n]));
  $('editor').value = mine[i] ?? originals[i];
  mark();
  // Show the first new line, with a little of the code above it.
  $('editor').scrollTop = Math.max(0, fresh[name][0] - 3) * parseFloat(getComputedStyle($('editor')).lineHeight);
  $('editor').scrollLeft = 0;
  run();
}

// The lime marks sit behind the text, line for line.
function mark() {
  $('marks').innerHTML = $('editor').value.split('\n').map((line) => `<i${isNew.has(line) && line ? ' class="new"' : ''}>\n</i>`).join('');
  follow();
}
const follow = () => { $('marks').style.transform = `translateY(${-$('editor').scrollTop}px)`; };

function run() {
  $('error').hidden = true;
  const code = $('editor').value.replaceAll('</script', '<\\/script');
  // The code runs in its own small page, so a mistake there doesn't break this one.
  $('view').srcdoc = `<!doctype html><style>body{margin:0;overflow:hidden}canvas{display:block}</style>
<script>
const tell = (text) => parent.postMessage({ error: String(text) }, '*');
addEventListener('error', (e) => tell(e.message || 'The code could not start.'));
addEventListener('unhandledrejection', (e) => tell(e.reason));
</script>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/"}}</script>
<script type="module">${code}</script>`;
}
addEventListener('message', (e) => {
  if (e.source !== $('view').contentWindow || !e.data.error) return;
  $('error').textContent = e.data.error;
  $('error').hidden = false;
});

$('editor').addEventListener('scroll', follow);
$('editor').addEventListener('input', () => { mine[now] = $('editor').value; mark(); });
let leaving = false;
$('editor').addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') return run();
  if (e.key === 'Escape') { leaving = true; return; }
  if (e.key === 'Tab' && !leaving && !e.shiftKey) { e.preventDefault(); document.execCommand('insertText', false, '  '); }
  if (e.key !== 'Shift') leaving = false;
});
$('run').onclick = run;
$('undo').onclick = () => { delete mine[now]; $('editor').value = originals[now]; mark(); run(); };
$('back').onclick = () => { location.hash = now; };
$('next').onclick = () => { location.hash = now === LESSONS.length - 1 ? 1 : now + 2; scrollTo(0, 0); };

const go = () => open(Math.min(LESSONS.length, Math.max(1, parseInt(location.hash.slice(1)) || 1)) - 1);
addEventListener('hashchange', go);
await go();
window.ready = true;

// Fetch the other steps now, so each one opens at once.
LESSONS.forEach((_, i) => load(i).catch(() => {}));
