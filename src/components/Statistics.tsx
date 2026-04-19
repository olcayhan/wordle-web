import React from 'react';
import { motion } from 'framer-motion';
import { X, BarChart3 } from 'lucide-react';
import type { GameStats } from '../hooks/useStats';

interface StatisticsProps {
  stats: GameStats;
  winPercentage: number;
  onClose: () => void;
}

export const Statistics: React.FC<StatisticsProps> = ({ 
  stats, 
  winPercentage, 
  onClose 
}) => {
  const maxDistribution = Math.max(...stats.guessDistribution, 1);

  return (
    <motion.div 
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div 
        className="modal-content statistics-modal"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          className="modal-close"
          onClick={onClose}
        >
          <X size={24} />
        </button>
        
        <h2 className="modal-title">
          <BarChart3 size={24} style={{ marginRight: '8px' }} />
          İstatistikler
        </h2>
        
        <div className="stats-grid">
          <div className="stat-item">
            <span className="stat-value">{stats.played}</span>
            <span className="stat-label">Oynanan</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{winPercentage}</span>
            <span className="stat-label">Kazanma %</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{stats.currentStreak}</span>
            <span className="stat-label">Seri</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{stats.maxStreak}</span>
            <span className="stat-label">En İyi Seri</span>
          </div>
        </div>

        <div className="distribution-section">
          <h3>Dağılım</h3>
          <div className="distribution-chart">
            {stats.guessDistribution.map((count, index) => (
              <div key={index} className="distribution-row">
                <span className="guess-number">{index + 1}</span>
                <div className="guess-bar-container">
                  <motion.div 
                    className="guess-bar"
                    initial={{ width: 0 }}
                    animate={{ width: `${(count / maxDistribution) * 100}%` }}
                    transition={{ delay: index * 0.05, duration: 0.3 }}
                  />
                  <span className="guess-count">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="next-wordle-hint">
          Yarın yeni kelime geliyor! 🔄
        </p>
      </motion.div>
    </motion.div>
  );
};