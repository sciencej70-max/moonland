
import React from 'react';

interface HudProps {
  fuel: number;
  altitude: number;
  velocityX: number;
  velocityY: number;
  angle: number;
}

const HudItem: React.FC<{ label: string; value: string | number; className?: string }> = ({ label, value, className }) => (
  <div className={`flex justify-between text-sm ${className}`}>
    <span className="text-cyan-300">{label}:</span>
    <span className="font-mono text-white">{typeof value === 'number' ? value.toFixed(2) : value}</span>
  </div>
);

const Hud: React.FC<HudProps> = ({ fuel, altitude, velocityX, velocityY, angle }) => {
  const fuelPercentage = (fuel / 200) * 100; // Assuming INITIAL_FUEL is 200

  return (
    <div className="absolute top-2 left-2 p-3 bg-black bg-opacity-50 rounded-lg shadow-lg w-48 text-xs md:text-sm">
      <HudItem label="Fuel" value={`${fuel.toFixed(1)}`} />
      <div className="w-full bg-gray-600 rounded-full h-2.5 my-1">
        <div 
          className={`h-2.5 rounded-full ${fuelPercentage > 50 ? 'bg-green-500' : fuelPercentage > 20 ? 'bg-yellow-500' : 'bg-red-500'}`} 
          style={{ width: `${fuelPercentage}%` }}
        ></div>
      </div>
      <HudItem label="Altitude" value={altitude < 0 ? "0.00" : altitude.toFixed(2)} className={altitude < 50 && altitude > 0 ? 'text-yellow-400 animate-pulse' : altitude <=0 ? 'text-red-500' : ''} />
      <HudItem label="Horiz. Vel" value={velocityX.toFixed(2)} className={Math.abs(velocityX) > 0.8 ? 'text-red-400' : ''} />
      <HudItem label="Vert. Vel" value={velocityY.toFixed(2)} className={Math.abs(velocityY) > 1.2 ? 'text-red-400' : ''} />
      <HudItem label="Angle" value={`${angle.toFixed(1)}°`} className={Math.abs(angle) > 8 && Math.abs(angle-360) > 8 ? 'text-red-400' : ''}/>
    </div>
  );
};

export default Hud;
    