import { api } from '@/lib/api';
import type {
    SearchQuery,
    SearchResponse,
    SearchSuggestion,
    SavedSearch,
    SearchHistoryItem,
    CreateSearchInput,
    UpdateSavedSearchInput
} from '@/types/search';
import {
    createMockSearchResponse,
    mockSearchSuggestions,
    mockSavedSearches,
    mockSearchHistory
} from '@/data/searchMockData';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const searchService = {
    async search(params: CreateSearchInput & { page?: number }): Promise<SearchResponse> {
        if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
            await delay(300 + Math.random() * 200); // Simulate network delay
            return createMockSearchResponse(params.query, params.page || 1);
        }

        const searchParams = new URLSearchParams({
            q: params.query,
            page: String(params.page || 1)
        });

        if (params.filters?.dateRange?.from) {
            searchParams.append('dateFrom', params.filters.dateRange.from.toISOString());
        }

        if (params.filters?.dateRange?.to) {
            searchParams.append('dateTo', params.filters.dateRange.to.toISOString());
        }

        if (params.filters?.fileType?.length) {
            searchParams.append('fileType', params.filters.fileType.join(','));
        }

        if (params.filters?.language) {
            searchParams.append('language', params.filters.language);
        }

        if (params.filters?.domain?.length) {
            searchParams.append('domain', params.filters.domain.join(','));
        }

        if (params.filters?.safeSearch !== undefined) {
            searchParams.append('safeSearch', String(params.filters.safeSearch));
        }

        if (params.sort?.field) {
            searchParams.append('sortBy', params.sort.field);
            searchParams.append('sortOrder', params.sort.order || 'desc');
        }

        const response = await api.get<SearchResponse>(`/search?${searchParams.toString()}`);
        return response.data;
    },

    async getSuggestions(query: string): Promise<SearchSuggestion[]> {
        if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
            await delay(100 + Math.random() * 100); // Faster for suggestions
            return mockSearchSuggestions.filter(suggestion =>
                suggestion.query.toLowerCase().includes(query.toLowerCase())
            );
        }

        const response = await api.get<SearchSuggestion[]>('/search/suggestions', {
            params: { q: query }
        });
        return response.data;
    },

    async getSearchHistory(): Promise<SearchHistoryItem[]> {
        if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
            await delay(150);
            return mockSearchHistory;
        }

        const response = await api.get<SearchHistoryItem[]>('/user/searches/history');
        return response.data;
    },

    async addToSearchHistory(query: string, resultsCount: number): Promise<void> {
        if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
            await delay(100);
            return;
        }

        await api.post('/user/searches/history', {
            query,
            resultsCount
        });
    },

    async clearSearchHistory(): Promise<void> {
        if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
            await delay(200);
            return;
        }

        await api.delete('/user/searches/history');
    },

    async getSavedSearches(): Promise<SavedSearch[]> {
        if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
            await delay(200);
            return mockSavedSearches;
        }

        const response = await api.get<SavedSearch[]>('/user/searches/saved');
        return response.data;
    },

    async saveSearch(name: string, query: SearchQuery): Promise<SavedSearch> {
        if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
            await delay(250);
            const newSavedSearch: SavedSearch = {
                id: String(Date.now()),
                name,
                query,
                createdAt: new Date().toISOString(),
                lastUsed: new Date().toISOString(),
                isFavorite: false
            };
            return newSavedSearch;
        }

        const response = await api.post<SavedSearch>('/user/searches/saved', {
            name,
            query
        });
        return response.data;
    },

    async updateSavedSearch(id: string, updates: UpdateSavedSearchInput): Promise<SavedSearch> {
        if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
            await delay(200);
            const existingSearch = mockSavedSearches.find(s => s.id === id);
            if (!existingSearch) {
                throw new Error('Saved search not found');
            }
            return {
                ...existingSearch,
                ...updates
            };
        }

        const response = await api.put<SavedSearch>(`/user/searches/saved/${id}`, updates);
        return response.data;
    },

    async deleteSavedSearch(id: string): Promise<void> {
        if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
            await delay(150);
            return;
        }

        await api.delete(`/user/searches/saved/${id}`);
    }
};
