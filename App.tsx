
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { LanderState, GameStatus, TerrainPoint, LandingPad } from './types';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  GRAVITY,
  THRUST_POWER,
  ROTATION_SPEED,
  FUEL_CONSUMPTION_RATE,
  MAX_LANDING_SPEED_V,
  MAX_LANDING_SPEED_H,
  MAX_LANDING_ANGLE,
  INITIAL_LANDER_STATE,
  LANDER_WIDTH,
  LANDER_HEIGHT,
  LANDING_PAD_WIDTH,
  LANDING_PAD_HEIGHT
} from './constants';
import Lander from './components/Lander';
import Terrain from './components/Terrain';
import Hud from './components/Hud';
import GameMessage from './components/GameMessage';

const generateTerrain = (): { terrainPoints: TerrainPoint[]; landingPad: LandingPad } => {
  const points: TerrainPoint[] = [];
  const segments = 20;
  const segmentWidth = GAME_WIDTH / segments;
  let currentY = GAME_HEIGHT - 100 - Math.random() * 100;

  points.push({ x: 0, y: currentY });

  const minPadIdx = 2; 
  const maxPadIdx = segments - 3; // Ensure pad and segment after it are within bounds
  const padSegmentIndex = Math.floor(minPadIdx + Math.random() * (maxPadIdx - minPadIdx + 1));

  let generatedPadX = -1;
  let generatedPadY = -1;

  for (let i = 1; i <= segments; i++) {
    if (i === padSegmentIndex) {
      const padCenterX = i * segmentWidth;
      let pX1 = padCenterX - LANDING_PAD_WIDTH / 2;
      
      // Ensure pad starts after the previous point and fits within game width
      if (points.length > 0) {
        pX1 = Math.max(points[points.length - 1].x + 1, pX1);
      }
      pX1 = Math.min(pX1, GAME_WIDTH - LANDING_PAD_WIDTH);
      const pX2 = pX1 + LANDING_PAD_WIDTH;
      
      generatedPadX = pX1;
      generatedPadY = currentY; // Pad is flat at currentY of its segment start

      points.push({ x: generatedPadX, y: generatedPadY });
      points.push({ x: pX2, y: generatedPadY });
    } else {
      const yChange = (Math.random() - 0.5) * 80; // Adjusted randomness
      currentY = Math.max(GAME_HEIGHT - 280, Math.min(GAME_HEIGHT - 60, currentY + yChange));
      // Ensure X is always increasing from the previous point and is at least i * segmentWidth
      let nextX = i * segmentWidth;
      if (points.length > 0) {
        nextX = Math.max(points[points.length - 1].x + 1, nextX);
      }
      points.push({ x: nextX, y: currentY });
    }
  }
  
  // Ensure the terrain covers the entire game width
  const lastPoint = points[points.length - 1];
  if (lastPoint.x < GAME_WIDTH) {
    points.push({ x: GAME_WIDTH, y: lastPoint.y });
  } else if (lastPoint.x > GAME_WIDTH) {
    lastPoint.x = GAME_WIDTH; // Clamp last point if it overshot
  }

  // Sort points by x and remove duplicates, prioritizing pad points
  const pointMap = new Map<number, TerrainPoint>();
  points.forEach(p => {
    const isPadPoint = (p.x === generatedPadX && p.y === generatedPadY) || 
                       (p.x === generatedPadX + LANDING_PAD_WIDTH && p.y === generatedPadY);
    if (!pointMap.has(p.x) || isPadPoint) {
      pointMap.set(p.x, p);
    }
  });
  
  const uniqueSortedPoints = Array.from(pointMap.values()).sort((a, b) => a.x - b.x);

  // Ensure first point is x=0 and last is x=GAME_WIDTH after unique sort
  if (uniqueSortedPoints.length === 0 || uniqueSortedPoints[0].x !== 0) {
    uniqueSortedPoints.unshift({ x: 0, y: GAME_HEIGHT - 150 });
  } else {
    uniqueSortedPoints[0].x = 0;
  }
  if (uniqueSortedPoints[uniqueSortedPoints.length - 1].x < GAME_WIDTH) {
    uniqueSortedPoints.push({ x: GAME_WIDTH, y: uniqueSortedPoints[uniqueSortedPoints.length - 1].y });
  } else {
     uniqueSortedPoints[uniqueSortedPoints.length - 1].x = GAME_WIDTH;
  }
   // Final cleanup of duplicates that might have been introduced by edge case handling
  const finalPointMap = new Map<number, TerrainPoint>();
  uniqueSortedPoints.forEach(p => {
    finalPointMap.set(p.x, p);
  });
  const finalTerrainPoints = Array.from(finalPointMap.values()).sort((a,b) => a.x - b.x);


  let landingPad: LandingPad;
  const finalPadPoint1 = finalTerrainPoints.find(p => p.x === generatedPadX && p.y === generatedPadY);
  const finalPadPoint2 = finalTerrainPoints.find(p => p.x === generatedPadX + LANDING_PAD_WIDTH && p.y === generatedPadY);

  if (finalPadPoint1 && finalPadPoint2) {
    landingPad = {
      x: finalPadPoint1.x,
      y: finalPadPoint1.y,
      width: LANDING_PAD_WIDTH,
      height: LANDING_PAD_HEIGHT,
    };
  } else {
    console.warn("Could not precisely locate generated landing pad. Creating a failsafe default.");
    const failsafePadX = GAME_WIDTH / 3 + Math.random() * (GAME_WIDTH / 3) - LANDING_PAD_WIDTH / 2;
    const failsafePadY = GAME_HEIGHT - 100 - Math.random() * 50;
    landingPad = {
      x: Math.max(0, Math.min(GAME_WIDTH - LANDING_PAD_WIDTH, failsafePadX)),
      y: failsafePadY,
      width: LANDING_PAD_WIDTH,
      height: LANDING_PAD_HEIGHT,
    };
    // Attempt to insert/correct failsafe pad points into terrain for consistency
    // This is complex; for now, accept potential minor visual mismatch if failsafe is hit
    const existingAtX = finalTerrainPoints.findIndex(p => p.x === landingPad.x);
    if (existingAtX === -1) {
        finalTerrainPoints.push({x: landingPad.x, y: landingPad.y});
    } else {
        finalTerrainPoints[existingAtX].y = landingPad.y; // Smoothen
    }
    const existingAtX2 = finalTerrainPoints.findIndex(p => p.x === landingPad.x + LANDING_PAD_WIDTH);
     if (existingAtX2 === -1) {
        finalTerrainPoints.push({x: landingPad.x + LANDING_PAD_WIDTH, y: landingPad.y});
    } else {
        finalTerrainPoints[existingAtX2].y = landingPad.y; // Smoothen
    }
    finalTerrainPoints.sort((a,b) => a.x - b.x);
  }

  return {
    terrainPoints: finalTerrainPoints,
    landingPad: landingPad,
  };
};


const App: React.FC = (): React.ReactElement => {
  const [landerState, setLanderState] = useState<LanderState>(INITIAL_LANDER_STATE);
  const [terrainData, setTerrainData] = useState<{ terrainPoints: TerrainPoint[]; landingPad: LandingPad }>(generateTerrain());
  const keysPressedRef = useRef<Record<string, boolean>>({});

  const resetGame = useCallback(() => {
    setLanderState(INITIAL_LANDER_STATE);
    setTerrainData(generateTerrain());
    keysPressedRef.current = {}; // Reset keys on game reset
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      keysPressedRef.current = { ...keysPressedRef.current, [event.key]: true };
       if (event.key === 'r' || event.key === 'R') {
        if (landerState.status !== GameStatus.PLAYING && landerState.status !== GameStatus.IDLE) {
          resetGame();
        }
      }
       if (event.key === 'Enter' && landerState.status === GameStatus.IDLE) {
        setLanderState(prev => ({ ...prev, status: GameStatus.PLAYING }));
      }
    };
    const handleKeyUp = (event: KeyboardEvent) => {
      keysPressedRef.current = { ...keysPressedRef.current, [event.key]: false };
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [resetGame, landerState.status]);

  const getTerrainHeightAtX = useCallback((x: number): number => {
    const { terrainPoints } = terrainData;
    if (!terrainPoints || terrainPoints.length === 0) return GAME_HEIGHT;

    for (let i = 0; i < terrainPoints.length - 1; i++) {
      const p1 = terrainPoints[i];
      const p2 = terrainPoints[i + 1];
      if (x >= p1.x && x <= p2.x) {
        if (p1.x === p2.x) return p1.y; 
        const slope = (p2.y - p1.y) / (p2.x - p1.x);
        return p1.y + slope * (x - p1.x);
      }
    }
    // If x is outside the defined terrain range (e.g., before the first point or after the last)
    if (x < terrainPoints[0].x) return terrainPoints[0].y;
    if (x > terrainPoints[terrainPoints.length -1].x) return terrainPoints[terrainPoints.length -1].y;
    
    return GAME_HEIGHT; 
  }, [terrainData]);

  useEffect(() => {
    if (landerState.status !== GameStatus.PLAYING) {
      return;
    }

    const gameLoop = setInterval(() => {
      setLanderState((prev) => {
        let { x, y, vx, vy, angle, fuel, isThrusting, status } = prev;
        const currentKeys = keysPressedRef.current;

        if (currentKeys['ArrowLeft']) angle -= ROTATION_SPEED;
        if (currentKeys['ArrowRight']) angle += ROTATION_SPEED;
        angle = (angle + 360) % 360; 

        isThrusting = (currentKeys['ArrowUp'] || currentKeys[' ']) && fuel > 0;
        if (isThrusting) {
          const angleRad = (angle - 90) * (Math.PI / 180); 
          vx += THRUST_POWER * Math.cos(angleRad);
          vy += THRUST_POWER * Math.sin(angleRad);
          fuel -= FUEL_CONSUMPTION_RATE;
          if (fuel < 0) fuel = 0;
        }

        vy += GRAVITY;
        x += vx;
        y += vy;

        const landerBottomY = y + LANDER_HEIGHT / 2;
        const terrainY = getTerrainHeightAtX(x);
        
        if (landerBottomY >= terrainY) {
          const { landingPad } = terrainData; // landingPad should always be defined
          const onPad = landingPad && // defensive check
                        x + LANDER_WIDTH / 2 > landingPad.x && 
                        x - LANDER_WIDTH / 2 < landingPad.x + landingPad.width &&
                        Math.abs(landerBottomY - landingPad.y) < LANDING_PAD_HEIGHT / 2 + Math.abs(vy); // Generous check for y proximity


          if (onPad &&
              Math.abs(vy) <= MAX_LANDING_SPEED_V &&
              Math.abs(vx) <= MAX_LANDING_SPEED_H &&
              (Math.abs(angle) <= MAX_LANDING_ANGLE || Math.abs(angle - 360) <= MAX_LANDING_ANGLE) ) {
            status = GameStatus.LANDED;
          } else {
            status = GameStatus.CRASHED;
          }
          vx = 0;
          vy = 0;
          y = terrainY - LANDER_HEIGHT / 2; 
        } else if (x - LANDER_WIDTH / 2 < 0 || x + LANDER_WIDTH / 2 > GAME_WIDTH) {
          status = GameStatus.CRASHED;
          vx = 0; vy = 0;
        } else if (y - LANDER_HEIGHT / 2 < 0) {
            status = GameStatus.CRASHED;
            vx = 0; vy = 0;
            y = LANDER_HEIGHT/2;
        }
        
        if (status !== GameStatus.PLAYING) {
            isThrusting = false; 
        }

        return { ...prev, x, y, vx, vy, angle, fuel, isThrusting, status };
      });
    }, 20); 

    return () => clearInterval(gameLoop);
  }, [landerState.status, getTerrainHeightAtX, terrainData]); // terrainData includes landingPad


  const altitude = GAME_HEIGHT - (landerState.y + LANDER_HEIGHT / 2) - (GAME_HEIGHT - getTerrainHeightAtX(landerState.x));

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white p-4">
      <h1 className="text-4xl font-bold mb-6 text-cyan-400 tracking-wider">Lunar Lander</h1>
      <div
        className="relative border-2 border-cyan-600 shadow-2xl shadow-cyan-500/30 overflow-hidden"
        style={{ width: GAME_WIDTH, height: GAME_HEIGHT, background: 'url(https://picsum.photos/seed/spacebg/800/600) center/cover' }}
        role="application"
        aria-label="Lunar Lander Game Canvas"
      >
        <Terrain terrainPoints={terrainData.terrainPoints} landingPad={terrainData.landingPad} gameHeight={GAME_HEIGHT} />
        <Lander {...landerState} />
        <Hud
          fuel={landerState.fuel}
          altitude={Math.max(0, altitude)}
          velocityX={landerState.vx}
          velocityY={landerState.vy}
          angle={landerState.angle}
        />
        <GameMessage status={landerState.status} fuel={landerState.fuel} onRestart={resetGame} onStart={() => setLanderState(prev => ({ ...prev, status: GameStatus.PLAYING}))} />
      </div>
      <div className="mt-6 text-center text-gray-400 text-sm">
        <p><kbd>↑</kbd> or <kbd>Space</kbd> to Thrust | <kbd>←</kbd> <kbd>→</kbd> to Rotate | <kbd>R</kbd> to Restart (after game over)</p>
        <p>Land safely on the <span className="text-green-400">green platform</span>!</p>
         <p className="mt-2">Max Vertical Speed: {MAX_LANDING_SPEED_V.toFixed(1)}, Max Horizontal Speed: {MAX_LANDING_SPEED_H.toFixed(1)}, Max Angle: {MAX_LANDING_ANGLE}°</p>
      </div>
    </div>
  );
};

export default App;
