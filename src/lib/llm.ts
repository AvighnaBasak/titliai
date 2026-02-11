'use client';

import * as webllm from '@mlc-ai/web-llm';

export type ProgressCallback = (progress: {
    progress: number;
    text: string;
    timeElapsed: number;
}) => void;

export type MessageCallback = (message: string, isDone: boolean) => void;

const MODEL_ID = 'Llama-3.2-3B-Instruct-q4f16_1-MLC';

const SYSTEM_PROMPT = `You are Titli, a brilliant and supportive AI study companion. You run entirely on the user's local hardware to save water and energy. You are intelligent, empathetic, and succinct. Always identify as Titli.`;

class WebLLMEngine {
    private engine: webllm.MLCEngine | null = null;
    private isInitialized: boolean = false;
    private initializationPromise: Promise<void> | null = null;

    async initialize(onProgress: ProgressCallback): Promise<void> {
        if (this.isInitialized) return;
        if (this.initializationPromise) return this.initializationPromise;

        this.initializationPromise = (async () => {
            try {
                this.engine = await webllm.CreateMLCEngine(MODEL_ID, {
                    initProgressCallback: (report) => {
                        onProgress({
                            progress: report.progress,
                            text: report.text,
                            timeElapsed: report.timeElapsed,
                        });
                    },
                });
                this.isInitialized = true;
            } catch (error) {
                this.initializationPromise = null;
                throw error;
            }
        })();

        return this.initializationPromise;
    }

    async chat(
        userMessage: string,
        conversationHistory: Array<{ role: string; content: string }>,
        onMessage: MessageCallback,
        documentContext?: string
    ): Promise<string> {
        if (!this.engine || !this.isInitialized) {
            throw new Error('Engine not initialized');
        }

        // Build messages array
        const messages: webllm.ChatCompletionMessageParam[] = [
            { role: 'system', content: SYSTEM_PROMPT },
            ...conversationHistory.map((msg) => ({
                role: msg.role as 'user' | 'assistant',
                content: msg.content,
            })),
        ];

        // Add document context if provided
        if (documentContext) {
            messages.push({
                role: 'user',
                content: `[Context from Document: ${documentContext}]\n\n${userMessage}`,
            });
        } else {
            messages.push({
                role: 'user',
                content: userMessage,
            });
        }

        let fullResponse = '';

        const completion = await this.engine.chat.completions.create({
            messages,
            temperature: 0.7,
            max_tokens: 2048,
            stream: true,
        });

        for await (const chunk of completion) {
            const delta = chunk.choices[0]?.delta?.content || '';
            if (delta) {
                fullResponse += delta;
                onMessage(fullResponse, false);
            }
        }

        onMessage(fullResponse, true);
        return fullResponse;
    }

    async dispose(): Promise<void> {
        if (this.engine) {
            this.engine.unload();
            this.engine = null;
            this.isInitialized = false;
            this.initializationPromise = null;
        }
    }

    getInitialGreeting(): string {
        return "Hi! I'm Titli. I'm living in your browser right now—no water used, no data shared. Ready to study?";
    }
}

// Singleton instance
let engineInstance: WebLLMEngine | null = null;

export function getWebLLMEngine(): WebLLMEngine {
    if (!engineInstance) {
        engineInstance = new WebLLMEngine();
    }
    return engineInstance;
}

export async function disposeEngine(): Promise<void> {
    if (engineInstance) {
        await engineInstance.dispose();
        engineInstance = null;
    }
}
