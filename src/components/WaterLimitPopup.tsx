'use client';

import { Droplets } from 'lucide-react';

interface WaterLimitPopupProps {
    onAddMore: () => void;
    onStop: () => void;
}

export default function WaterLimitPopup({ onAddMore, onStop }: WaterLimitPopupProps) {
    return (
        <div className="fixed inset-0 z-[300] flex items-center justify-center">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

            <div
                className="relative z-10 w-[90vw] max-w-[400px] rounded-2xl shadow-2xl p-8 text-center font-mono"
                style={{
                    background: 'linear-gradient(135deg, #FFFDF5 0%, #FFF8E7 50%, #E8F4FD 100%)',
                    border: '1px solid rgba(91, 164, 207, 0.2)',
                    animation: 'aboutModalIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
            >
                <div className="w-16 h-16 rounded-full bg-[#E8F4FD] flex items-center justify-center mx-auto mb-4">
                    <Droplets size={32} className="text-[#64B5F6]" />
                </div>

                <h3 className="text-xl font-bold text-[#4F6F52] mb-2">Uh-oh! 💧</h3>
                <p className="text-sm text-[#4A5D45]/80 mb-6 leading-relaxed">
                    You&apos;ve finished your daily water limit!
                    <br />
                    Do you want to stop or add 100ml more?
                </p>

                <div className="flex gap-3">
                    <button
                        onClick={onStop}
                        className="flex-1 px-4 py-3 rounded-xl border border-text-dark/15 text-text-dark/70 text-sm font-medium hover:bg-black/5 transition-colors"
                    >
                        Stop for today
                    </button>
                    <button
                        onClick={onAddMore}
                        className="flex-1 px-4 py-3 rounded-xl bg-[#64B5F6] text-white text-sm font-bold hover:bg-[#5BA4CF] transition-colors shadow-sm"
                    >
                        +100ml more
                    </button>
                </div>
            </div>
        </div>
    );
}
