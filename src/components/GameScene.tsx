import { useState, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sky } from '@react-three/drei';
import * as THREE from 'three';
import { Player } from './Player';
import { Ground } from './Ground';
import { Obstacle } from './Obstacle';
import { Item as Coin } from './Item';
import { Controls, ObstacleData, CoinData } from '../types';

interface GameSceneProps {
  isPaused: boolean;
  playerHealth: number;
  setPlayerHealth: React.Dispatch<React.SetStateAction<number>>;
  setScore: React.Dispatch<React.SetStateAction<number>>;
  score: number;
  controls: Controls;
}

const SPAWN_Z = -40;
const DESPAWN_Z = 15;
const BASE_SPEED = 15;

function GameLogic({ isPaused, playerHealth, setPlayerHealth, setScore, controls }: GameSceneProps) {
  const [obstacles, setObstacles] = useState<ObstacleData[]>([]);
  const [coins, setCoins] = useState<CoinData[]>([]);
  
  const playerPosRef = useRef(new THREE.Vector3(0, 1.5, 5));
  const playerLaneRef = useRef<number>(0);
  const playerStateRef = useRef<'run'|'jump'|'roll'>('run');
  const speedRef = useRef(BASE_SPEED);
  
  const spawnTimer = useRef(0);
  
  useFrame((_, delta) => {
    if (isPaused) return;

    speedRef.current += delta * 0.1; // slowly increase speed over time
    const speed = speedRef.current;
    
    // Auto score increase
    setScore(prev => prev + delta * 5);

    // Spawning logic
    spawnTimer.current -= delta;
    if (spawnTimer.current <= 0) {
      spawnTimer.current = Math.max(0.5, 2.0 - speed * 0.02); // spawn faster as speed increases
      
      const r = Math.random();
      const lane = (Math.floor(Math.random() * 3) - 1) as -1 | 0 | 1;
      
      if (r < 0.65) {
        // Spawn Obstacle
        const typeRand = Math.random();
        let type: 'barrier' | 'overhead' | 'enemy' = 'barrier';
        if (typeRand > 0.66) type = 'overhead';
        else if (typeRand > 0.33) type = 'enemy';
        
        setObstacles(prev => [...prev, { id: Math.random().toString(), lane, z: SPAWN_Z, type }]);
      } else {
        // Spawn Coin
        const y = Math.random() > 0.5 ? 0.5 : 2.5; // low or high coin
        setCoins(prev => [...prev, { id: Math.random().toString(), lane, z: SPAWN_Z, y }]);
      }
    }

    // Move obstacles and check collisions
    setObstacles(prev => {
      const nextObstacles: ObstacleData[] = [];
      for (const obs of prev) {
        const newZ = obs.z + speed * delta;
        if (newZ > DESPAWN_Z) continue; // despawn
        
        // Collision check
        // Player is at z=5
        if (obs.z <= 5.5 && newZ >= 4.5 && obs.lane === playerLaneRef.current) {
          let hit = false;
          if (obs.type === 'barrier' && playerStateRef.current !== 'jump') {
            hit = true;
          } else if (obs.type === 'overhead' && playerStateRef.current !== 'roll') {
            hit = true;
          } else if (obs.type === 'enemy' && playerStateRef.current !== 'jump') {
            hit = true;
          }
          
          if (hit) {
            setPlayerHealth(h => Math.max(0, h - 1));
            // Add slight invulnerability or just destroy obstacle
            continue; // Remove obstacle on hit to avoid double damage
          }
        }
        
        nextObstacles.push({ ...obs, z: newZ });
      }
      return nextObstacles;
    });

    // Move coins and check collisions
    setCoins(prev => {
      const nextCoins: CoinData[] = [];
      for (const coin of prev) {
        const newZ = coin.z + speed * delta;
        if (newZ > DESPAWN_Z) continue;
        
        // Collection check
        if (coin.z <= 5.5 && newZ >= 4.5 && coin.lane === playerLaneRef.current) {
          const pY = playerPosRef.current.y;
          // Very simple distance check on Y
          if (Math.abs(pY - coin.y) < 1.5) {
            setScore(s => s + 50); // coin value
            continue; // Collected
          }
        }
        
        nextCoins.push({ ...coin, z: newZ });
      }
      return nextCoins;
    });
  });

  return (
    <>
      <Ground isPaused={isPaused} speed={speedRef.current} />
      
      <Player
        isPaused={isPaused}
        playerPosRef={playerPosRef}
        playerLaneRef={playerLaneRef}
        playerStateRef={playerStateRef}
        controls={controls}
      />
      
      {obstacles.map(obs => (
        <Obstacle key={obs.id} obstacle={obs} speed={speedRef.current} isPaused={isPaused} />
      ))}
      
      {coins.map(coin => (
        <Coin key={coin.id} coin={coin} speed={speedRef.current} isPaused={isPaused} />
      ))}
    </>
  );
}

export function GameScene(props: GameSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 6, 12], fov: 60 }}
      shadows
    >
      <ambientLight intensity={0.6} />
      <directionalLight 
        position={[10, 20, 10]} 
        intensity={1.2} 
        castShadow 
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={0.5}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />

      <Sky sunPosition={[100, 20, 100]} turbidity={0.2} rayleigh={0.5} />
      <fog attach="fog" args={['#a3b8cc', 10, 45]} />

      <GameLogic {...props} />
    </Canvas>
  );
}
