import { useState, useEffect } from 'react';

export interface GameStats {
  played: number;
  won: number;
  currentStreak: number;
  maxStreak: number;
  guessDistribution: number[];
}

const STATS_KEY = 'wordle-stats';

const getInitialStats = (): GameStats => ({
  played: 0,
  won: 0,
  currentStreak: 0,
  maxStreak: 0,
  guessDistribution: [0, 0, 0, 0, 0, 0],
});

export const useStats = () => {
  const [stats, setStats] = useState<GameStats>(() => {
    const saved = localStorage.getItem(STATS_KEY);
    return saved ? JSON.parse(saved) : getInitialStats();
  });

  useEffect(() => {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  }, [stats]);

  const recordWin = (guesses: string[], won: boolean) => {
    if (won && guesses.length > 0 && guesses.length <= 6) {
      const newStats = { ...stats };
      newStats.played += 1;
      newStats.won += 1;
      newStats.currentStreak += 1;
      newStats.maxStreak = Math.max(newStats.maxStreak, newStats.currentStreak);
      newStats.guessDistribution[guesses.length - 1] += 1;
      setStats(newStats);
    }
  };

  const recordLoss = () => {
    const newStats = { ...stats };
    newStats.played += 1;
    newStats.currentStreak = 0;
    setStats(newStats);
  };

  const winPercentage = stats.played > 0 
    ? Math.round((stats.won / stats.played) * 100) 
    : 0;

  return {
    stats,
    recordWin,
    recordLoss,
    winPercentage,
  };
};