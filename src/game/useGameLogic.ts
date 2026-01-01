import { useState, useEffect, useCallback, useRef } from 'react';
import { TOTAL_SEGMENTS, type ShapeConfig } from '../components/Shape';
import { useGamepad } from '../hooks/useGamepad';

export type GamePhase = 'MENU' | 'DICE_INSTRUCTIONS' | 'DICE_TASK' | 'SHAPE_INSTRUCTIONS' | 'SHAPE_TASK' | 'FINISHED';

interface GameStats {
    hits: number;
    misses: number;
    falseAlarms: number;
}

const TASK_DURATION_MS = 6 * 60 * 1000; // 6 minutes
const ITEM_DURATION_MS = 2000;
// Let's start with 2 seconds for now, maybe adjustable.

export const useGameLogic = () => {
    const [phase, setPhase] = useState<GamePhase>('MENU');
    const [timeLeft, setTimeLeft] = useState(0);
    const [score, setScore] = useState<GameStats>({ hits: 0, misses: 0, falseAlarms: 0 });

    // Gamepad
    const { gamepad, isButtonDown } = useGamepad();
    const wasButtonDownRef = useRef(false);

    // Dice State
    const [referenceDie] = useState<number>(5);

    const [currentDie, setCurrentDie] = useState<number | null>(null);

    // Shape State
    const [currentShapes, setCurrentShapes] = useState<{ left: ShapeConfig, right: ShapeConfig } | null>(null);

    // Feedback
    const [feedback, setFeedback] = useState<'HIT' | 'MISS' | 'FALSE' | null>(null);

    const timerRef = useRef<number | null>(null);
    const gameLoopRef = useRef<number | null>(null);
    const lastInputHandledRef = useRef<boolean>(false);

    // --- Helpers ---
    const generateRandomDie = () => Math.floor(Math.random() * 6) + 1;

    const generateRandomShape = (): ShapeConfig => {
        const config = new Array(TOTAL_SEGMENTS).fill(false);
        // Randomly activate 4-8 segments for a reasonable shape
        const numSegments = Math.floor(Math.random() * 5) + 4;
        for (let i = 0; i < numSegments; i++) {
            const idx = Math.floor(Math.random() * TOTAL_SEGMENTS);
            config[idx] = true;
        }
        return config;
    };

    const generateShapePair = () => {
        const base = generateRandomShape();
        const isSame = Math.random() > 0.5;

        if (isSame) {
            return { left: [...base], right: [...base] };
        } else {
            // Flip 1 segment to make it different
            const right = [...base];
            const flipIdx = Math.floor(Math.random() * TOTAL_SEGMENTS);
            right[flipIdx] = !right[flipIdx];
            return { left: base, right };
        }
    };

    // --- Input Handling ---
    const handleInput = useCallback(() => {
        if (lastInputHandledRef.current) return; // Already handled for this item
        lastInputHandledRef.current = true;


        let isTarget = false;

        if (phase === 'DICE_TASK') {
            isTarget = currentDie === referenceDie;
        } else if (phase === 'SHAPE_TASK') {
            if (currentShapes) {
                // Check if arrays are identical
                isTarget = currentShapes.left.every((val, i) => val === currentShapes.right[i]);
            }
        }

        if (isTarget) {
            // Hit
            setScore(s => ({ ...s, hits: s.hits + 1 }));
            setFeedback('HIT');
            setTimeout(() => setFeedback(null), 300);
        } else {
            // False Alarm
            setScore(s => ({ ...s, falseAlarms: s.falseAlarms + 1 }));
            setFeedback('FALSE');
            setTimeout(() => setFeedback(null), 300);
        }
    }, [phase, currentDie, referenceDie, currentShapes]);

    // --- Gamepad Polling ---
    const handleInputRef = useRef(handleInput);
    useEffect(() => {
        handleInputRef.current = handleInput;
    }, [handleInput]);

    useEffect(() => {
        if (phase !== 'DICE_TASK' && phase !== 'SHAPE_TASK') return;

        let animationFrameId: number;

        const checkGamepad = () => {
            // Button 0 is usually the trigger/fire button
            const isDown = isButtonDown(0);

            if (isDown && !wasButtonDownRef.current) {
                // Rising edge - button just pressed
                console.log('Gamepad button pressed!');
                handleInputRef.current();
            }
            wasButtonDownRef.current = isDown;
            animationFrameId = requestAnimationFrame(checkGamepad);
        };

        animationFrameId = requestAnimationFrame(checkGamepad);
        return () => {
            if (animationFrameId) cancelAnimationFrame(animationFrameId);
        };
    }, [isButtonDown, phase]);

    // --- Game Loop ---
    const isTargetRef = useRef(false);

    const nextItem = useCallback(() => {
        // Check for miss on previous item
        if (isTargetRef.current && !lastInputHandledRef.current) {
            setScore(s => ({ ...s, misses: s.misses + 1 }));
            setFeedback('MISS'); // Optional: show miss feedback briefly?
        }

        lastInputHandledRef.current = false;
        setFeedback(null);
        isTargetRef.current = false;

        if (phase === 'DICE_TASK') {
            let nextVal = generateRandomDie();
            if (Math.random() < 0.3) {
                nextVal = referenceDie;
            }
            setCurrentDie(nextVal);
            if (nextVal === referenceDie) isTargetRef.current = true;

        } else if (phase === 'SHAPE_TASK') {
            const pair = generateShapePair();
            setCurrentShapes(pair);
            // Check if identical
            const isSame = pair.left.every((val, i) => val === pair.right[i]);
            if (isSame) isTargetRef.current = true;
        }
    }, [phase, referenceDie]);

    const startGameLoop = useCallback(() => {
        if (gameLoopRef.current) clearInterval(gameLoopRef.current);
        nextItem();
        gameLoopRef.current = window.setInterval(nextItem, ITEM_DURATION_MS);
    }, [nextItem]);

    const stopGameLoop = useCallback(() => {
        if (gameLoopRef.current) clearInterval(gameLoopRef.current);
        gameLoopRef.current = null;
    }, []);

    // --- Timer ---
    useEffect(() => {
        if (phase === 'DICE_TASK' || phase === 'SHAPE_TASK') {
            setTimeLeft(TASK_DURATION_MS);
            const interval = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1000) {
                        // Task Finished
                        if (phase === 'DICE_TASK') {
                            setPhase('SHAPE_INSTRUCTIONS');
                        } else {
                            setPhase('FINISHED');
                        }
                        stopGameLoop();
                        return 0;
                    }
                    return prev - 1000;
                });
            }, 1000);
            timerRef.current = interval;
            startGameLoop();

            return () => {
                clearInterval(interval);
                stopGameLoop();
            };
        }
    }, [phase, startGameLoop, stopGameLoop]);

    // Check for Misses (when item changes and it was a target but no input)
    // This is tricky with setInterval. We need to check right before changing.
    // We can do this in nextItem?
    // Ideally nextItem checks the *previous* item state.

    // We need refs for current state to check inside the interval callback without stale closures
    const stateRef = useRef({ currentDie, currentShapes, phase, referenceDie });
    useEffect(() => {
        stateRef.current = { currentDie, currentShapes, phase, referenceDie };
    }, [currentDie, currentShapes, phase, referenceDie]);

    // Actually, let's just keep it simple for now. 
    // If we want to count misses, we need to know if the *previous* item was a target and !lastInputHandledRef.current.
    // I'll add a check in `nextItem` before generating new one.

    return {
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
    };
};
