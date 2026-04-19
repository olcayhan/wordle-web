import { useMemo, useState } from 'react';
import { TURKISH_WORDS } from '../data/words';

export const useDailyWord = () => {
  const [now] = useState(() => Date.now());

  return useMemo(() => {
    const epoch = new Date('2026-03-31T00:00:00').valueOf();
    const msInDay = 86400000;
    const daysPassed = Math.floor((now - epoch) / msInDay);
    const index = Math.max(0, daysPassed);
    
    return {
      wordOfDay: TURKISH_WORDS[index % TURKISH_WORDS.length],
      dayNumber: index + 1
    };
  }, [now]);
};
