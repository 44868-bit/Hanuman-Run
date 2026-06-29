import { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { useSafeTexture } from '../lib/safeTexture';
import { Controls } from '../types';

const TEXTURE_URL = 'https://raw.githubusercontent.com/banyapon/banyapon.github.io/refs/heads/main/studio/images/player.png';

interface PlayerProps {
  isPaused: boolean;
  playerPosRef: React.MutableRefObject<THREE.Vector3>;
  playerLaneRef: React.MutableRefObject<number>;
  playerStateRef: React.MutableRefObject<'run' | 'jump' | 'roll'>;
  controls: Controls;
}

export function Player({
  isPaused,
  playerPosRef,
  playerLaneRef,
  playerStateRef,
  controls,
}: PlayerProps) {
  const texture = useSafeTexture(TEXTURE_URL, 'player');
  texture.magFilter = THREE.NearestFilter;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;

  const tilesHoriz = 4;
  const tilesVert = 4;
  texture.repeat.set(1 / tilesHoriz, 1 / tilesVert);

  const groupRef = useRef<THREE.Group>(null);
  const keys = useRef<{ [key: string]: boolean }>({});
  const lastKeys = useRef<{ [key: string]: boolean }>({});
  const swipes = useRef({ up: false, down: false, left: false, right: false });
  const touchStart = useRef<{ x: number, y: number } | null>(null);
  const rollTimer = useRef(0);
  
  const [lane, setLane] = useState(0); // -1, 0, 1
  const [yVelocity, setYVelocity] = useState(0);
  const [pState, setPState] = useState<'run' | 'jump' | 'roll'>('run');

  const currentFrame = useRef(0);
  const clock = useRef(new THREE.Clock());

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
    
    const handleTouchStart = (e: TouchEvent) => {
      touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    
    const handleTouchEnd = (e: TouchEvent) => {
      if (!touchStart.current) return;
      const dx = e.changedTouches[0].clientX - touchStart.current.x;
      const dy = e.changedTouches[0].clientY - touchStart.current.y;
      
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 30) { // swipe threshold
        if (Math.abs(dx) > Math.abs(dy)) {
          if (dx > 0) swipes.current.right = true;
          else swipes.current.left = true;
        } else {
          if (dy > 0) swipes.current.down = true;
          else swipes.current.up = true;
        }
      }
      touchStart.current = null;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, []);

  useFrame((_, delta) => {
    if (isPaused || !groupRef.current) return;

    const checkKeyPressed = (binding: string) => {
      if (!binding) return false;
      const lowerBinding = binding.toLowerCase();
      if (lowerBinding === 'space') {
        return keys.current[' '] || keys.current['spacebar'] || keys.current['space'];
      }
      return keys.current[lowerBinding];
    };

    const keyUp = checkKeyPressed(controls.up) || keys.current['arrowup'] || swipes.current.up;
    const keyDown = checkKeyPressed(controls.down) || keys.current['arrowdown'] || swipes.current.down;
    const keyLeft = checkKeyPressed(controls.left) || keys.current['arrowleft'] || swipes.current.left;
    const keyRight = checkKeyPressed(controls.right) || keys.current['arrowright'] || swipes.current.right;

    // Lane switching logic (trigger once per press)
    if (keyLeft && !lastKeys.current['left']) {
      setLane((prev) => Math.max(-1, prev - 1));
    }
    if (keyRight && !lastKeys.current['right']) {
      setLane((prev) => Math.min(1, prev + 1));
    }

    lastKeys.current['left'] = keyLeft;
    lastKeys.current['right'] = keyRight;
    
    swipes.current = { up: false, down: false, left: false, right: false };

    // Jump & Roll
    let nextState = pState;
    let nextYVel = yVelocity;
    
    if (pState === 'run') {
      if (keyUp) {
        nextState = 'jump';
        nextYVel = 12; // Jump force
      } else if (keyDown) {
        nextState = 'roll';
        rollTimer.current = 0.6; // Roll duration for swipe/tap
      }
    }

    if (pState === 'roll') {
      if (rollTimer.current > 0) {
        rollTimer.current -= delta;
      }
      if (rollTimer.current <= 0 && !keyDown) {
        nextState = 'run';
      }
    }

    // Apply Gravity if jumping
    let nextYPos = groupRef.current.position.y;
    if (nextState === 'jump') {
      nextYPos += nextYVel * delta;
      nextYVel -= 30 * delta; // Gravity
      
      if (nextYPos <= 1.5) {
        nextYPos = 1.5;
        nextState = 'run';
        nextYVel = 0;
      }
    } else {
      nextYPos = 1.5;
    }

    setPState(nextState);
    setYVelocity(nextYVel);

    playerLaneRef.current = lane;
    playerStateRef.current = nextState;

    // Smooth lane transition
    const targetX = lane * 2.5;
    groupRef.current.position.x += (targetX - groupRef.current.position.x) * 15 * delta;
    groupRef.current.position.y = nextYPos;
    
    // Scale for rolling
    if (nextState === 'roll') {
      groupRef.current.scale.set(1, 0.5, 1);
      groupRef.current.position.y = 0.75; // Adjust y so it stays on ground
    } else {
      groupRef.current.scale.set(1, 1, 1);
    }

    playerPosRef.current.copy(groupRef.current.position);

    // Sprite Animation
    let row = 0; // idle/run
    let maxFrames = 4;
    let animSpeed = 0.1;

    if (nextState === 'jump') {
      row = 2; // use attack row as jump
      maxFrames = 4;
      animSpeed = 0.15;
    } else if (nextState === 'roll') {
      row = 3; // use dance row as roll
      maxFrames = 4;
      animSpeed = 0.1;
    } else {
      row = 1; // run
      maxFrames = 4;
      animSpeed = 0.1;
    }

    if (clock.current.getElapsedTime() > animSpeed) {
      currentFrame.current = (currentFrame.current + 1) % maxFrames;
      clock.current.start();
    }

    texture.offset.x = currentFrame.current / tilesHoriz;
    texture.offset.y = (tilesVert - 1 - row) / tilesVert;
  });

  return (
    <group ref={groupRef} position={[0, 1.5, 5]}>
      <Billboard follow={true}>
        <mesh>
          <planeGeometry args={[2.5, 2.5]} />
          <meshStandardMaterial map={texture} transparent alphaTest={0.5} side={THREE.DoubleSide} />
        </mesh>
      </Billboard>
    </group>
  );
}
