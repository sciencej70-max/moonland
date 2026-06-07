
import { GameStatus, LanderState } from './types';

export const GAME_WIDTH = 800;
export const GAME_HEIGHT = 600;

export const GRAVITY = 0.03; // Adjusted for smoother gameplay
export const THRUST_POWER = 0.1; // Reduced thrust for finer control
export const ROTATION_SPEED = 2.5; // Degrees per frame
export const FUEL_CONSUMPTION_RATE = 0.15;
export const INITIAL_FUEL = 200;

export const LANDER_WIDTH = 20; // For collision and visual
export const LANDER_HEIGHT = 20; // For collision and visual

export const MAX_LANDING_SPEED_V = 1.2;
export const MAX_LANDING_SPEED_H = 0.8;
export const MAX_LANDING_ANGLE = 8; // degrees

export const INITIAL_LANDER_X = GAME_WIDTH / 2;
export const INITIAL_LANDER_Y = 50;
export const INITIAL_LANDER_VX = 0.3; // Slight initial drift
export const INITIAL_LANDER_VY = 0;
export const INITIAL_LANDER_ANGLE = 0;

export const INITIAL_LANDER_STATE: LanderState = {
  x: INITIAL_LANDER_X,
  y: INITIAL_LANDER_Y,
  vx: INITIAL_LANDER_VX,
  vy: INITIAL_LANDER_VY,
  angle: INITIAL_LANDER_ANGLE,
  fuel: INITIAL_FUEL,
  isThrusting: false,
  status: GameStatus.IDLE,
};

export const LANDING_PAD_WIDTH = 100;
export const LANDING_PAD_HEIGHT = 10; // Visual thickness
    