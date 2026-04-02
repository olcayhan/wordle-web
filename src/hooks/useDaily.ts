import { useMemo, useState } from 'react';
import { TURKISH_WORDS } from '../data/words';

export const useDailyWord = () => {
  const [now] = useState(() => Date.now());

  return useMemo(() => {
    // Launch day for this new Wordle TR project (March 31, 2026)
    const epoch = new Date('2026-03-31T00:00:00').valueOf();
    const msInDay = 86400000;
    
    // Normalize to timezone offset to ensure "day" flips at midnight local time
    const tzOffsetMs = new Date().getTimezoneOffset() * 60000;
    const localNow = now - tzOffsetMs;
    const localEpoch = epoch - new Date('2024-01-01T00:00:00').getTimezoneOffset() * 60000;
    
    const daysPassed = Math.floor((localNow - localEpoch) / msInDay);
    
    // To be perfectly safe against negative days during testing or timezones
    const index = Math.max(0, daysPassed);
    
    return {
      wordOfDay: TURKISH_WORDS[index % TURKISH_WORDS.length],
      dayNumber: index + 1
    };
  }, [now]);
};
