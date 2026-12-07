'use client';

import { createContext, useEffect, useState, ReactNode } from 'react';

type SceneDefinition = {
    index: number;
    title: string;
};

export const DEFENSE_SCENES: SceneDefinition[] = [
    { index: 0, title: 'Overview' },
    { index: 1, title: 'IMEC Backbone' },
    { index: 2, title: 'Threat Vectors' },
    { index: 3, title: 'Rival Corridors' },
    { index: 4, title: 'Digital Layer' },
];

interface DefenseContextType {
    isDefenseMode: boolean;
    currentScene: number;
    sceneData: SceneDefinition;
    nextScene: () => void;
    prevScene: () => void;
}

const DefenseContext = createContext<DefenseContextType | undefined>(undefined);

export function DefenseProvider({ children }: { children: ReactNode }) {
    const [isDefenseMode, setIsDefenseMode] = useState(false);
    const [currentScene, setCurrentScene] = useState(0);

    // Toggle Defense Mode with Cmd+D (or Ctrl+D)
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'd') {
                e.preventDefault();
                setIsDefenseMode((prev) => !prev);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Handle Spacebar / Arrow keys in Defense Mode
    useEffect(() => {
        if (!isDefenseMode) return;

        const handleNavigation = (e: KeyboardEvent) => {
            // Prevent scrolling on Space if we are intercepting it
            if (e.key === ' ' || e.key === 'ArrowRight') {
                e.preventDefault();
                setCurrentScene((prev) => Math.min(prev + 1, DEFENSE_SCENES.length - 1));
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                setCurrentScene((prev) => Math.max(prev - 1, 0));
            }
        };

        window.addEventListener('keydown', handleNavigation);
        return () => window.removeEventListener('keydown', handleNavigation);
    }, [isDefenseMode]);

    // Reset scene when defense mode exits
    useEffect(() => {
        if (!isDefenseMode) {
            setTimeout(() => setCurrentScene(0), 0);
        }
    }, [isDefenseMode]);

    const contextValue = {
        isDefenseMode,
        currentScene,
        sceneData: DEFENSE_SCENES[currentScene],
        nextScene: () => setCurrentScene((prev) => Math.min(prev + 1, DEFENSE_SCENES.length - 1)),
        prevScene: () => setCurrentScene((prev) => Math.max(prev - 1, 0)),
    };

    return (
        <DefenseContext.Provider value={contextValue}>
            {children}
            {/* Defense Mode HUD */}
            {isDefenseMode && (
                <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-4 bg-white/90 backdrop-blur-md border border-emerald-500/30 px-4 py-2 rounded-full pointer-events-none shadow-2xl shadow-emerald-500/10">
                    <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400 tracking-widest uppercase">
                        Defense Mode Active
                    </span>
                    <div className="h-4 w-px bg-white/10" />
                    <span className="text-[11px] font-mono text-gray-700">
                        Scene {currentScene + 1}/5: {DEFENSE_SCENES[currentScene].title}
                    </span>
                    <div className="h-4 w-px bg-white/10" />
                    <span className="text-[10px] font-mono text-gray-500">
                        [SPACE] or [→] to advance
                    </span>
                </div>
            )}
        </DefenseContext.Provider>
    );
}
