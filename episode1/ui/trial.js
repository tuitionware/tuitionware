// The judge's rules. Only calculations, nothing about the screen.

const CHARGES_PER_TRIAL = 3;

export function formatTime(minuteOfDay) {
  const hour = Math.floor(minuteOfDay / 60);
  const minute = String(Math.floor(minuteOfDay % 60)).padStart(2, '0');
  return `${hour % 12 || 12}:${minute} ${hour < 12 ? 'AM' : 'PM'}`;
}

export function formatNumber(value) {
  return value.toLocaleString('en-US', { maximumFractionDigits: 1 });
}

// How many times over the limit a value is. 0 if it's under.
function severityOf(charge, evidence) {
  const value = evidence[charge.metric];
  if (value === undefined) return 0; // not counted, because it wasn't allowed
  if (charge.between) {
    const [from, to] = charge.between;
    return value >= from && value < to ? 1.5 : 0;
  }
  return value >= charge.min ? value / charge.min : 0;
}

function shuffled(list) {
  return list
    .map((item) => ({ item, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);
}

// Finds every charge that is over its limit, worst first.
export function findCharges(evidence, book) {
  const found = [];
  const groups = new Map();
  for (const charge of book.evidence) {
    const severity = severityOf(charge, evidence);
    if (!severity) continue;
    const value = evidence[charge.metric];
    const isTime = Boolean(charge.between);
    const text = isTime ? formatTime(value) : formatNumber(value);
    const result = {
      id: charge.id,
      name: charge.name,
      rawLine: charge.line, // {n} and {time} are filled in on screen
      shown: text, // the number as shown on screen
      unit: charge.unit,
      value,
      isTime,
      severity,
    };
    // Never use the same number twice. A heavier charge later in the list replaces the earlier one.
    if (charge.group && groups.has(charge.group)) {
      result.severity = Math.max(severity, found[groups.get(charge.group)].severity);
      found[groups.get(charge.group)] = result;
      continue;
    }
    if (charge.group) groups.set(charge.group, found.length);
    found.push(result);
  }
  return found.sort((a, b) => b.severity - a.severity);
}

// The three charges on the card. Joke charges only fill in when there are fewer than three real ones. None at all means not guilty.
export function chargesForCard(evidence, book) {
  const found = findCharges(evidence, book);
  if (found.length === 0) return [];
  const worst = found.slice(0, CHARGES_PER_TRIAL);
  const jokes = shuffled(book.always)
    .slice(0, CHARGES_PER_TRIAL - worst.length)
    .map((charge) => ({ name: charge.name, severity: 1 }));
  return [...worst, ...jokes];
}

export function sentenceFor(charges, sentences) {
  const average = charges.reduce((sum, c) => sum + Math.min(c.severity, 8), 0) / charges.length;
  return sentences[average < 1.4 ? 0 : average < 2.2 ? 1 : average < 4 ? 2 : 3];
}

// Keeps the judge from talking too much. now is in milliseconds.
export function makeLimiter(most, period) {
  let spoken = [];
  return (now) => {
    spoken = spoken.filter((time) => now - time < period);
    if (spoken.length >= most) return false;
    spoken.push(now);
    return true;
  };
}
