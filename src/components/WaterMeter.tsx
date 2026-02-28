'use client';

import { Droplets } from 'lucide-react';

interface WaterMeterProps {
    waterUsed: number;
    maxLimit: number;
    orientation: 'vertical' | 'horizontal';
}

export default function WaterMeter({ waterUsed, maxLimit, orientation }: WaterMeterProps) {
    const percentage = Math.min((waterUsed / maxLimit) * 100, 100);
    const isNearLimit = percentage > 80;
    const isAtLimit = percentage >= 100;

    const gradientV = isAtLimit
        ? 'linear-gradient(to top, #FF6B6B, #FF8E8E)'
        : isNearLimit
            ? 'linear-gradient(to top, #FFB347, #FFCC80)'
            : 'linear-gradient(to top, #64B5F6, #90CAF9)';

    const gradientH = isAtLimit
        ? 'linear-gradient(90deg, #FF6B6B, #FF8E8E)'
        : isNearLimit
            ? 'linear-gradient(90deg, #FFB347, #FFCC80)'
            : 'linear-gradient(90deg, #64B5F6, #90CAF9)';

    // ── Horizontal (mobile sidebar only) ──
    if (orientation === 'horizontal') {
        return (
            <div className="md:hidden px-4 py-3">
                <div className="flex items-center gap-2 mb-2">
                    <Droplets size={14} className="text-[#3b82f6] fill-[#3b82f6]/20" strokeWidth={2.5} />
                    <span className="text-xs font-bold font-mono text-text-dark shadow-sm">
                        {waterUsed.toFixed(1)}ml <span className="text-text-dark/60">/ {maxLimit}ml</span>
                    </span>
                </div>
                <div
                    className="h-[12px] rounded-full overflow-hidden shadow-sm"
                    style={{
                        background: 'rgba(255,255,255,0.6)',
                        border: '1px solid rgba(0,0,0,0.05)',
                    }}
                >
                    <div
                        className="h-full rounded-full transition-all duration-700 ease-out relative overflow-hidden"
                        style={{ width: `${percentage}%`, background: gradientH }}
                    >
                        <div
                            className="absolute inset-0"
                            style={{ background: 'linear-gradient(to bottom, rgba(255,255,255,0.35) 0%, transparent 60%)' }}
                        />
                    </div>
                </div>
            </div>
        );
    }

    // ── Vertical (desktop right side) ──
    return (
        <div className="hidden md:flex fixed right-8 top-[30%] -translate-y-1/2 z-30 flex-col items-center gap-2 select-none bg-pastel-pink rounded-2xl px-2.5 py-4 shadow-md border border-white/40">
            <div className="p-1.5 bg-white/30 rounded-full shadow-sm">
                <Droplets size={16} className="text-[#3b82f6] fill-[#3b82f6]/20" strokeWidth={2.5} />
            </div>

            {/* Glass tube */}
            <div
                className="relative w-[26px] h-[150px] rounded-full overflow-hidden"
                style={{
                    background: 'rgba(255,255,255,0.7)',
                    border: '2px solid rgba(255,255,255,0.9)',
                    boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.1), 0 2px 5px rgba(0,0,0,0.05)',
                }}
            >
                {/* Water fill */}
                <div
                    className="absolute bottom-0 left-0 right-0 transition-all duration-1000 ease-out"
                    style={{ height: `${percentage}%`, background: gradientV, borderRadius: '0 0 12px 12px' }}
                >
                    {/* Wave surface */}
                    {percentage > 3 && percentage < 97 && (
                        <div
                            className="absolute -top-[3px] left-[-5%] w-[110%] h-[6px]"
                            style={{ background: 'inherit', borderRadius: '50%', animation: 'waterSway 3s ease-in-out infinite' }}
                        />
                    )}
                    {/* Bubbles */}
                    {percentage > 8 && (
                        <>
                            <div
                                className="absolute rounded-full bg-white/40"
                                style={{ bottom: '15%', left: '28%', width: 3, height: 3, animation: 'bubbleFloat 3.5s ease-in infinite' }}
                            />
                            <div
                                className="absolute rounded-full bg-white/30"
                                style={{ bottom: '8%', left: '58%', width: 2, height: 2, animation: 'bubbleFloat 4s ease-in infinite 1.2s' }}
                            />
                        </>
                    )}
                </div>

                {/* Glass shine */}
                <div
                    className="absolute top-2 left-[3px] w-[3px] h-[55%] rounded-full"
                    style={{ background: 'linear-gradient(to bottom, rgba(255,255,255,0.45), transparent)' }}
                />
            </div>

            {/* Label */}
            <div className="text-center bg-white/30 px-2 py-0.5 rounded-md shadow-sm w-full">
                <p className="text-[11px] font-mono text-text-dark font-black tracking-wide">
                    {waterUsed.toFixed(1)}<span className="text-[9px]">ml</span>
                </p>
                <div className="h-[1px] w-full bg-text-dark/10 my-0.5" />
                <p className="text-[9px] font-mono text-text-dark/70 font-bold">{maxLimit}ml</p>
            </div>
        </div>
    );
}
