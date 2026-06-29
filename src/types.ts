import * as THREE from 'three';

export type ScreenState = 'menu' | 'options' | 'game' | 'gameover';

export interface Controls {
  up: string;
  down: string;
  left: string;
  right: string;
  action: string;
}

export interface ObstacleData {
  id: string;
  lane: -1 | 0 | 1;
  z: number;
  type: 'barrier' | 'overhead' | 'enemy'; // barrier = jump over, overhead = roll under, enemy = jump over or dodge
}

export interface CoinData {
  id: string;
  lane: -1 | 0 | 1;
  z: number;
  y: number; 
}
