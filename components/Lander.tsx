
import React from 'react';
import { LanderState } from '../types';
import { LANDER_WIDTH, LANDER_HEIGHT } from '../constants';

const Lander: React.FC<LanderState> = ({ x, y, angle, isThrusting }) => {
  const landerStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${x - LANDER_WIDTH / 2}px`,
    top: `${y - LANDER_HEIGHT / 2}px`,
    width: `${LANDER_WIDTH}px`,
    height: `${LANDER_HEIGHT}px`,
    transform: `rotate(${angle}deg)`,
    transformOrigin: 'center center',
    transition: 'left 0.02s linear, top 0.02s linear',
  };

  // Color values from Tailwind palette for consistency
  const slate300 = "rgb(203, 213, 225)"; // slate-300
  const slate400 = "rgb(148, 163, 184)"; // slate-400
  const slate500 = "rgb(100, 116, 139)"; // slate-500
  const orange500 = "#F97316"; // orange-500
  const yellow400 = "#FACC15"; // yellow-400

  return (
    <div style={landerStyle} data-testid="lander" role="img" aria-label="Lunar Lander Spacecraft">
      {/* Lander Body */}
      <svg viewBox="-15 -20 30 40" width="100%" height="100%" aria-hidden="true">
        <polygon points="0,-18 12,12 -12,12" fill={slate300} stroke={slate500} strokeWidth="1" />
        <rect x="-8" y="10" width="16" height="4" fill={slate400} />
        <line x1="-10" y1="12" x2="-15" y2="18" stroke={slate400} strokeWidth="1" />
        <line x1="10" y1="12" x2="15" y2="18" stroke={slate400} strokeWidth="1" />
        <circle cx="-15" cy="18" r="2" fill={slate500} />
        <circle cx="15" cy="18" r="2" fill={slate500} />
      </svg>

      {/* Flame */}
      {isThrusting && (
        <div
          className="absolute w-full h-full"
          style={{ top: `${LANDER_HEIGHT * 0.3}px` }} 
          aria-hidden="true"
        >
           <svg viewBox="-10 -5 20 25" width="60%" height="60%" style={{ margin: '0 auto', position:'relative', top:'55%' }}>
            <polygon points="0,20 6,10 -6,10" fill={orange500} opacity="0.9" className="animate-pulse" />
            <polygon points="0,18 4,10 -4,10" fill={yellow400} opacity="0.9" className="animate-pulse" />
          </svg>
        </div>
      )}
    </div>
  );
};

export default Lander;
