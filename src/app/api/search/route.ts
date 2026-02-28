import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query) return NextResponse.json({ error: 'No query provided' }, { status: 400 });

    try {
        // We use Jina's search endpoint which returns LLM-friendly Markdown
        const response = await fetch(`https://s.jina.ai/${encodeURIComponent(query)}`, {
            headers: {
                'Authorization': `Bearer ${process.env.JINA_API_KEY}`,
                'X-Retain-Images': 'none' // Keep it text-only for speed
            }
        });

        const text = await response.text();
        return new NextResponse(text);
    } catch (error) {
        return NextResponse.json({ error: 'Search failed' }, { status: 500 });
    }
}
