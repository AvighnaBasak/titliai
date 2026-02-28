'use client';

import { Menu, SquarePen, Trash2, MessageSquare, Info } from 'lucide-react';
import { chatOperations, type Chat } from '@/lib/db';
import { useEffect, useState } from 'react';
import WaterMeter from '@/components/WaterMeter';

interface SidebarProps {
    isOpen: boolean;
    onToggle: () => void;
    currentChatId: string | null;
    onChatSelect: (chatId: string) => void;
    onNewChat: () => void;
    waterUsed: number;
    waterMaxLimit: number;
}

export default function Sidebar({
    isOpen,
    onToggle,
    currentChatId,
    onChatSelect,
    onNewChat,
    waterUsed,
    waterMaxLimit,
}: SidebarProps) {
    const [chats, setChats] = useState<Chat[]>([]);
    const [showAbout, setShowAbout] = useState(false);

    useEffect(() => {
        loadChats();
    }, [currentChatId, isOpen]);

    const loadChats = async () => {
        const allChats = await chatOperations.getAllChats();
        setChats(allChats);
    };

    const handleDelete = async (chatId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (confirm('Delete this chat?')) {
            await chatOperations.deleteChat(chatId);
            if (currentChatId === chatId) {
                onNewChat();
            }
            await loadChats();
        }
    };

    return (
        <>
            {/* Mobile Header / Desktop Thin Sidebar */}
            <div
                className="fixed top-0 left-0 bg-pastel-pink z-40 md:z-50 h-[60px] w-full flex flex-row items-center justify-between px-4 md:h-full md:w-[70px] md:flex-col md:pt-[30px] md:pb-6 md:gap-[25px]"
            >
                {/* Toggle / Burger */}
                <button
                    onClick={onToggle}
                    className="p-2 text-text-dark hover:bg-white/20 rounded-lg transition-colors"
                    aria-label="Menu"
                >
                    <Menu size={24} />
                </button>

                {/* Title for mobile */}
                <span className="md:hidden font-bold text-text-dark text-lg font-mono tracking-wide">Titli AI</span>

                {/* New Chat - right after menu on desktop, in row on mobile */}
                <button
                    onClick={onNewChat}
                    className="p-2 text-text-dark hover:bg-white/20 rounded-lg transition-colors"
                    aria-label="New Chat"
                >
                    <SquarePen size={24} />
                </button>

                {/* Spacer to push About to bottom on desktop */}
                <div className="hidden md:block flex-1" />

                {/* About Button (Hidden on mobile top bar, available in drawer) */}
                <button
                    onClick={() => setShowAbout(true)}
                    className="hidden md:block p-2 text-text-dark hover:bg-white/20 rounded-lg transition-colors lg:mb-4"
                    aria-label="About"
                >
                    <Info size={24} />
                </button>
            </div>

            {/* Mobile Backdrop */}
            <div
                className={`fixed inset-0 bg-black/40 backdrop-blur-[2px] z-[50] md:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
                onClick={onToggle}
            />

            {/* Expanded Drawer (Slide out) */}
            <div
                className={`fixed top-0 bg-pastel-pink transform transition-transform duration-300 ease-in-out flex flex-col shadow-2xl md:shadow-none z-[60] md:z-40 h-[100dvh] left-0 w-[85vw] max-w-[320px] md:left-[70px] md:w-64 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
            >
                <div className="flex flex-col h-full py-4 overflow-hidden">
                    {/* Mobile Header in Drawer */}
                    <div className="md:hidden flex items-center justify-between px-4 mb-2 mt-2">
                        <span className="font-bold text-text-dark text-lg font-mono opacity-80">Titli</span>
                        <button onClick={onToggle} className="p-2 text-text-dark/70 hover:bg-white/20 rounded-lg">
                            <Menu size={24} />
                        </button>
                    </div>

                    <h2
                        className="text-sm font-bold text-text-dark uppercase tracking-wider opacity-60 mt-2 md:mt-[30px] mb-[15px] px-4"
                    >
                        Recent Chats
                    </h2>

                    <div
                        className="flex-1 overflow-y-auto space-y-3 px-[14px]"
                    >
                        {chats.length === 0 ? (
                            <p className="text-sm text-text-dark/50 italic text-center mt-10">
                                No chats yet
                            </p>
                        ) : (
                            chats.map((chat) => (
                                <div
                                    key={chat.id}
                                    onClick={() => {
                                        if (chat.id) onChatSelect(chat.id);
                                    }}
                                    style={{ padding: '14px 15px' }}
                                    className={`group relative rounded-xl cursor-pointer transition-all duration-200 ${currentChatId === chat.id
                                        ? 'bg-white/40 text-text-dark font-medium shadow-sm'
                                        : 'hover:bg-white/20 text-text-dark/80'
                                        }`}
                                >
                                    <div className="flex items-center gap-4">
                                        <MessageSquare size={16} className="opacity-70" />
                                        <p className="text-sm truncate w-32 font-mono pb-1">
                                            {chat.title}
                                        </p>
                                    </div>

                                    <button
                                        onClick={(e) => chat.id && handleDelete(chat.id, e)}
                                        style={{ top: '50%', transform: 'translateY(-50%)', right: '15px' }}
                                        className="absolute p-1 text-text-dark/40 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Water Meter - horizontal in drawer */}
                    <WaterMeter waterUsed={waterUsed} maxLimit={waterMaxLimit} orientation="horizontal" />

                    {/* About button at bottom of expanded drawer */}
                    <div style={{ padding: '14px 14px 20px' }}>
                        <button
                            onClick={() => setShowAbout(true)}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-white/20 hover:bg-white/40 text-text-dark font-mono text-sm transition-all duration-200"
                        >
                            <Info size={18} />
                            About
                        </button>
                    </div>
                </div>
            </div>

            {/* About Modal Overlay */}
            {showAbout && (
                <div
                    className="fixed inset-0 z-[200] flex items-center justify-center"
                    onClick={() => setShowAbout(false)}
                >
                    {/* Backdrop */}
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

                    {/* Modal */}
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative z-10 w-[90vw] max-w-[700px] max-h-[85vh] overflow-y-auto rounded-2xl shadow-2xl"
                        style={{
                            background: 'linear-gradient(135deg, #FFFDF5 0%, #FFF8E7 50%, #FFF5F5 100%)',
                            border: '1px solid rgba(79, 111, 82, 0.12)',
                            animation: 'aboutModalIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                        }}
                    >
                        {/* Close button */}
                        <button
                            onClick={() => setShowAbout(false)}
                            className="absolute top-4 right-4 p-2 text-text-dark/50 hover:text-text-dark rounded-lg hover:bg-black/5 transition-colors z-10"
                            aria-label="Close"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>

                        <div className="p-8 md:p-10 font-mono">
                            {/* Title */}
                            <h2 className="text-3xl md:text-4xl font-bold text-[#4F6F52] mb-2">
                                About Titli AI
                            </h2>
                            <p className="text-sm text-[#4F6F52]/60 mb-8">
                                High intelligence. Tiny footprint.
                            </p>

                            {/* Intro */}
                            <p className="text-sm text-[#4A5D45] leading-relaxed mb-8">
                                Titli is a lightweight, high-intelligence chatbot designed to provide a world-class AI experience with the smallest possible environmental footprint. It was built specifically to bridge the gap between high-performance coding and natural conversation without requiring expensive hardware.
                            </p>

                            {/* How it Works */}
                            <h3 className="text-lg font-bold text-[#4F6F52] mb-4 flex items-center gap-2">
                                <span style={{ fontSize: '20px' }}>⚙️</span> How it Works
                            </h3>
                            <p className="text-sm text-[#4A5D45]/80 leading-relaxed mb-4">
                                Most AI runs on power-hungry chips called GPUs. GPUs were originally built for rendering graphics and rely on moving massive amounts of data back and forth from external memory (HBM). Titli is different—it runs on the <strong>Groq LPU</strong> (Language Processing Unit), a custom chip built from the ground up strictly for AI.
                            </p>

                            <div className="space-y-4 mb-8 pl-1">
                                <div className="flex gap-3">
                                    <div>
                                        <p className="text-sm font-bold text-[#4F6F52]">The SRAM Advantage</p>
                                        <p className="text-xs text-[#4A5D45]/70 leading-relaxed">
                                            Instead of fetching data from external memory chips like GPUs do, Groq chips keep the AI model directly on the processor itself using <strong>SRAM</strong> (Static RAM). This eliminates the massive "data travel tax," saving enormous amounts of electricity.
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    <div>
                                        <p className="text-sm font-bold text-[#4F6F52]">Speed is Efficiency</p>
                                        <p className="text-xs text-[#4A5D45]/70 leading-relaxed">
                                            Because data doesn&apos;t have to travel far, the Groq LPU can generate text at nearly <strong>300 words per second</strong>. Faster processing means less time running the servers, which radically shrinks the overall energy footprint per query.
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    <div>
                                        <p className="text-sm font-bold text-[#4F6F52]">Air Over Water</p>
                                        <p className="text-xs text-[#4A5D45]/70 leading-relaxed">
                                            Big GPU data centers generate so much heat they require millions of gallons of perfectly good drinking water for massive evaporative cooling towers. Groq LPUs run so much cooler and more efficiently that they can be cooled entirely using simple <strong>air cooling</strong>—dropping direct water consumption to virtually zero.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Environmental Impact */}
                            <h3 className="text-lg font-bold text-[#4F6F52] mb-4 flex items-center gap-2">
                                <span style={{ fontSize: '20px' }}>🌱</span> Environmental Impact: The &ldquo;Zero-Water&rdquo; Philosophy
                            </h3>
                            <p className="text-sm text-[#4A5D45]/80 leading-relaxed mb-6">
                                Standard AI queries (like those sent to ChatGPT or Gemini) are often processed in massive data centers that use evaporative cooling&mdash;literally spraying millions of liters of water to keep hardware cool.
                            </p>

                            {/* Comparison Table */}
                            <div className="rounded-xl overflow-hidden border border-[#4F6F52]/10 mb-6">
                                <table className="w-full text-xs">
                                    <thead>
                                        <tr style={{ background: 'rgba(79, 111, 82, 0.08)' }}>
                                            <th className="text-left py-3 px-4 font-bold text-[#4F6F52] text-xs">Metric</th>
                                            <th className="text-left py-3 px-4 font-bold text-[#4F6F52]/60 text-xs">Standard Cloud AI</th>
                                            <th className="text-left py-3 px-4 font-bold text-[#4F6F52] text-xs">
                                                Titli AI (Groq)
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-[#4A5D45]/80">
                                        <tr className="border-t border-[#4F6F52]/5">
                                            <td className="py-3 px-4 font-medium">Direct Water Usage</td>
                                            <td className="py-3 px-4">~10ml – 25ml per prompt</td>
                                            <td className="py-3 px-4 font-bold text-[#4F6F52]">2-3ml</td>
                                        </tr>
                                        <tr className="border-t border-[#4F6F52]/5" style={{ background: 'rgba(79, 111, 82, 0.03)' }}>
                                            <td className="py-3 px-4 font-medium">Cooling Method</td>
                                            <td className="py-3 px-4">Water-intensive towers</td>
                                            <td className="py-3 px-4 font-bold text-[#4F6F52]">High-efficiency Air Cooling</td>
                                        </tr>
                                        <tr className="border-t border-[#4F6F52]/5">
                                            <td className="py-3 px-4 font-medium">Energy Efficiency</td>
                                            <td className="py-3 px-4">Standard GPU Power</td>
                                            <td className="py-3 px-4 font-bold text-[#4F6F52]">10x More Efficient</td>
                                        </tr>
                                        <tr className="border-t border-[#4F6F52]/5" style={{ background: 'rgba(79, 111, 82, 0.03)' }}>
                                            <td className="py-3 px-4 font-medium">Carbon Footprint</td>
                                            <td className="py-3 px-4">Moderate</td>
                                            <td className="py-3 px-4 font-bold text-[#4F6F52]">Minimal</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>

                            <p className="text-xs text-[#4A5D45]/40 text-center">
                                Made by Avighna Basak
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* About Modal Animation */}
            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes aboutModalIn {
                    from {
                        opacity: 0;
                        transform: scale(0.95) translateY(10px);
                    }
                    to {
                        opacity: 1;
                        transform: scale(1) translateY(0);
                    }
                }
            ` }} />
        </>
    );
}