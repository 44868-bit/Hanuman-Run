import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ObstacleData } from '../types';

interface ObstacleProps {
  obstacle: ObstacleData;
  speed: number;
  isPaused: boolean;
}

export function Obstacle({ obstacle, speed, isPaused }: ObstacleProps) {
  const meshRef = useRef<THREE.Group>(null);
  const enemyMeshRef = useRef<THREE.Mesh>(null);
  const time = useRef(Math.random() * 100);
  
  // Lane x positions: -2.5 for left, 0 for center, 2.5 for right
  const xPos = obstacle.lane * 2.5;

  useFrame((_, delta) => {
    if (isPaused || !meshRef.current) return;
    meshRef.current.position.z += speed * delta;

    if (obstacle.type === 'enemy' && enemyMeshRef.current) {
      time.current += delta;
      // Bouncing animation
      enemyMeshRef.current.position.y = 0.8 + Math.abs(Math.sin(time.current * 8)) * 0.5;
      enemyMeshRef.current.rotation.y += delta;
    }
  });

  return (
    <group ref={meshRef} position={[xPos, 0, obstacle.z]}>
      {obstacle.type === 'barrier' && (
        // Jump over barrier (low, wide)
        <mesh position={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[2, 1, 1]} />
          <meshStandardMaterial color="#eab308" />
        </mesh>
      )}
      {obstacle.type === 'overhead' && (
        // Roll under barrier (high, wide)
        <mesh position={[0, 2, 0]} castShadow>
          <boxGeometry args={[2, 1, 1]} />
          <meshStandardMaterial color="#ef4444" />
          {/* Supports for overhead */}
          <mesh position={[-0.9, -1, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 2]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <mesh position={[0.9, -1, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 2]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
        </mesh>
      )}
      {obstacle.type === 'enemy' && (
        <mesh ref={enemyMeshRef} position={[0, 0.8, 0]} castShadow>
          <boxGeometry args={[1.2, 1.2, 1.2]} />
          <meshStandardMaterial color="#8b5cf6" roughness={0.3} emissive="#4c1d95" emissiveIntensity={0.5} />
          {/* Eyes */}
          <mesh position={[-0.3, 0.2, 0.6]}>
            <boxGeometry args={[0.2, 0.2, 0.1]} />
            <meshBasicMaterial color="white" />
          </mesh>
          <mesh position={[0.3, 0.2, 0.6]}>
            <boxGeometry args={[0.2, 0.2, 0.1]} />
            <meshBasicMaterial color="white" />
          </mesh>
        </mesh>
      )}
    </group>
  );
}
