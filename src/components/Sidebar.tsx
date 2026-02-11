'use client';

import { Menu, SquarePen, Trash2, X, MessageSquare } from 'lucide-react';
import { chatOperations, type Chat } from '@/lib/db';
import { useEffect, useState } from 'react';

interface SidebarProps {
    isOpen: boolean;
    onToggle: () => void;
    currentChatId: string | null;
    onChatSelect: (chatId: string) => void;
    onNewChat: () => void;
}

export default function Sidebar({
    isOpen,
    onToggle,
    currentChatId,
    onChatSelect,
    onNewChat,
}: SidebarProps) {
    const [chats, setChats] = useState<Chat[]>([]);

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
            {/* Thin Strip Sidebar (Always Visible) */}
            <div className="fixed top-0 left-0 h-full w-[70px] bg-pastel-pink flex flex-col items-center py-6 z-50 shadow-md">
                {/* Toggle / Burger */}
                <button
                    onClick={onToggle}
                    className="p-2 mb-6 text-text-dark hover:bg-white/20 rounded-lg transition-colors"
                    aria-label="Menu"
                >
                    <Menu size={24} />
                </button>

                {/* New Chat */}
                <button
                    onClick={onNewChat}
                    className="p-2 text-text-dark hover:bg-white/20 rounded-lg transition-colors"
                    aria-label="New Chat"
                >
                    <SquarePen size={24} />
                </button>
            </div>

            {/* Expanded Drawer (Slide out) */}
            <div
                className={`fixed top-0 left-[70px] h-full w-64 bg-pastel-light-pink/90 backdrop-blur-md shadow-xl transform transition-transform duration-300 ease-in-out z-40 ${isOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <div className="flex flex-col h-full p-4">
                    <h2 className="text-sm font-bold text-text-dark mb-4 uppercase tracking-wider opacity-60">
                        Recent Chats
                    </h2>

                    <div className="flex-1 overflow-y-auto space-y-2">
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
                                    className={`group relative p-3 rounded-xl cursor-pointer transition-all duration-200 ${currentChatId === chat.id
                                        ? 'bg-white/40 text-text-dark font-medium shadow-sm'
                                        : 'hover:bg-white/20 text-text-dark/80'
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <MessageSquare size={16} className="opacity-70" />
                                        <p className="text-sm truncate w-32 font-mono">
                                            {chat.title}
                                        </p>
                                    </div>

                                    <button
                                        onClick={(e) => chat.id && handleDelete(chat.id, e)}
                                        className="absolute top-3 right-2 p-1 text-text-dark/40 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Overlay when sidebar is open */}
            {isOpen && (
                <div
                    onClick={onToggle}
                    className="fixed inset-0 z-30"
                />
            )}
        </>
    );
}
