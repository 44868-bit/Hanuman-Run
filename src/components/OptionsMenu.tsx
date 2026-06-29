import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Keyboard, RotateCcw } from 'lucide-react';
import { ScreenState, Controls } from '../types';

interface OptionsMenuProps {
  key?: React.Key;
  setScreen: (screen: ScreenState) => void;
  controls: Controls;
  setControls: (controls: Controls) => void;
}

const defaultControls: Controls = {
  up: 'W',
  down: 'S',
  left: 'A',
  right: 'D',
  action: 'Space',
};

export function OptionsMenu({ setScreen, controls, setControls }: OptionsMenuProps) {
  const [listeningKey, setListeningKey] = useState<keyof Controls | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!listeningKey) return;
      e.preventDefault();
      
      let key = e.key;
      if (key === ' ') key = 'Space';
      if (key.length === 1) key = key.toUpperCase();
      
      setControls({ ...controls, [listeningKey]: key });
      setListeningKey(null);
    };

    if (listeningKey) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [listeningKey, controls, setControls]);

  const handleReset = () => {
    setControls(defaultControls);
    setListeningKey(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-slate-100 p-8"
    >
      <div className="w-full max-w-2xl bg-slate-900/80 backdrop-blur-sm border border-slate-800 rounded-2xl p-8 shadow-2xl">
        <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-800">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setScreen('menu')}
              className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-white"
            >
              <ArrowLeft size={24} />
            </button>
            <h2 className="text-2xl font-bold uppercase tracking-wider flex items-center space-x-3">
              <Keyboard className="text-indigo-500" />
              <span>Controls</span>
            </h2>
          </div>
          <button
            onClick={handleReset}
            className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <RotateCcw size={16} />
            <span>Reset Defaults</span>
          </button>
        </div>

        <div className="space-y-4">
          {(Object.keys(controls) as Array<keyof Controls>).map((action) => (
            <div
              key={action}
              className="flex items-center justify-between p-4 bg-slate-950/50 rounded-xl border border-slate-800/50 hover:border-indigo-500/30 transition-colors"
            >
              <span className="text-lg font-medium text-slate-300 capitalize">
                Move {action}
              </span>
              <button
                onClick={() => setListeningKey(action)}
                className={`min-w-[120px] px-6 py-3 rounded-lg font-mono font-bold text-center transition-all ${
                  listeningKey === action
                    ? 'bg-indigo-600 text-white shadow-[0_0_15px_rgba(79,70,229,0.5)] scale-105'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {listeningKey === action ? 'Press Key...' : controls[action]}
              </button>
            </div>
          ))}
        </div>
        
        {listeningKey && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 text-center text-indigo-400 font-medium"
          >
            Press any key to bind to {listeningKey}...
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
