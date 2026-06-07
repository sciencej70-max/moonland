
import React from 'react';
import { GameStatus } from '../types';

interface GameMessageProps {
  status: GameStatus;
  fuel: number;
  onRestart: () => void;
  onStart: () => void;
}

const GameMessage: React.FC<GameMessageProps> = ({ status, fuel, onRestart, onStart }) => {
  if (status === GameStatus.PLAYING) return null;

  let message = '';
  let subMessage = 'Press R to Restart';
  let titleColor = 'text-white';

  if (status === GameStatus.IDLE) {
    message = 'Lunar Lander';
    subMessage = 'Press Enter to Start';
    titleColor = 'text-cyan-400';
  } else if (status === GameStatus.LANDED) {
    message = 'Landed Safely!';
    titleColor = 'text-green-400';
  } else if (status === GameStatus.CRASHED) {
    message = 'CRASHED!';
    titleColor = 'text-red-500';
     if (fuel <= 0) {
        subMessage = 'Out of fuel! ' + subMessage;
    }
  } else if (status === GameStatus.OUT_OF_FUEL_CRASH) {
    message = 'CRASHED!';
    subMessage = 'Out of fuel! Press R to Restart';
    titleColor = 'text-red-500';
  }


  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-80 z-10 p-8 text-center">
      <h2 className={`text-5xl font-bold mb-4 ${titleColor}`}>{message}</h2>
      <p className="text-xl text-gray-300 mb-8">{subMessage}</p>
      {(status === GameStatus.IDLE) ? (
         <button
            onClick={onStart}
            className="px-8 py-3 bg-cyan-500 hover:bg-cyan-600 text-white font-semibold rounded-lg shadow-md transition duration-150 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-opacity-75"
          >
           Start Game
          </button>
      ) : (
        <button
          onClick={onRestart}
          className="px-8 py-3 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg shadow-md transition duration-150 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-opacity-75"
        >
          Restart
        </button>
      )}
    </div>
  );
};

export default GameMessage;
    