import { describe, it, expect, vi, beforeEach } from 'vitest';
import { searchService } from '@/services/searchService';
import { mockSearchHistory, mockSavedSearches } from '@/data/searchMockData';

// Mock the environment variable
vi.mock('import.meta', () => ({
    env: {
        VITE_USE_MOCK_DATA: 'true'
    }
}));

describe('searchService', () => {
    beforeEach(() => {
        vi.clearAllTimers();
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    describe('search', () => {
        it('should return mock search results when VITE_USE_MOCK_DATA is true', async () => {
            const searchPromise = searchService.search({ query: 'react' });

            // Fast-forward timers to complete the delay
            vi.runAllTimers();

            const result = await searchPromise;

            expect(result).toBeDefined();
            expect(result.query).toBe('react');
            expect(result.results).toBeDefined();
            expect(Array.isArray(result.results)).toBe(true);
            expect(result.totalCount).toBeGreaterThan(0);
            expect(result.currentPage).toBe(1);
        });

        it('should handle pagination', async () => {
            const searchPromise = searchService.search({ query: 'react', page: 2 });

            vi.runAllTimers();

            const result = await searchPromise;

            expect(result.currentPage).toBe(2);
        });

        it('should handle search with filters', async () => {
            const searchPromise = searchService.search({
                query: 'react',
                filters: {
                    language: 'en',
                    safeSearch: true,
                    fileType: ['pdf']
                }
            });

            vi.runAllTimers();

            const result = await searchPromise;

            expect(result).toBeDefined();
            expect(result.query).toBe('react');
        });

        it('should handle search with sort options', async () => {
            const searchPromise = searchService.search({
                query: 'react',
                sort: {
                    field: 'date',
                    order: 'desc'
                }
            });

            vi.runAllTimers();

            const result = await searchPromise;

            expect(result).toBeDefined();
            expect(result.query).toBe('react');
        });
    });

    describe('getSuggestions', () => {
        it('should return filtered suggestions', async () => {
            const suggestionsPromise = searchService.getSuggestions('react');

            vi.runAllTimers();

            const suggestions = await suggestionsPromise;

            expect(Array.isArray(suggestions)).toBe(true);
            expect(suggestions.every(s => s.query.toLowerCase().includes('react'))).toBe(true);
        });

        it('should return empty array for non-matching queries', async () => {
            const suggestionsPromise = searchService.getSuggestions('nonexistentquery123');

            vi.runAllTimers();

            const suggestions = await suggestionsPromise;

            expect(suggestions).toHaveLength(0);
        });

        it('should be case insensitive', async () => {
            const suggestionsPromise = searchService.getSuggestions('REACT');

            vi.runAllTimers();

            const suggestions = await suggestionsPromise;

            expect(suggestions.length).toBeGreaterThan(0);
        });
    });

    describe('getSearchHistory', () => {
        it('should return search history', async () => {
            const historyPromise = searchService.getSearchHistory();

            vi.runAllTimers();

            const history = await historyPromise;

            expect(Array.isArray(history)).toBe(true);
            expect(history).toEqual(mockSearchHistory);
        });
    });

    describe('addToSearchHistory', () => {
        it('should add item to search history without errors', async () => {
            const addPromise = searchService.addToSearchHistory('test query', 100);

            vi.runAllTimers();

            await expect(addPromise).resolves.toBeUndefined();
        });
    });

    describe('clearSearchHistory', () => {
        it('should clear search history without errors', async () => {
            const clearPromise = searchService.clearSearchHistory();

            vi.runAllTimers();

            await expect(clearPromise).resolves.toBeUndefined();
        });
    });

    describe('getSavedSearches', () => {
        it('should return saved searches', async () => {
            const savedPromise = searchService.getSavedSearches();

            vi.runAllTimers();

            const saved = await savedPromise;

            expect(Array.isArray(saved)).toBe(true);
            expect(saved).toEqual(mockSavedSearches);
        });
    });

    describe('saveSearch', () => {
        it('should save a search', async () => {
            const query = {
                q: 'test',
                page: 1,
                filters: { safeSearch: true },
                sort: { field: 'relevance' as const, order: 'desc' as const }
            };

            const savePromise = searchService.saveSearch('Test Search', query);

            vi.runAllTimers();

            const result = await savePromise;

            expect(result).toBeDefined();
            expect(result.name).toBe('Test Search');
            expect(result.query).toEqual(query);
            expect(result.id).toBeDefined();
            expect(result.createdAt).toBeDefined();
            expect(result.isFavorite).toBe(false);
        });
    });

    describe('updateSavedSearch', () => {
        it('should update a saved search', async () => {
            const updatePromise = searchService.updateSavedSearch('1', {
                name: 'Updated Name',
                isFavorite: true
            });

            vi.runAllTimers();

            const result = await updatePromise;

            expect(result).toBeDefined();
            expect(result.name).toBe('Updated Name');
            expect(result.isFavorite).toBe(true);
        });

        it('should throw error for non-existent search', async () => {
            const updatePromise = searchService.updateSavedSearch('999', {
                name: 'Updated'
            });

            vi.runAllTimers();

            await expect(updatePromise).rejects.toThrow('Saved search not found');
        });
    });

    describe('deleteSavedSearch', () => {
        it('should delete a saved search without errors', async () => {
            const deletePromise = searchService.deleteSavedSearch('1');

            vi.runAllTimers();

            await expect(deletePromise).resolves.toBeUndefined();
        });
    });

    describe('error handling', () => {
        it('should handle network delays gracefully', async () => {
            const searchPromise = searchService.search({ query: 'react' });

            // Fast-forward just part of the delay
            vi.advanceTimersByTime(200);

            // Promise should not be resolved yet
            let resolved = false;
            searchPromise.then(() => {
                resolved = true;
            });

            expect(resolved).toBe(false);

            // Complete the delay
            vi.runAllTimers();

            const result = await searchPromise;
            expect(result).toBeDefined();
        });
    });
});
