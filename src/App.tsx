import { useEffect } from 'react';
import { useGameLogic } from './game/useGameLogic';
import { Dice } from './components/Dice';
import { Shape } from './components/Shape';

function App() {
  const {
    phase,
    setPhase,
    timeLeft,
    score,
    currentDie,
    referenceDie,
    currentShapes,
    feedback,
    handleInput,
    gamepad
  } = useGameLogic();

  // Global Key Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault(); // Prevent scrolling
        handleInput();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleInput]);

  // Format Timer
  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Render Helpers
  const renderMenu = () => (
    <div className="flex flex-col items-center justify-center h-full space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Skytest Capacity</h1>
      <button
        onClick={() => setPhase('DICE_INSTRUCTIONS')}
        className="px-6 py-3 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition"
      >
        Start Dice Task
      </button>
      <button
        onClick={() => setPhase('SHAPE_INSTRUCTIONS')}
        className="px-6 py-3 bg-purple-600 text-white rounded-lg shadow hover:bg-purple-700 transition"
      >
        Start Shape Task
      </button>

      <div className="mt-8 p-4 bg-white rounded shadow-sm text-sm">
        <p className="font-bold mb-2">Joystick Status:</p>
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${gamepad.connected ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <span>{gamepad.connected ? (gamepad.id || 'Connected') : 'Disconnected'}</span>
        </div>
        {gamepad.connected && (
          <p className="mt-1 text-xs text-gray-500">
            Press Button 0 (Fire) to test. <br />
            Current Buttons: {gamepad.buttons.map((b, i) => b.pressed ? i : null).filter(x => x !== null).join(', ') || 'None'}
          </p>
        )}
      </div>
    </div>
  );

  const renderDiceInstructions = () => (
    <div className="flex flex-col items-center justify-center h-full space-y-6 text-center px-4">
      <h2 className="text-xl font-bold">Dice Task</h2>
      <p>Reference Die:</p>
      <Dice value={referenceDie} size={80} />
      <p className="text-sm text-gray-600">
        Press <b>SPACE</b> when you see this die.
      </p>
      <button
        onClick={() => setPhase('DICE_TASK')}
        className="px-6 py-2 bg-green-600 text-white rounded shadow hover:bg-green-700"
      >
        Begin (6 min)
      </button>
    </div>
  );

  const renderShapeInstructions = () => (
    <div className="flex flex-col items-center justify-center h-full space-y-6 text-center px-4">
      <h2 className="text-xl font-bold">Shape Task</h2>
      <div className="flex space-x-4">
        <div className="w-16 h-16 border-2 border-gray-300 rounded flex items-center justify-center">A</div>
        <div className="w-16 h-16 border-2 border-gray-300 rounded flex items-center justify-center">A</div>
      </div>
      <p className="text-sm text-gray-600">
        Press <b>SPACE</b> when the two shapes are <b>IDENTICAL</b>.
      </p>
      <button
        onClick={() => setPhase('SHAPE_TASK')}
        className="px-6 py-2 bg-green-600 text-white rounded shadow hover:bg-green-700"
      >
        Begin (6 min)
      </button>
    </div>
  );

  const renderFinished = () => (
    <div className="flex flex-col items-center justify-center h-full space-y-4">
      <h2 className="text-2xl font-bold">Task Finished</h2>
      <div className="bg-white p-6 rounded-lg shadow w-64">
        <div className="flex justify-between border-b py-2">
          <span>Hits:</span>
          <span className="font-bold text-green-600">{score.hits}</span>
        </div>
        <div className="flex justify-between border-b py-2">
          <span>Misses:</span>
          <span className="font-bold text-orange-500">{score.misses}</span>
        </div>
        <div className="flex justify-between py-2">
          <span>False Alarms:</span>
          <span className="font-bold text-red-600">{score.falseAlarms}</span>
        </div>
      </div>
      <button
        onClick={() => setPhase('MENU')}
        className="mt-4 px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
      >
        Back to Menu
      </button>
    </div>
  );

  const renderGameArea = () => (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex justify-between items-center p-4 bg-white shadow-sm">
        <div className="font-mono text-xl font-bold">{formatTime(timeLeft)}</div>
        <div className="flex items-center space-x-4 text-xs">
          <div className="flex items-center space-x-1">
            <span className="text-green-600 font-bold">{score.hits}</span>
            <span className="text-gray-400">✓</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="text-red-600 font-bold">{score.falseAlarms}</span>
            <span className="text-gray-400">✗</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="text-orange-500 font-bold">{score.misses}</span>
            <span className="text-gray-400">○</span>
          </div>
        </div>
      </div>


      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center relative bg-gray-100 overflow-hidden">
        {/* Feedback Overlay */}
        {feedback && (
          <div className={`absolute inset-0 flex items-center justify-center z-10 pointer-events-none animate-ping-short opacity-50 ${feedback === 'HIT' ? 'bg-green-400' : 'bg-red-400'
            }`}>
          </div>
        )}

        {phase === 'DICE_TASK' && currentDie && (
          <Dice value={currentDie} size={150} />
        )}

        {phase === 'SHAPE_TASK' && currentShapes && (
          <div className="flex flex-col space-y-8">
            <Shape config={currentShapes.left} size={120} />
            <Shape config={currentShapes.right} size={120} />
          </div>
        )}
      </div>

      {/* Footer Controls (for touch/mouse backup) */}
      <div className="p-4 bg-white border-t flex justify-center">
        <button
          onMouseDown={(e) => { e.preventDefault(); handleInput(); }}
          className="w-full max-w-xs py-4 bg-gray-800 text-white rounded-xl font-bold active:bg-gray-700 touch-manipulation"
        >
          FIRE (Space)
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-screen w-screen overflow-hidden bg-gray-50 text-gray-900">
      {phase === 'MENU' && renderMenu()}
      {phase === 'DICE_INSTRUCTIONS' && renderDiceInstructions()}
      {phase === 'SHAPE_INSTRUCTIONS' && renderShapeInstructions()}
      {(phase === 'DICE_TASK' || phase === 'SHAPE_TASK') && renderGameArea()}
      {phase === 'FINISHED' && renderFinished()}
    </div>
  );
}

export default App;
