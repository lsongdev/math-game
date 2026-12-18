import { generate, points, nextRound, LIMIT, QUESTIONS } from './game.mjs';

const byId = id => document.getElementById(id);
const bestKey = 'mental-math-best';
let best = 0;
try { best = Math.max(0, Number(localStorage.getItem(bestKey)) || 0); } catch {}
let round = 1, score = 0, count = 0, phase = 'ready', question, response = '', opened, timer, transition;
let pauseAt;
const keys = [...byId('keys').querySelectorAll('button')];

function view(name) {
  for (const id of ['ready', 'play', 'result']) byId(id).hidden = id !== name;
}
function stats() {
  byId('round').textContent = round;
  byId('best').textContent = best;
  byId('score').textContent = score;
}
function updateAnswer() {
  byId('answer').textContent = response || '?';
  keys.at(-1).disabled = !/^-?\d+$/.test(response);
}
function drawClock(now) {
  if (phase !== 'answering' || pauseAt !== undefined) return;
  const remaining = Math.max(0, LIMIT - (now - opened));
  const bar = byId('time');
  bar.value = remaining;
  bar.classList.toggle('urgent', remaining <= 2000);
  if (remaining === 0) finish(true);
  else timer = requestAnimationFrame(drawClock);
}
function openQuestion() {
  question = generate(round);
  opened = performance.now();
  pauseAt = byId('rules').open ? opened : undefined;
  phase = 'answering';
  response = '';
  byId('count').textContent = `${String(count + 1).padStart(2, '0')} / ${QUESTIONS}`;
  byId('problem').textContent = question.text;
  byId('feedback').textContent = '';
  byId('feedback').removeAttribute('data-state');
  keys.forEach(button => button.disabled = false);
  updateAnswer();
  drawClock(opened);
}
function start() {
  clearTimeout(transition);
  cancelAnimationFrame(timer);
  score = count = 0;
  stats();
  view('play');
  openQuestion();
}
function finish(timedOut = false) {
  if (phase !== 'answering' || pauseAt !== undefined) return;
  phase = 'feedback';
  cancelAnimationFrame(timer);
  const elapsed = performance.now() - opened;
  const expired = timedOut || elapsed > LIMIT;
  const correct = !expired && Number(response) === question.answer;
  const earned = points(correct, elapsed);
  score += earned;
  count++;
  if (score > best) {
    best = score;
    try { localStorage.setItem(bestKey, String(best)); } catch {}
  }
  stats();
  byId('feedback').dataset.state = correct ? 'correct' : 'miss';
  byId('feedback').textContent = correct ? `Correct · +${earned}` : expired ? `Time’s up · ${question.answer}` : `Answer: ${question.answer}`;
  keys.forEach(button => button.disabled = true);
  transition = setTimeout(() => {
    if (count < QUESTIONS) return openQuestion();
    phase = 'result';
    const next = nextRound(round, score);
    byId('summary').textContent = `${score} points`;
    byId('outcome').textContent = next > round ? `Round ${next} unlocked.` : `Best: ${best} points.`;
    round = next;
    byId('again').textContent = `Play round ${round}`;
    view('result');
    byId('again').focus({preventScroll:true});
  }, 1000);
}
function input(key) {
  if (phase !== 'answering' || pauseAt !== undefined) return;
  if (key === 'Enter') {
    if (/^-?\d+$/.test(response)) finish();
    return;
  }
  if (key === 'Backspace') response = response.slice(0, -1);
  else if (key === '-') response = response.startsWith('-') ? response.slice(1) : `-${response}`;
  else if (response.replace('-', '').length < 7) response += key;
  updateAnswer();
}
byId('start').onclick = byId('again').onclick = start;
keys.forEach(button => { button.onclick = () => input(button.dataset.key); });
document.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || phase !== 'answering' || byId('rules').open) return;
  if (event.key === 'Enter' && (event.target === byId('help'))) return;
  if (/^[\d-]$/.test(event.key) || ['Enter', 'Backspace'].includes(event.key)) {
    event.preventDefault();
    if (!event.repeat || event.key === 'Backspace') input(event.key);
  }
});
const rules = byId('rules');
byId('help').onclick = () => {
  if (phase === 'answering') { pauseAt = performance.now(); cancelAnimationFrame(timer); }
  rules.showModal();
};
rules.addEventListener('close', () => {
  if (phase !== 'answering' || pauseAt === undefined) return;
  opened += performance.now() - pauseAt;
  pauseAt = undefined;
  drawClock(performance.now());
});
stats();
