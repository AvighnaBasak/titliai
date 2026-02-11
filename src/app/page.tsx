'use client';

import { useState, useEffect, useRef } from 'react';
import LoadingScreen from '@/components/LoadingScreen';
import Sidebar from '@/components/Sidebar';
import ChatMessage from '@/components/ChatMessage';
import ChatInput from '@/components/ChatInput';
import { getWebLLMEngine, disposeEngine } from '@/lib/llm';
import { chatOperations, type Message } from '@/lib/db';
import { extractTextFromPDF, formatDocumentContext } from '@/lib/pdf';

export default function Home() {
  // Loading state
  const [isInitializing, setIsInitializing] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingText, setLoadingText] = useState('Initializing...');

  // UI state
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Chat state
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState('');

  // Document state
  const [documentContext, setDocumentContext] = useState<string | undefined>();
  const [documentName, setDocumentName] = useState<string | undefined>();

  // Refs
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef(getWebLLMEngine());
  const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize engine on mount
  useEffect(() => {
    initializeEngine();
    setupInactivityTimer();

    return () => {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
    };
  }, []);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, streamingMessage]);

  const initializeEngine = async () => {
    try {
      await engineRef.current.initialize((progress) => {
        setLoadingProgress(progress.progress * 100);
        setLoadingText(progress.text);
      });

      // Smooth transition
      setTimeout(() => {
        setIsInitializing(false);
      }, 800);

      // Start with a new chat, but DON'T add greeting to messages list yet
      // The UI itself says "Hi im Titli"
      const chatId = await chatOperations.createChat('New Chat');
      setCurrentChatId(chatId);
    } catch (error) {
      console.error('Failed to initialize engine:', error);
      alert('Failed to load Titli. Please refresh the page.');
    }
  };

  const setupInactivityTimer = () => {
    const resetTimer = () => {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
      // Sleep after 10 minutes of inactivity
      inactivityTimerRef.current = setTimeout(async () => {
        console.log('Disposing engine due to inactivity');
        await disposeEngine();
      }, 10 * 60 * 1000);
    };

    // Reset timer on user activity
    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('keydown', resetTimer);
    window.addEventListener('click', resetTimer);

    resetTimer();
  };

  const createNewChat = async () => {
    const chatId = await chatOperations.createChat('New Chat');
    setCurrentChatId(chatId);
    setMessages([]);
    setDocumentContext(undefined);
    setDocumentName(undefined);
    setHasInteracted(false);
    setIsSidebarOpen(false);
  };

  const loadChat = async (chatId: string) => {
    setCurrentChatId(chatId);
    const chatMessages = await chatOperations.getMessages(chatId);
    setMessages(chatMessages);
    setDocumentContext(undefined);
    setDocumentName(undefined);
    setHasInteracted(true);
    setIsSidebarOpen(false);
  };

  const handleSendMessage = async (userMessage: string) => {
    if (!currentChatId || isGenerating) return;

    // Switch to chat UI mode
    setHasInteracted(true);

    // Add user message
    const userMsg: Message = {
      chatId: currentChatId,
      role: 'user',
      content: userMessage,
      timestamp: new Date(),
      documentContext,
    };
    await chatOperations.addMessage(userMsg);
    setMessages((prev) => [...prev, userMsg]);

    // Update chat title if it's the first message
    const currentMessages = await chatOperations.getMessages(currentChatId);
    if (currentMessages.length <= 1) { // 0 or 1 message
      const title = userMessage.slice(0, 30);
      await chatOperations.updateChatTitle(currentChatId, title);
    }

    // Generate AI response
    setIsGenerating(true);
    setStreamingMessage('');

    try {
      // Build conversation history
      const history = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      // NOTE: We rely on the engine's internal system prompt
      await engineRef.current.chat(
        userMessage,
        history,
        (message, isDone) => {
          setStreamingMessage(message);
          if (isDone) {
            const aiMsg: Message = {
              chatId: currentChatId!,
              role: 'assistant',
              content: message,
              timestamp: new Date(),
            };
            chatOperations.addMessage(aiMsg).then(() => {
              setMessages((prev) => [...prev, aiMsg]);
              setStreamingMessage('');
              setIsGenerating(false);
            });
          }
        },
        documentContext
      );
    } catch (error) {
      console.error('Error generating response:', error);
      setIsGenerating(false);
      setStreamingMessage('');
    }

    // Clear document context after use
    setDocumentContext(undefined);
    setDocumentName(undefined);
  };

  const handleFileUpload = async (file: File) => {
    try {
      const text = await extractTextFromPDF(file);
      const formatted = formatDocumentContext(text);
      setDocumentContext(formatted);
      setDocumentName(file.name);
    } catch (error) {
      console.error('Error processing PDF:', error);
      alert('Failed to process PDF. Please try again.');
    }
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-white/20">
      {/* Loading Screen */}
      <LoadingScreen
        progress={loadingProgress}
        loadingText={loadingText}
        isLoading={isInitializing}
      />

      {/* Main Content */}
      {!isInitializing && (
        <>
          <Sidebar
            isOpen={isSidebarOpen}
            onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
            currentChatId={currentChatId}
            onChatSelect={loadChat}
            onNewChat={createNewChat}
          />

          {/* Main Area - Adjusts based on interaction */}
          <div className="absolute inset-0 pl-[70px] flex flex-col transition-all duration-500">

            {/* 1. Center View (Initial State) */}
            {!hasInteracted && (
              <div className="flex-1 flex flex-col items-center justify-center p-8 animate-fade-in pb-32">
                <h1 className="text-6xl md:text-8xl font-bold text-[#4A5D45]/20 font-mono mb-12 select-none">
                  Hi im Titli!
                </h1>
                <div className="w-full max-w-2xl transform hover:scale-[1.01] transition-transform duration-300">
                  <ChatInput
                    onSend={handleSendMessage}
                    onFileUpload={handleFileUpload}
                    isLoading={isGenerating}
                    documentName={documentName}
                    onClearDocument={() => {
                      setDocumentContext(undefined);
                      setDocumentName(undefined);
                    }}
                  />
                </div>
              </div>
            )}

            {/* 2. Chat View (Active State) */}
            {hasInteracted && (
              <div className="flex flex-col h-full">
                {/* Messages Area */}
                <div
                  ref={chatContainerRef}
                  className="flex-1 overflow-y-auto px-4 md:px-0 pt-10 pb-40 scroll-smooth"
                >
                  <div className="max-w-3xl mx-auto space-y-6">
                    {messages.map((msg) => (
                      <ChatMessage key={msg.id} message={msg} />
                    ))}
                    {streamingMessage && (
                      <ChatMessage
                        message={{
                          chatId: currentChatId!,
                          role: 'assistant',
                          content: streamingMessage,
                          timestamp: new Date(),
                        }}
                        isStreaming={true}
                      />
                    )}
                    {/* Invisible div for scroll anchoring */}
                    <div className="h-4" />
                  </div>
                </div>

                {/* Input Area (Using absolute positioning to keep it floating at bottom) */}
                <div className="absolute bottom-0 left-[70px] right-0 bg-gradient-to-t from-pastel-cream via-pastel-cream/80 to-transparent pt-10 pb-8 px-4 pointer-events-none">
                  <div className="pointer-events-auto max-w-3xl mx-auto">
                    <ChatInput
                      onSend={handleSendMessage}
                      onFileUpload={handleFileUpload}
                      isLoading={isGenerating}
                      documentName={documentName}
                      onClearDocument={() => {
                        setDocumentContext(undefined);
                        setDocumentName(undefined);
                      }}
                    />
                    <p className="text-center text-xs text-text-dark/30 mt-4 font-mono">
                      Titli runs 100% locally. No water used. No data shared.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
