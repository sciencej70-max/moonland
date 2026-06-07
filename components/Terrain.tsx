
import React from 'react';
import { TerrainPoint, LandingPad } from '../types';
import { GAME_HEIGHT } from '../constants';


interface TerrainProps {
  terrainPoints: TerrainPoint[];
  landingPad: LandingPad;
  gameHeight: number;
}

const Terrain: React.FC<TerrainProps> = ({ terrainPoints, landingPad, gameHeight }) => {
  const pathData = terrainPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  
  // Create a filled path for the terrain body
  const filledPathData = `${pathData} L ${terrainPoints[terrainPoints.length - 1].x} ${gameHeight} L ${terrainPoints[0].x} ${gameHeight} Z`;

  return (
    <svg width="100%" height="100%" className="absolute top-0 left-0">
      {/* Terrain Fill */}
      <path d={filledPathData} className="fill-gray-700 opacity-80" />
      {/* Terrain Surface Line */}
      <path d={pathData} strokeWidth="2" className="stroke-gray-500 fill-none" />
      
      {/* Landing Pad */}
      <rect
        x={landingPad.x}
        y={landingPad.y - landingPad.height / 2 } // Center it vertically on the terrain line
        width={landingPad.width}
        height={landingPad.height}
        className="fill-green-600 stroke-green-400 stroke-1 opacity-90"
      />
       <text
        x={landingPad.x + landingPad.width / 2}
        y={landingPad.y - landingPad.height - 2} // Position above the pad
        textAnchor="middle"
        className="fill-green-300 text-xs font-mono select-none"
      >
        LZ
      </text>
    </svg>
  );
};

export default Terrain;
    