'use client';

// pdfjs-dist is imported dynamically to avoid SSR issues (DOMMatrix not available server-side)

export async function extractTextFromPDF(file: File): Promise<string> {
    try {
        // Dynamic import — only loads in the browser, never during SSR
        const pdfjsLib = await import('pdfjs-dist');
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

        let fullText = '';

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items
                .map((item: any) => item.str)
                .join(' ');
            fullText += pageText + '\n\n';
        }

        return fullText.trim();
    } catch (error) {
        console.error('Error extracting text from PDF:', error);
        throw new Error('Failed to extract text from PDF');
    }
}

export function formatDocumentContext(text: string, maxLength: number = 4000): string {
    // Truncate if too long
    if (text.length > maxLength) {
        return text.substring(0, maxLength) + '... [truncated]';
    }
    return text;
}
