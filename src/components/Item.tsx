import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CoinData } from '../types';

interface CoinProps {
  coin: CoinData;
  speed: number;
  isPaused: boolean;
}

export function Item({ coin, speed, isPaused }: CoinProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const xPos = coin.lane * 2.5;

  useFrame((_, delta) => {
    if (isPaused || !meshRef.current) return;
    meshRef.current.position.z += speed * delta;
    meshRef.current.rotation.x += delta * 2;
    meshRef.current.rotation.y += delta * 3;
  });

  return (
    <mesh ref={meshRef} position={[xPos, coin.y, coin.z]} castShadow>
      <cylinderGeometry args={[0.4, 0.4, 0.1, 16]} />
      <meshStandardMaterial color="#fbbf24" metalness={0.6} roughness={0.2} emissive="#b45309" emissiveIntensity={0.2} />
    </mesh>
  );
}
