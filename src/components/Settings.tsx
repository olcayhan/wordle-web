import React from 'react';
import { motion } from 'framer-motion';
import { X, Settings as SettingsIcon, BarChart3, Sun, Moon, HelpCircle } from 'lucide-react';

interface SettingsProps {
  hardMode: boolean;
  onHardModeToggle: () => void;
  darkMode: boolean;
  onDarkModeToggle: () => void;
  onShowStats: () => void;
  onShowTutorial: () => void;
  onClose: () => void;
}

export const Settings: React.FC<SettingsProps> = ({
  hardMode,
  onHardModeToggle,
  darkMode,
  onDarkModeToggle,
  onShowStats,
  onShowTutorial,
  onClose,
}) => {
  return (
    <motion.div 
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div 
        className="modal-content settings-modal"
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
          <SettingsIcon size={24} style={{ marginRight: '8px' }} />
          Ayarlar
        </h2>
        
        <div className="settings-section">
          <button 
            className="settings-btn"
            onClick={onHardModeToggle}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <span>Zor Mod</span>
              <span className={hardMode ? 'active-check' : ''}>
                {hardMode ? '✓' : ''}
              </span>
            </div>
          </button>
          {hardMode && (
            <p className="settings-hint">
              Reveal edilen harfleri doğru pozisyonda kullanmalısın
            </p>
          )}
        </div>

        <div className="settings-section">
          <button 
            className="settings-btn"
            onClick={onShowStats}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <BarChart3 size={20} />
              İstatistikler
            </div>
          </button>
        </div>

        <div className="settings-section">
          <button 
            className="settings-btn"
            onClick={onShowTutorial}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <HelpCircle size={20} />
              Nasıl Oynanır
            </div>
          </button>
        </div>

        <div className="settings-section">
          <button 
            className="settings-btn"
            onClick={onDarkModeToggle}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              {darkMode ? 'Açık Tema' : 'Koyu Tema'}
            </div>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};