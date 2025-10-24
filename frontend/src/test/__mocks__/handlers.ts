import { http, HttpResponse } from 'msw';
import {
    createMockSearchResponse,
    mockSearchSuggestions,
    mockSearchHistory,
    mockSavedSearches
} from '@/data/searchMockData';

export const handlers = [
    // Search endpoint
    http.get('/api/search', ({ request }) => {
        const url = new URL(request.url);
        const query = url.searchParams.get('q') || '';
        const page = parseInt(url.searchParams.get('page') || '1', 10);

        if (!query) {
            return HttpResponse.json({ error: 'Query is required' }, { status: 400 });
        }

        return HttpResponse.json(createMockSearchResponse(query, page));
    }),

    // Search suggestions
    http.get('/api/search/suggestions', ({ request }) => {
        const url = new URL(request.url);
        const query = url.searchParams.get('q') || '';

        const filteredSuggestions = mockSearchSuggestions.filter(suggestion =>
            suggestion.query.toLowerCase().includes(query.toLowerCase())
        );

        return HttpResponse.json(filteredSuggestions);
    }),

    // Search history
    http.get('/api/user/searches/history', () => {
        return HttpResponse.json(mockSearchHistory);
    }),

    // Clear search history
    http.delete('/api/user/searches/history', () => {
        return HttpResponse.json({ success: true });
    }),

    // Saved searches
    http.get('/api/user/searches/saved', () => {
        return HttpResponse.json(mockSavedSearches);
    }),

    // Save search
    http.post('/api/user/searches/saved', async ({ request }) => {
        const body = (await request.json()) as any;
        const newSavedSearch = {
            id: String(Date.now()),
            name: body.name,
            query: body.query,
            createdAt: new Date().toISOString(),
            lastUsed: new Date().toISOString(),
            isFavorite: false
        };
        return HttpResponse.json(newSavedSearch);
    }),

    // Update saved search
    http.put('/api/user/searches/saved/:id', async ({ params, request }) => {
        const { id } = params;
        const updates = (await request.json()) as any;
        const existingSearch = mockSavedSearches.find(s => s.id === id);

        if (!existingSearch) {
            return HttpResponse.json({ error: 'Saved search not found' }, { status: 404 });
        }

        return HttpResponse.json({ ...existingSearch, ...updates });
    }),

    // Delete saved search
    http.delete('/api/user/searches/saved/:id', ({ params }) => {
        const { id } = params;
        const existingSearch = mockSavedSearches.find(s => s.id === id);

        if (!existingSearch) {
            return HttpResponse.json({ error: 'Saved search not found' }, { status: 404 });
        }

        return HttpResponse.json({ success: true });
    })
];
