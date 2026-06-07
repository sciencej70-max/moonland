
export enum GameStatus {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  LANDED = 'LANDED',
  CRASHED = 'CRASHED',
  OUT_OF_FUEL_CRASH = 'OUT_OF_FUEL_CRASH'
}

export interface LanderState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number; // degrees
  fuel: number;
  isThrusting: boolean;
  status: GameStatus;
}

export interface TerrainPoint {
  x: number;
  y: number;
}

export interface LandingPad {
  x: number;
  y: number;
  width: number;
  height: number; // For visual representation, not critical for simple collision
}
    