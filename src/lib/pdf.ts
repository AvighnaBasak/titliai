'use client';

// Stub for now to prevent DOMMatrix server-side crash
// User requested: "everything other than the pdf part works... but we will fix that later"

export async function extractTextFromPDF(file: File): Promise<string> {
    console.log('PDF processing temporarily disabled');
    return "PDF processing temporarily disabled. Please implement client-side only import later.";
}

export function formatDocumentContext(text: string, maxLength: number = 4000): string {
    // Truncate if too long
    if (text.length > maxLength) {
        return text.substring(0, maxLength) + '... [truncated]';
    }
    return text;
}
