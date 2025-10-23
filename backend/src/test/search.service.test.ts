import prisma from '../client.ts';
import { searchService } from '../services/index.ts';
import ApiError from '../utils/ApiError.ts';
import httpStatus from 'http-status';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Mock prisma
vi.mock('../client.ts', () => ({
    default: {
        searchHistory: {
            create: vi.fn(),
            findMany: vi.fn(),
            deleteMany: vi.fn()
        },
        savedSearch: {
            create: vi.fn(),
            findMany: vi.fn(),
            findFirst: vi.fn(),
            update: vi.fn(),
            delete: vi.fn()
        }
    }
}));

describe('Search Service', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('performSearch', () => {
        it('should return search results with pagination', async () => {
            const mockUserId = 1;
            const filters = {
                q: 'javascript',
                page: 1,
                sortBy: 'relevance' as const,
                sortOrder: 'desc' as const
            };

            // Mock search history creation
            vi.mocked(prisma.searchHistory.create).mockResolvedValue({
                id: 'test-id',
                query: 'javascript',
                resultsCount: 5,
                timestamp: new Date(),
                userId: mockUserId
            });

            const result = await searchService.performSearch(filters, mockUserId);

            expect(result).toHaveProperty('results');
            expect(result).toHaveProperty('totalCount');
            expect(result).toHaveProperty('currentPage', 1);
            expect(result).toHaveProperty('query', 'javascript');
            expect(result).toHaveProperty('suggestions');
            expect(result).toHaveProperty('hasNextPage');
            expect(result.results).toHaveLength(5);
            expect(result.results[0]).toHaveProperty('title');
            expect(result.results[0]).toHaveProperty('url');
            expect(result.results[0]).toHaveProperty('relevanceScore');

            // Verify search history was saved
            expect(prisma.searchHistory.create).toHaveBeenCalledWith({
                data: {
                    query: 'javascript',
                    resultsCount: result.totalCount,
                    userId: mockUserId
                }
            });
        });

        it('should filter results by domain', async () => {
            const mockUserId = 1;
            const filters = {
                q: 'javascript',
                domain: 'example.com'
            };

            vi.mocked(prisma.searchHistory.create).mockResolvedValue({
                id: 'test-id',
                query: 'javascript',
                resultsCount: 1,
                timestamp: new Date(),
                userId: mockUserId
            });

            const result = await searchService.performSearch(filters, mockUserId);

            expect(result.results.every(r => r.domain.includes('example.com'))).toBe(true);
        });

        it('should sort results by date', async () => {
            const mockUserId = 1;
            const filters = {
                q: 'javascript',
                sortBy: 'date' as const,
                sortOrder: 'desc' as const
            };

            vi.mocked(prisma.searchHistory.create).mockResolvedValue({
                id: 'test-id',
                query: 'javascript',
                resultsCount: 5,
                timestamp: new Date(),
                userId: mockUserId
            });

            const result = await searchService.performSearch(filters, mockUserId);

            // Results should be sorted by date (most recent first)
            const dates = result.results.map(r => new Date(r.publishedAt));
            for (let i = 1; i < dates.length; i++) {
                expect(dates[i - 1].getTime()).toBeGreaterThanOrEqual(dates[i].getTime());
            }
        });
    });

    describe('getSearchSuggestions', () => {
        it('should return search suggestions', () => {
            const result = searchService.getSearchSuggestions('java');

            expect(Array.isArray(result)).toBe(true);
            expect(result.length).toBeGreaterThan(0);
            expect(result[0]).toHaveProperty('query');
            expect(result[0]).toHaveProperty('count');
            expect(result[0].query).toContain('java');
        });

        it('should return suggestions sorted by count', () => {
            const result = searchService.getSearchSuggestions('javascript');

            for (let i = 1; i < result.length; i++) {
                expect(result[i - 1].count).toBeGreaterThanOrEqual(result[i].count);
            }
        });
    });

    describe('getUserSearchHistory', () => {
        it('should return user search history', async () => {
            const mockUserId = 1;
            const mockHistory = [
                {
                    id: 'history-1',
                    query: 'javascript',
                    resultsCount: 100,
                    timestamp: new Date(),
                    userId: mockUserId
                }
            ];

            vi.mocked(prisma.searchHistory.findMany).mockResolvedValue(mockHistory);

            const result = await searchService.getUserSearchHistory(mockUserId);

            expect(result).toEqual(mockHistory);
            expect(prisma.searchHistory.findMany).toHaveBeenCalledWith({
                where: { userId: mockUserId },
                orderBy: { timestamp: 'desc' },
                take: 50
            });
        });

        it('should handle database error', async () => {
            const mockUserId = 1;
            vi.mocked(prisma.searchHistory.findMany).mockRejectedValue(new Error('Database error'));

            await expect(searchService.getUserSearchHistory(mockUserId)).rejects.toThrow(ApiError);
        });
    });

    describe('clearUserSearchHistory', () => {
        it('should clear user search history', async () => {
            const mockUserId = 1;
            vi.mocked(prisma.searchHistory.deleteMany).mockResolvedValue({ count: 5 });

            await searchService.clearUserSearchHistory(mockUserId);

            expect(prisma.searchHistory.deleteMany).toHaveBeenCalledWith({
                where: { userId: mockUserId }
            });
        });
    });

    describe('saveSearch', () => {
        it('should save a search query', async () => {
            const mockUserId = 1;
            const mockName = 'My JS Search';
            const mockQuery = { q: 'javascript', filters: { language: 'en' } };
            const mockSavedSearch = {
                id: 'saved-1',
                name: mockName,
                query: mockQuery,
                createdAt: new Date(),
                lastUsed: new Date(),
                isFavorite: false,
                userId: mockUserId
            };

            vi.mocked(prisma.savedSearch.create).mockResolvedValue(mockSavedSearch);

            const result = await searchService.saveSearch(mockUserId, mockName, mockQuery);

            expect(result).toEqual(mockSavedSearch);
            expect(prisma.savedSearch.create).toHaveBeenCalledWith({
                data: {
                    name: mockName,
                    query: mockQuery,
                    userId: mockUserId
                }
            });
        });
    });

    describe('updateSavedSearch', () => {
        it('should update a saved search', async () => {
            const mockUserId = 1;
            const mockSearchId = 'saved-1';
            const mockUpdateData = { isFavorite: true };
            const mockExistingSearch = {
                id: mockSearchId,
                name: 'My JS Search',
                query: { q: 'javascript' },
                createdAt: new Date(),
                lastUsed: new Date(),
                isFavorite: false,
                userId: mockUserId
            };
            const mockUpdatedSearch = { ...mockExistingSearch, ...mockUpdateData };

            vi.mocked(prisma.savedSearch.findFirst).mockResolvedValue(mockExistingSearch);
            vi.mocked(prisma.savedSearch.update).mockResolvedValue(mockUpdatedSearch);

            const result = await searchService.updateSavedSearch(mockUserId, mockSearchId, mockUpdateData);

            expect(result).toEqual(mockUpdatedSearch);
            expect(prisma.savedSearch.findFirst).toHaveBeenCalledWith({
                where: { id: mockSearchId, userId: mockUserId }
            });
            expect(prisma.savedSearch.update).toHaveBeenCalledWith({
                where: { id: mockSearchId },
                data: {
                    ...mockUpdateData,
                    lastUsed: expect.any(Date)
                }
            });
        });

        it('should throw error if saved search not found', async () => {
            const mockUserId = 1;
            const mockSearchId = 'non-existent';

            vi.mocked(prisma.savedSearch.findFirst).mockResolvedValue(null);

            await expect(
                searchService.updateSavedSearch(mockUserId, mockSearchId, { isFavorite: true })
            ).rejects.toThrow(new ApiError(httpStatus.NOT_FOUND, 'Saved search not found'));
        });
    });

    describe('deleteSavedSearch', () => {
        it('should delete a saved search', async () => {
            const mockUserId = 1;
            const mockSearchId = 'saved-1';
            const mockExistingSearch = {
                id: mockSearchId,
                name: 'My JS Search',
                query: { q: 'javascript' },
                createdAt: new Date(),
                lastUsed: new Date(),
                isFavorite: false,
                userId: mockUserId
            };

            vi.mocked(prisma.savedSearch.findFirst).mockResolvedValue(mockExistingSearch);
            vi.mocked(prisma.savedSearch.delete).mockResolvedValue(mockExistingSearch);

            await searchService.deleteSavedSearch(mockUserId, mockSearchId);

            expect(prisma.savedSearch.findFirst).toHaveBeenCalledWith({
                where: { id: mockSearchId, userId: mockUserId }
            });
            expect(prisma.savedSearch.delete).toHaveBeenCalledWith({
                where: { id: mockSearchId }
            });
        });

        it('should throw error if saved search not found', async () => {
            const mockUserId = 1;
            const mockSearchId = 'non-existent';

            vi.mocked(prisma.savedSearch.findFirst).mockResolvedValue(null);

            await expect(searchService.deleteSavedSearch(mockUserId, mockSearchId)).rejects.toThrow(
                new ApiError(httpStatus.NOT_FOUND, 'Saved search not found')
            );
        });
    });
});
