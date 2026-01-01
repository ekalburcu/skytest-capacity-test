import { useState, useEffect, useRef } from 'react';

interface GamepadState {
    connected: boolean;
    id: string | null;
    buttons: readonly GamepadButton[];
    axes: readonly number[];
}

export const useGamepad = () => {
    const [gamepadState, setGamepadState] = useState<GamepadState>({
        connected: false,
        id: null,
        buttons: [],
        axes: []
    });

    const requestRef = useRef<number | null>(null);

    // Helper to get the first connected gamepad
    const getGamepad = (): Gamepad | null => {
        const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
        for (let i = 0; i < gamepads.length; i++) {
            if (gamepads[i]) return gamepads[i];
        }
        return null;
    };

    useEffect(() => {
        const scanGamepad = () => {
            const gp = getGamepad();
            if (gp) {
                setGamepadState({
                    connected: true,
                    id: gp.id,
                    buttons: gp.buttons,
                    axes: gp.axes
                });
            } else {
                setGamepadState(prev => prev.connected ? { ...prev, connected: false } : prev);
            }
            requestRef.current = requestAnimationFrame(scanGamepad);
        };

        requestRef.current = requestAnimationFrame(scanGamepad);

        const onConnect = () => console.log("Gamepad connected");
        const onDisconnect = () => console.log("Gamepad disconnected");

        window.addEventListener("gamepadconnected", onConnect);
        window.addEventListener("gamepaddisconnected", onDisconnect);

        return () => {
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
            window.removeEventListener("gamepadconnected", onConnect);
            window.removeEventListener("gamepaddisconnected", onDisconnect);
        };
    }, []);

    return {
        gamepad: gamepadState,
        isButtonDown: (index: number) => gamepadState.buttons[index]?.pressed || false
    };
};
