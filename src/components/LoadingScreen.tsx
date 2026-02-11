'use client';

import { Sparkles } from "lucide-react";

interface LoadingScreenProps {
    progress: number;
    loadingText: string;
    isLoading: boolean;
}

export default function LoadingScreen({ progress, loadingText, isLoading }: LoadingScreenProps) {
    if (!isLoading) return null;

    return (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-pastel-cream text-text-dark font-mono">
            {/* Centered Content */}
            <div className="text-center space-y-8 animate-fade-in">
                <div className="relative inline-block">
                    <h1 className="text-6xl font-bold tracking-tighter text-text-dark mb-2">
                        Titli
                    </h1>
                    <Sparkles className="absolute -top-6 -right-8 text-pastel-pink w-8 h-8 animate-pulse" />
                </div>

                <div className="w-64 h-1.5 bg-text-dark/10 rounded-full overflow-hidden mx-auto">
                    <div
                        className="h-full bg-pastel-pink transition-all duration-300 ease-out"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                <div className="space-y-2">
                    <p className="text-sm font-medium opacity-60 uppercase tracking-widest">
                        {loadingText}
                    </p>
                    <p className="text-xs opacity-40">
                        {Math.round(progress)}%
                    </p>
                </div>
            </div>
        </div>
    );
}
