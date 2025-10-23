import type { SearchResult, SearchResponse, SearchSuggestion, SavedSearch, SearchHistoryItem } from '@/types/search';

export const mockSearchResults: SearchResult[] = [
    {
        id: '1',
        title: 'React Documentation - Getting Started',
        url: 'https://react.dev/learn',
        description:
            'Learn React with our comprehensive documentation and tutorials. Get started building modern web applications.',
        domain: 'react.dev',
        publishedAt: '2024-01-15T10:30:00Z',
        language: 'en',
        fileType: 'html',
        thumbnail: 'https://react.dev/favicon.ico',
        snippet:
            'React is a JavaScript library for building user interfaces. Learn what React is all about on our homepage or in the tutorial.',
        relevanceScore: 0.95
    },
    {
        id: '2',
        title: 'TypeScript Handbook - Basic Types',
        url: 'https://www.typescriptlang.org/docs/handbook/2/basic-types.html',
        description:
            'TypeScript extends JavaScript by adding types. By understanding JavaScript, TypeScript saves you time catching errors.',
        domain: 'typescriptlang.org',
        publishedAt: '2024-01-10T14:20:00Z',
        language: 'en',
        fileType: 'html',
        snippet:
            'The primitives: string, number, and boolean. JavaScript has three very commonly used primitives: string, number, and boolean.',
        relevanceScore: 0.92
    },
    {
        id: '3',
        title: 'Vite - Next Generation Frontend Tooling',
        url: 'https://vitejs.dev/',
        description:
            'Vite is a build tool that aims to provide a faster and leaner development experience for modern web projects.',
        domain: 'vitejs.dev',
        publishedAt: '2024-01-08T09:15:00Z',
        language: 'en',
        fileType: 'html',
        snippet:
            'Instant server start. Lightning fast HMR. Rich features. Optimized build. Universal plugins. Fully typed APIs.',
        relevanceScore: 0.88
    },
    {
        id: '4',
        title: 'Tailwind CSS - Rapidly build modern websites',
        url: 'https://tailwindcss.com/',
        description:
            'A utility-first CSS framework packed with classes that can be composed to build any design, directly in your markup.',
        domain: 'tailwindcss.com',
        publishedAt: '2024-01-05T16:45:00Z',
        language: 'en',
        fileType: 'html',
        snippet:
            'Rapidly build modern websites without ever leaving your HTML. A utility-first CSS framework packed with classes.',
        relevanceScore: 0.85
    },
    {
        id: '5',
        title: 'MDN Web Docs - JavaScript Guide',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide',
        description: 'The JavaScript Guide shows you how to use JavaScript and gives an overview of the language.',
        domain: 'developer.mozilla.org',
        publishedAt: '2024-01-02T12:00:00Z',
        language: 'en',
        fileType: 'html',
        snippet: 'This guide walks you through the JavaScript language. Updated over time by contributors.',
        relevanceScore: 0.82
    }
];

export const mockSearchSuggestions: SearchSuggestion[] = [
    { query: 'react hooks', count: 1250 },
    { query: 'react components', count: 980 },
    { query: 'react routing', count: 750 },
    { query: 'react state management', count: 620 },
    { query: 'react typescript', count: 540 }
];

export const mockSavedSearches: SavedSearch[] = [
    {
        id: '1',
        name: 'React Documentation',
        query: {
            q: 'react documentation',
            page: 1,
            filters: { language: 'en', safeSearch: true },
            sort: { field: 'relevance', order: 'desc' }
        },
        createdAt: '2024-01-10T10:00:00Z',
        lastUsed: '2024-01-15T14:30:00Z',
        isFavorite: true
    },
    {
        id: '2',
        name: 'TypeScript Tutorials',
        query: {
            q: 'typescript tutorial',
            page: 1,
            filters: { fileType: ['pdf', 'html'], safeSearch: true },
            sort: { field: 'date', order: 'desc' }
        },
        createdAt: '2024-01-08T15:20:00Z',
        lastUsed: '2024-01-12T09:45:00Z',
        isFavorite: false
    }
];

export const mockSearchHistory: SearchHistoryItem[] = [
    {
        id: '1',
        query: 'react hooks tutorial',
        timestamp: '2024-01-15T16:30:00Z',
        resultsCount: 1250
    },
    {
        id: '2',
        query: 'typescript best practices',
        timestamp: '2024-01-15T15:20:00Z',
        resultsCount: 890
    },
    {
        id: '3',
        query: 'vite configuration',
        timestamp: '2024-01-15T14:10:00Z',
        resultsCount: 567
    },
    {
        id: '4',
        query: 'tailwind responsive design',
        timestamp: '2024-01-15T13:45:00Z',
        resultsCount: 432
    },
    {
        id: '5',
        query: 'javascript async await',
        timestamp: '2024-01-15T12:30:00Z',
        resultsCount: 1100
    }
];

export const createMockSearchResponse = (query: string, page: number = 1): SearchResponse => {
    const itemsPerPage = 10;
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const results = mockSearchResults.slice(startIndex, endIndex);

    return {
        results,
        totalCount: mockSearchResults.length,
        currentPage: page,
        totalPages: Math.ceil(mockSearchResults.length / itemsPerPage),
        query,
        timeTaken: Math.random() * 0.5 + 0.1, // Random time between 0.1-0.6 seconds
        suggestions: mockSearchSuggestions.map(s => s.query),
        hasNextPage: endIndex < mockSearchResults.length
    };
};
