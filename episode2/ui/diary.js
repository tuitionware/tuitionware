// His diary. It isn't saved: the age of the world and the answers you gave him say what must be in it.
import { CYCLE, ERA_NAMES, HISTORY, LAUNCH, QUESTIONS } from './history.js';

export function makeDiary({ diary: words, things, forks }) {
  // Goes through a list from start to end before anything is repeated
  const taker = (list, from) => { let i = from; return () => list[i++ % list.length]; };
  return {
    // Every entry until now, the newest one first: { era, hour, text }
    read(total, answerTo) {
      const hours = total % CYCLE, world = Math.floor(total / CYCLE);
      const built = taker(words.built, world * 11), idle = taker(words.idle, world * 17);
      const pages = [];
      for (const era of ERA_NAMES.slice(1)) {
        const items = HISTORY.filter((item) => item.era === era);
        if (hours < items[0].start) break;
        pages.push({ era, hour: items[0].start, text: words.first[era] });
        items.forEach((item, i) => {
          const { from, until, items: [asked] } = QUESTIONS[era] ?? { items: [] };
          const name = things[item.name][0];
          const what = /^(I|My) /.test(name) ? name : name[0].toLowerCase() + name.slice(1);
          // Always taken from the lists, so an answer never changes the other pages
          const line = built();
          if (item === asked && answerTo(era) !== '-') pages.push({ era, hour: (from + until) / 2, text: words.told.replace('{ask}', forks[era].ask).replace('{answer}', forks[era].options[answerTo(era)].toLowerCase()) });
          pages.push({ era, hour: item.end, text: line.replace('{thing}', what).replace(/^./, (letter) => letter.toUpperCase()) });
          if (i % 3 === 1) pages.push({ era, hour: item.end + (Math.min(items[i + 1]?.end ?? item.end, LAUNCH) - item.end) / 2, text: idle() });
        });
      }
      // One age ends in the same moment as the next one starts, so the age comes first.
      const age = ({ era }) => ERA_NAMES.indexOf(era);
      return pages.filter(({ hour }) => hour <= hours).sort((a, b) => age(a) - age(b) || a.hour - b.hour).reverse();
    },
  };
}
