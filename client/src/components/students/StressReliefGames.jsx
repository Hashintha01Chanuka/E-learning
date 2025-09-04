import React, { useState, useEffect } from 'react';

const StressReliefGames = () => {
  const [selectedGame, setSelectedGame] = useState(null);
  const [breathCount, setBreathCount] = useState(0);
  const [colorGrid, setColorGrid] = useState(Array(16).fill('#F3F4F6'));
  const [bubbleStates, setBubbleStates] = useState(Array(12).fill(true));
  const [score, setScore] = useState(0);

  const games = [
    {
      id: 'breathing',
      title: 'Calm Breathing',
      description: 'A simple breathing exercise to help you relax',
      color: 'bg-blue-50',
      iconColor: 'text-blue-500'
    },
    {
      id: 'colors',
      title: 'Color Canvas',
      description: 'Create peaceful patterns with soothing colors',
      color: 'bg-purple-50',
      iconColor: 'text-purple-500'
    },
    {
      id: 'bubbles',
      title: 'Bubble Pop',
      description: 'Pop calming bubbles at your own pace',
      color: 'bg-green-50',
      iconColor: 'text-green-500'
    }
  ];

  // Breathing Exercise Component
  const BreathingExercise = () => {
    const [isBreathing, setIsBreathing] = useState(false);
    const [instruction, setInstruction] = useState('Click to Start');

    const startBreathing = () => {
      if (isBreathing) return;
      setIsBreathing(true);
      breathingCycle();
    };

    const breathingCycle = () => {
      setInstruction('Breathe In...');
      setTimeout(() => {
        setInstruction('Hold...');
        setTimeout(() => {
          setInstruction('Breathe Out...');
          setTimeout(() => {
            setBreathCount(prev => prev + 1);
            setInstruction('Click to continue');
            setIsBreathing(false);
          }, 4000);
        }, 4000);
      }, 4000);
    };

    return (
      <div className="text-center p-8">
        <div 
          onClick={startBreathing}
          className={`mx-auto w-40 h-40 rounded-full flex items-center justify-center cursor-pointer
            transition-all duration-[4000ms] ${isBreathing ? 'scale-150 bg-blue-100' : 'bg-blue-50'}`}
        >
          <p className="text-blue-600 font-medium">{instruction}</p>
        </div>
        <p className="mt-4 text-gray-600">Completed breaths: {breathCount}</p>
        <div className="mt-6 p-4 bg-blue-50 rounded-lg text-sm text-blue-600">
          <p>💡 Tip: Find a comfortable position and focus on your breath</p>
        </div>
      </div>
    );
  };

  // Color Canvas Component
  const ColorCanvas = () => {
    const colors = ['#F3F4F6', '#DBEAFE', '#E0E7FF', '#FCE7F3', '#ECFDF5'];
    
    const handleCellClick = (index) => {
      const currentColorIndex = colors.indexOf(colorGrid[index]);
      const nextColorIndex = (currentColorIndex + 1) % colors.length;
      const newGrid = [...colorGrid];
      newGrid[index] = colors[nextColorIndex];
      setColorGrid(newGrid);
      setScore(prev => prev + 1);
    };

    return (
      <div className="p-8">
        <div className="grid grid-cols-4 gap-2 max-w-sm mx-auto">
          {colorGrid.map((color, index) => (
            <div
              key={index}
              onClick={() => handleCellClick(index)}
              style={{ backgroundColor: color }}
              className="w-16 h-16 rounded-lg cursor-pointer transition-all duration-300 hover:scale-105"
            />
          ))}
        </div>
        <div className="mt-6 p-4 bg-purple-50 rounded-lg text-sm text-purple-600">
          <p>💡 Tip: Click cells to create a pattern that feels calming to you</p>
        </div>
      </div>
    );
  };

  // Bubble Pop Component
  const BubblePop = () => {
    const popBubble = (index) => {
      if (!bubbleStates[index]) return;
      
      const newStates = [...bubbleStates];
      newStates[index] = false;
      setBubbleStates(newStates);
      setScore(prev => prev + 1);

      setTimeout(() => {
        newStates[index] = true;
        setBubbleStates(newStates);
      }, 1000);
    };

    return (
      <div className="p-8">
        <div className="grid grid-cols-4 gap-4 max-w-sm mx-auto">
          {bubbleStates.map((isActive, index) => (
            <div
              key={index}
              onClick={() => popBubble(index)}
              className={`w-16 h-16 rounded-full cursor-pointer transition-all duration-300
                ${isActive ? 'bg-green-100 hover:bg-green-200 scale-100' : 'scale-0'}`}
            >
              {isActive && (
                <div className="w-full h-full rounded-full bg-gradient-to-br from-white/60 to-transparent" />
              )}
            </div>
          ))}
        </div>
        <div className="mt-6 p-4 bg-green-50 rounded-lg text-sm text-green-600">
          <p>💡 Tip: Pop bubbles at your own rhythm - there's no rush</p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Game Selection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {games.map(game => (
          <button
            key={game.id}
            onClick={() => setSelectedGame(game.id)}
            className={`${game.color} p-6 rounded-xl text-left transition-all duration-300
              hover:shadow-md hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500`}
          >
            <div className={`${game.iconColor} mb-3`}>
              {game.id === 'breathing' && '🫁'}
              {game.id === 'colors' && '🎨'}
              {game.id === 'bubbles' && '🫧'}
            </div>
            <h3 className="font-medium text-gray-900 mb-1">{game.title}</h3>
            <p className="text-sm text-gray-600">{game.description}</p>
          </button>
        ))}
      </div>

      {/* Game Display Area */}
      {selectedGame && (
        <div className="bg-white rounded-xl shadow-sm border p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              {games.find(g => g.id === selectedGame)?.title}
            </h3>
            <button
              onClick={() => setSelectedGame(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              <span className="sr-only">Close game</span>
              ✕
            </button>
          </div>
          
          {selectedGame === 'breathing' && <BreathingExercise />}
          {selectedGame === 'colors' && <ColorCanvas />}
          {selectedGame === 'bubbles' && <BubblePop />}
        </div>
      )}

      {/* Encouragement Message */}
      {score > 0 && (
        <div className="text-center p-4 bg-green-50 rounded-lg">
          <p className="text-green-600">
            Great job! You've interacted {score} times. Keep going at your own pace.
          </p>
        </div>
      )}
    </div>
  );
};

export default StressReliefGames;
