export const LIMIT = 5000;
export const QUESTIONS = 20;
export const generate = (round, random = Math.random) => {
  const [symbol, apply] = [
    ['+', (a, b) => a + b], ['−', (a, b) => a - b],
    ['×', (a, b) => a * b], ['÷', (a, b) => a / b],
  ][Math.floor(random() * 4)];
  const max = round === 10 ? 1000 : Math.min(10 * round, 100);
  let a = Math.floor(random() * max) + 1;
  const b = Math.floor(random() * max) + 1;
  if (symbol === '÷') a *= b;
  return { text: `${a} ${symbol} ${b}`, answer: apply(a,b) };
};
export const points = (correct, elapsed) => correct && elapsed <= LIMIT ? Math.min(5, 6 - Math.ceil(elapsed / 1000)) : 0;
export const nextRound = (round, score) => score > 60 ? Math.min(10, round + 1) : 1;
