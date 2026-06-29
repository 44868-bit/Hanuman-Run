import React from 'react';
import { motion } from 'motion/react';
import { Settings, Play } from 'lucide-react';
import { ScreenState } from '../types';

interface MainMenuProps {
  key?: React.Key;
  setScreen: (screen: ScreenState) => void;
}

export function MainMenu({ setScreen }: MainMenuProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-slate-100 p-8"
    >
      <div className="flex flex-col items-center max-w-md w-full space-y-12">
        <motion.img
          initial={{ scale: 0.8, opacity: 0, y: -20 }}
          animate={{ 
            scale: [1, 1.03, 1], 
            opacity: 1, 
            y: [0, -8, 0] 
          }}
          transition={{ 
            scale: { repeat: Infinity, duration: 4, ease: 'easeInOut' },
            y: { repeat: Infinity, duration: 4, ease: 'easeInOut' },
            opacity: { duration: 0.8, ease: 'easeOut' }
          }}
          src="https://res.cloudinary.com/dsucg33fv/image/upload/v1782709347/logo_i8827v.png"
          alt="Game Logo"
          className="w-full max-w-[360px] object-contain drop-shadow-[0_10px_30px_rgba(239,68,68,0.25)]"
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="flex flex-col space-y-5 w-full"
        >
          <button
            onClick={() => setScreen('game')}
            className="group relative flex items-center justify-center space-x-3 w-full py-4 bg-transparent border-2 border-red-600 hover:border-red-500 hover:bg-red-600 transition-all duration-300 rounded-none overflow-hidden hover:shadow-[0_0_20px_rgba(239,68,68,0.6)] cursor-pointer"
          >
            <div className="absolute inset-0 w-full h-full bg-white/10 -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out" />
            <Play size={20} className="relative z-10 text-white group-hover:scale-110 transition-transform" />
            <span className="relative z-10 font-black text-xl tracking-widest uppercase text-white">Start Game</span>
          </button>

          <button
            onClick={() => setScreen('options')}
            className="group relative flex items-center justify-center space-x-3 w-full py-4 bg-transparent border-2 border-red-600 hover:border-red-500 hover:bg-red-600/20 transition-all duration-300 rounded-none overflow-hidden hover:shadow-[0_0_15px_rgba(239,68,68,0.4)] cursor-pointer"
          >
            <Settings size={20} className="relative z-10 text-white group-hover:rotate-90 transition-transform duration-500" />
            <span className="relative z-10 font-black text-xl tracking-widest uppercase text-white">Options</span>
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
