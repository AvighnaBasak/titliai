'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { type Message } from '@/lib/db';
import { Sparkles } from 'lucide-react';

interface ChatMessageProps {
    message: Message;
    isStreaming?: boolean;
}

export default function ChatMessage({ message, isStreaming }: ChatMessageProps) {
    const isUser = message.role === 'user';

    if (isUser) {
        // User messages: rounded bubbles in pastel salmon
        return (
            <div className="flex justify-end mb-8 animate-fade-in group">
                <div className="max-w-[80%] px-6 py-4 bg-[#FFDAC1] rounded-[24px] rounded-br-none shadow-sm text-text-dark font-medium leading-relaxed">
                    <p className="whitespace-pre-wrap">{message.content}</p>
                </div>
            </div>
        );
    }

    // Titli (AI) messages: left-aligned, raw text
    return (
        <div className="mb-12 animate-fade-in max-w-3xl">
            <div className="flex items-start gap-4 mb-2">
                {/* Titli Avatar - minimalist sparkle */}
                <div className="mt-1 w-8 h-8 rounded-full bg-pastel-mint flex items-center justify-center text-text-dark shadow-sm">
                    <Sparkles size={16} />
                </div>

                <div className="flex-1 min-w-0">
                    <div className="prose prose-lg prose-p:text-text-dark prose-headings:text-text-dark max-w-none">
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                                p: ({ children }) => (
                                    <p className="text-[#4A5D45] leading-loose mb-4 font-normal">
                                        {children}
                                    </p>
                                ),
                                strong: ({ children }) => (
                                    <strong className="font-bold text-[#2A3D25]">{children}</strong>
                                ),
                                h1: ({ children }) => (
                                    <h1 className="text-2xl font-bold mb-4 mt-6 text-[#2A3D25]">{children}</h1>
                                ),
                                h2: ({ children }) => (
                                    <h2 className="text-xl font-bold mb-3 mt-5 text-[#2A3D25]">{children}</h2>
                                ),
                                code: ({ className, children }) => {
                                    const isInline = !className;
                                    if (isInline) {
                                        return (
                                            <code className="px-1.5 py-0.5 bg-white/50 border border-text-dark/10 rounded text-sm text-[#D95D39] font-mono">
                                                {children}
                                            </code>
                                        );
                                    }
                                    return (
                                        <div className="my-4 rounded-xl overflow-hidden border border-text-dark/10 bg-[#FFFBF5] shadow-sm">
                                            <div className="px-4 py-2 bg-[#EFEBE0] border-b border-text-dark/5 text-xs text-text-dark/60 font-mono">
                                                Code
                                            </div>
                                            <code className="block p-4 text-sm font-mono overflow-x-auto text-text-dark/90">
                                                {children}
                                            </code>
                                        </div>
                                    );
                                },
                                ul: ({ children }) => (
                                    <ul className="list-disc list-outside ml-4 mb-4 space-y-2 text-[#4A5D45]">
                                        {children}
                                    </ul>
                                ),
                                ol: ({ children }) => (
                                    <ol className="list-decimal list-outside ml-4 mb-4 space-y-2 text-[#4A5D45]">
                                        {children}
                                    </ol>
                                ),
                                blockquote: ({ children }) => (
                                    <blockquote className="border-l-4 border-pastel-pink pl-4 py-1 my-4 italic text-text-dark/70 bg-white/20 rounded-r-lg">
                                        {children}
                                    </blockquote>
                                ),
                            }}
                        >
                            {message.content}
                        </ReactMarkdown>
                    </div>

                    {isStreaming && (
                        <div className="flex gap-1 mt-2">
                            <span className="w-2 h-2 rounded-full bg-pastel-pink animate-bounce delay-0" />
                            <span className="w-2 h-2 rounded-full bg-pastel-mint animate-bounce delay-150" />
                            <span className="w-2 h-2 rounded-full bg-pastel-lime animate-bounce delay-300" />
                        </div>
                    )}
                </div>
            </div>

            <style jsx global>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
        }
      `}</style>
        </div>
    );
}
