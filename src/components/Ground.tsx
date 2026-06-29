import { useRef } from 'react';
import * as THREE from 'three';
import { useSafeTexture } from '../lib/safeTexture';
import { useFrame } from '@react-three/fiber';

const GROUND_TEXTURE = 'https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/ground_d1kjrx.png';

interface GroundProps {
  isPaused: boolean;
  speed: number;
}

export function Ground({ isPaused, speed }: GroundProps) {
  const texture = useSafeTexture(GROUND_TEXTURE, 'ground');
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(10, 50);
  texture.colorSpace = THREE.SRGBColorSpace; 

  const materialRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((_, delta) => {
    if (isPaused) return;
    if (materialRef.current && materialRef.current.map) {
      materialRef.current.map.offset.y -= speed * delta * 0.1;
    }
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]} receiveShadow>
      <planeGeometry args={[30, 100]} />
      <meshStandardMaterial ref={materialRef} map={texture} roughness={0.8} metalness={0.2} />
    </mesh>
  );
}
