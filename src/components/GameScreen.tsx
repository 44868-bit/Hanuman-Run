import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Play, RotateCcw, Heart, Trophy, AlertTriangle } from 'lucide-react';
import { ScreenState, Controls } from '../types';
import { GameScene } from './GameScene';

interface GameScreenProps {
  key?: React.Key;
  setScreen: (screen: ScreenState) => void;
  controls: Controls;
}

export function GameScreen({ setScreen, controls }: GameScreenProps) {
  const [isPaused, setIsPaused] = useState(false);
  const [playerHealth, setPlayerHealth] = useState(3);
  const [score, setScore] = useState(0);
  const [gameKey, setGameKey] = useState(0); 

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (playerHealth <= 0) return; 
      if (e.key === 'Escape') {
        setIsPaused((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playerHealth]);

  const handleRestart = () => {
    setPlayerHealth(3);
    setScore(0);
    setIsPaused(false);
    setGameKey((prev) => prev + 1); 
  };

  const isGameOver = playerHealth <= 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="absolute inset-0 bg-black overflow-hidden select-none"
    >
      <GameScene
        key={gameKey}
        isPaused={isPaused || isGameOver}
        playerHealth={playerHealth}
        setPlayerHealth={setPlayerHealth}
        setScore={setScore}
        score={score}
        controls={controls}
      />
      
      {/* HUD Header Bar */}
      <div className="absolute top-4 left-4 right-4 z-10 flex justify-between items-start pointer-events-none">
        
        {/* Left HUD: Life & Pause Button */}
        <div className="flex flex-col space-y-2 pointer-events-auto">
          <button
            onClick={() => {
              if (!isGameOver) setIsPaused(true);
            }}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-950/80 text-white hover:bg-slate-900 backdrop-blur-md transition-all border border-slate-800 shadow-xl"
          >
            <span className={`w-2.5 h-2.5 rounded-full ${isGameOver ? 'bg-red-500' : 'bg-emerald-500 animate-pulse'}`} />
            <span className="text-sm font-bold tracking-wider uppercase">Menu (ESC)</span>
          </button>

          {/* Hearts Display HUD */}
          <div className="flex items-center space-x-2 bg-slate-950/80 px-4 py-2.5 rounded-xl backdrop-blur-md border border-slate-800 shadow-xl">
            <span className="text-xs text-slate-400 font-bold tracking-wider uppercase mr-2">Life:</span>
            <div className="flex space-x-1.5">
              {Array.from({ length: 3 }).map((_, idx) => (
                <motion.div
                  key={idx}
                  animate={idx < playerHealth ? { scale: [1, 1.2, 1] } : { scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <Heart
                    size={18}
                    className={`transition-colors ${
                      idx < playerHealth
                        ? 'fill-rose-500 text-rose-500 drop-shadow-[0_0_6px_rgba(244,63,94,0.6)]'
                        : 'text-slate-700 fill-slate-950'
                    }`}
                  />
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Right HUD: Current Score */}
        <div className="flex flex-col space-y-2 items-end pointer-events-auto">
          <div className="flex items-center space-x-2 bg-slate-950/80 px-5 py-2.5 rounded-xl backdrop-blur-md border border-slate-800 shadow-xl">
            <Trophy size={18} className="text-amber-400 fill-amber-400/20" />
            <span className="text-xs text-slate-400 font-bold tracking-wider uppercase">Score:</span>
            <span className="text-lg font-black font-mono text-amber-400 leading-none">
              {String(Math.floor(score)).padStart(5, '0')}
            </span>
          </div>
        </div>
      </div>

      {/* Control Instruction Overlay */}
      {!isPaused && !isGameOver && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute bottom-4 left-4 z-10 text-white/80 text-sm bg-slate-950/80 px-5 py-3.5 rounded-xl backdrop-blur-md border border-slate-800 shadow-xl space-y-1.5"
        >
          <div className="text-xs text-indigo-400 font-bold uppercase tracking-wider mb-1">Keybindings</div>
          <div className="flex items-center space-x-2">
            <kbd className="px-2 py-0.5 bg-slate-800 rounded text-xs font-mono border border-slate-700 text-slate-200">{controls.left}</kbd>
            <kbd className="px-2 py-0.5 bg-slate-800 rounded text-xs font-mono border border-slate-700 text-slate-200">{controls.right}</kbd>
            <span className="text-slate-400 text-xs">/ Swipe L/R to Switch Lane</span>
          </div>
          <div className="flex items-center space-x-2 pt-1">
            <kbd className="px-2 py-0.5 bg-slate-800 rounded text-xs font-mono border border-slate-700 text-slate-200">{controls.up}</kbd>
            <span className="text-indigo-300 font-semibold text-xs">Jump / Swipe Up</span>
            <span className="text-slate-700">|</span>
            <kbd className="px-2 py-0.5 bg-slate-800 rounded text-xs font-mono border border-slate-700 text-slate-200">{controls.down}</kbd>
            <span className="text-indigo-300 font-semibold text-xs">Roll / Swipe Down</span>
          </div>
        </motion.div>
      )}

      {/* Pause Menu Overlay */}
      <AnimatePresence>
        {isPaused && !isGameOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 180 }}
              className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
              <div className="text-center space-y-2 mb-8">
                <h2 className="text-3xl font-black tracking-widest text-white uppercase bg-clip-text bg-gradient-to-r from-slate-100 to-slate-300">
                  Game Paused
                </h2>
                <p className="text-slate-400 text-sm">Take a breath, champion.</p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => setIsPaused(false)}
                  className="group relative flex items-center justify-center space-x-3 w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-lg rounded-xl shadow-lg shadow-indigo-600/20 transition-all duration-200 cursor-pointer"
                >
                  <Play size={20} className="group-hover:scale-110 transition-transform" />
                  <span>RESUME GAME</span>
                </button>
                <button
                  onClick={handleRestart}
                  className="group relative flex items-center justify-center space-x-3 w-full py-4 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-lg rounded-xl border border-slate-700/50 hover:border-slate-600 transition-all duration-200 cursor-pointer"
                >
                  <RotateCcw size={20} className="group-hover:rotate-180 transition-transform duration-500" />
                  <span>RESTART MATCH</span>
                </button>
                <button
                  onClick={() => setScreen('menu')}
                  className="group relative flex items-center justify-center space-x-3 w-full py-4 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-lg rounded-xl border border-slate-700/50 hover:border-slate-600 transition-all duration-200 cursor-pointer"
                >
                  <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                  <span>QUIT TO MENU</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game Over Popup Overlay */}
      <AnimatePresence>
        {isGameOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.9, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ type: 'spring', damping: 20, stiffness: 120 }}
              className="w-full max-w-md bg-slate-950 border border-red-950 rounded-2xl p-8 shadow-[0_0_50px_rgba(239,68,68,0.15)] relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-rose-600" />

              <div className="flex flex-col items-center text-center space-y-4 mb-8">
                <div className="p-4 bg-rose-500/10 rounded-full border border-rose-500/20 text-rose-500 animate-pulse">
                  <AlertTriangle size={36} />
                </div>
                
                <div className="space-y-1">
                  <h2 className="text-4xl font-black tracking-wider text-rose-500 uppercase">
                    GAME OVER
                  </h2>
                </div>

                <div className="flex items-center space-x-3 bg-slate-900/80 px-6 py-3 rounded-xl border border-slate-800 w-full justify-center">
                  <Trophy size={20} className="text-amber-400" />
                  <span className="text-sm font-bold text-slate-400 uppercase tracking-wider">Final Score:</span>
                  <span className="text-2xl font-black font-mono text-amber-400">{Math.floor(score)}</span>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleRestart}
                  className="group relative flex items-center justify-center space-x-3 w-full py-4 bg-rose-600 hover:bg-rose-500 text-white font-bold text-lg rounded-xl shadow-lg shadow-rose-600/25 transition-all duration-200 cursor-pointer"
                >
                  <RotateCcw size={20} className="group-hover:rotate-180 transition-transform duration-500" />
                  <span>PLAY AGAIN</span>
                </button>
                <button
                  onClick={() => setScreen('menu')}
                  className="group relative flex items-center justify-center space-x-3 w-full py-4 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white font-bold text-lg rounded-xl border border-slate-800 transition-all duration-200 cursor-pointer"
                >
                  <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                  <span>MAIN MENU</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}


