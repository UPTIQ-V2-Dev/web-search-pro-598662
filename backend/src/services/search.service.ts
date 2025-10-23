import prisma from '../client.ts';
import { SavedSearch, SearchHistory } from '../generated/prisma/index.js';
import ApiError from '../utils/ApiError.ts';
import httpStatus from 'http-status';

/**
 * Interface for search filters
 */
interface SearchFilters {
    q: string;
    page?: number;
    dateFrom?: string;
    dateTo?: string;
    fileType?: string;
    language?: string;
    domain?: string;
    safeSearch?: boolean;
    sortBy?: string;
    sortOrder?: string;
}

/**
 * Interface for search result item
 */
interface SearchResultItem {
    id: string;
    title: string;
    url: string;
    description: string;
    domain: string;
    publishedAt: string;
    language: string;
    fileType: string;
    thumbnail: string;
    snippet: string;
    relevanceScore: number;
}

/**
 * Interface for search response
 */
interface SearchResponse {
    results: SearchResultItem[];
    totalCount: number;
    currentPage: number;
    totalPages: number;
    query: string;
    timeTaken: number;
    suggestions: string[];
    hasNextPage: boolean;
}

/**
 * Interface for search suggestion
 */
interface SearchSuggestion {
    query: string;
    count: number;
}

/**
 * Generate mock search results for demonstration purposes
 * In a real implementation, this would integrate with a search engine
 */
const generateMockResults = (filters: SearchFilters): SearchResultItem[] => {
    const query = filters.q.toLowerCase();
    const baseResults: Omit<SearchResultItem, 'id' | 'relevanceScore'>[] = [
        {
            title: `${filters.q} Tutorial - Complete Guide`,
            url: `https://example.com/${query}-tutorial`,
            description: `Comprehensive tutorial covering all aspects of ${filters.q}`,
            domain: 'example.com',
            publishedAt: '2025-10-20T10:00:00Z',
            language: filters.language || 'en',
            fileType: filters.fileType || 'html',
            thumbnail: `https://example.com/${query}-thumb.jpg`,
            snippet: `${filters.q} is a powerful technology that enables developers to build amazing applications...`
        },
        {
            title: `Advanced ${filters.q} Concepts`,
            url: `https://docs.example.com/${query}-advanced`,
            description: `Deep dive into advanced ${filters.q} concepts and best practices`,
            domain: 'docs.example.com',
            publishedAt: '2025-10-19T15:30:00Z',
            language: filters.language || 'en',
            fileType: filters.fileType || 'html',
            thumbnail: `https://docs.example.com/${query}-advanced-thumb.jpg`,
            snippet: `Exploring advanced patterns and techniques in ${filters.q} development...`
        },
        {
            title: `${filters.q} Examples and Use Cases`,
            url: `https://blog.example.com/${query}-examples`,
            description: `Real-world examples and practical use cases for ${filters.q}`,
            domain: 'blog.example.com',
            publishedAt: '2025-10-18T09:15:00Z',
            language: filters.language || 'en',
            fileType: filters.fileType || 'html',
            thumbnail: `https://blog.example.com/${query}-examples-thumb.jpg`,
            snippet: `Practical examples showcasing how ${filters.q} can be used in various scenarios...`
        },
        {
            title: `${filters.q} Best Practices Guide`,
            url: `https://bestpractices.com/${query}`,
            description: `Industry best practices and guidelines for ${filters.q}`,
            domain: 'bestpractices.com',
            publishedAt: '2025-10-17T14:45:00Z',
            language: filters.language || 'en',
            fileType: filters.fileType || 'html',
            thumbnail: `https://bestpractices.com/${query}-best-practices-thumb.jpg`,
            snippet: `Following these best practices will help you master ${filters.q} development...`
        },
        {
            title: `${filters.q} Framework Documentation`,
            url: `https://framework.com/${query}/docs`,
            description: `Official documentation for the ${filters.q} framework`,
            domain: 'framework.com',
            publishedAt: '2025-10-16T11:20:00Z',
            language: filters.language || 'en',
            fileType: filters.fileType || 'html',
            thumbnail: `https://framework.com/${query}-docs-thumb.jpg`,
            snippet: `Official documentation providing complete reference for ${filters.q} framework...`
        }
    ];

    // Apply domain filter if specified
    const filteredResults = filters.domain
        ? baseResults.filter(result => result.domain.includes(filters.domain!))
        : baseResults;

    // Apply date filtering if specified
    const dateFilteredResults = filteredResults.filter(result => {
        if (filters.dateFrom || filters.dateTo) {
            const resultDate = new Date(result.publishedAt);
            if (filters.dateFrom && resultDate < new Date(filters.dateFrom)) return false;
            if (filters.dateTo && resultDate > new Date(filters.dateTo)) return false;
        }
        return true;
    });

    // Generate results with IDs and relevance scores
    return dateFilteredResults.map((result, index) => ({
        ...result,
        id: `${query}-${index + 1}`,
        relevanceScore: Math.max(0.5, 1 - index * 0.1)
    }));
};

/**
 * Generate mock search suggestions
 */
const generateMockSuggestions = (query: string): SearchSuggestion[] => {
    const baseSuggestions = [
        { query: `${query} tutorial`, count: 1500 },
        { query: `${query} framework`, count: 1200 },
        { query: `${query} examples`, count: 800 },
        { query: `${query} best practices`, count: 600 },
        { query: `${query} guide`, count: 950 },
        { query: `${query} documentation`, count: 400 },
        { query: `${query} advanced`, count: 350 },
        { query: `${query} beginner`, count: 700 }
    ];

    // Sort by count and return top suggestions
    return baseSuggestions.sort((a, b) => b.count - a.count).slice(0, 5);
};

/**
 * Perform search with filters and pagination
 */
const performSearch = async (filters: SearchFilters, userId: number): Promise<SearchResponse> => {
    const startTime = Date.now();
    const page = filters.page || 1;
    const pageSize = 10;

    try {
        // Generate mock results
        const allResults = generateMockResults(filters);

        // Apply sorting
        let sortedResults = [...allResults];
        if (filters.sortBy === 'date') {
            sortedResults.sort((a, b) => {
                const dateA = new Date(a.publishedAt);
                const dateB = new Date(b.publishedAt);
                return filters.sortOrder === 'asc'
                    ? dateA.getTime() - dateB.getTime()
                    : dateB.getTime() - dateA.getTime();
            });
        } else if (filters.sortBy === 'relevance') {
            sortedResults.sort((a, b) => {
                return filters.sortOrder === 'asc'
                    ? a.relevanceScore - b.relevanceScore
                    : b.relevanceScore - a.relevanceScore;
            });
        }

        // Apply pagination
        const totalCount = sortedResults.length;
        const totalPages = Math.ceil(totalCount / pageSize);
        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const paginatedResults = sortedResults.slice(startIndex, endIndex);

        // Generate suggestions
        const suggestions = generateMockSuggestions(filters.q).map(suggestion => suggestion.query);

        const timeTaken = (Date.now() - startTime) / 1000;

        // Save search to history
        await saveSearchHistory(userId, filters.q, totalCount);

        return {
            results: paginatedResults,
            totalCount,
            currentPage: page,
            totalPages,
            query: filters.q,
            timeTaken,
            suggestions,
            hasNextPage: page < totalPages
        };
    } catch (error) {
        throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'Search operation failed');
    }
};

/**
 * Get search suggestions based on query
 */
const getSearchSuggestions = (query: string): SearchSuggestion[] => {
    try {
        // In a real implementation, this would query a suggestions service or database
        return generateMockSuggestions(query);
    } catch (error) {
        throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'Failed to get search suggestions');
    }
};

/**
 * Save search to user's search history
 */
const saveSearchHistory = async (userId: number, query: string, resultsCount: number): Promise<SearchHistory> => {
    try {
        return await prisma.searchHistory.create({
            data: {
                query,
                resultsCount,
                userId
            }
        });
    } catch (error) {
        throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'Failed to save search history');
    }
};

/**
 * Get user's search history
 */
const getUserSearchHistory = async (userId: number): Promise<SearchHistory[]> => {
    try {
        return await prisma.searchHistory.findMany({
            where: { userId },
            orderBy: { timestamp: 'desc' },
            take: 50 // Limit to last 50 searches
        });
    } catch (error) {
        throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'Failed to get search history');
    }
};

/**
 * Clear user's search history
 */
const clearUserSearchHistory = async (userId: number): Promise<void> => {
    try {
        await prisma.searchHistory.deleteMany({
            where: { userId }
        });
    } catch (error) {
        throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'Failed to clear search history');
    }
};

/**
 * Get user's saved searches
 */
const getUserSavedSearches = async (userId: number): Promise<SavedSearch[]> => {
    try {
        return await prisma.savedSearch.findMany({
            where: { userId },
            orderBy: { lastUsed: 'desc' }
        });
    } catch (error) {
        throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'Failed to get saved searches');
    }
};

/**
 * Save a search query
 */
const saveSearch = async (userId: number, name: string, query: object): Promise<SavedSearch> => {
    try {
        return await prisma.savedSearch.create({
            data: {
                name,
                query,
                userId
            }
        });
    } catch (error) {
        throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'Failed to save search');
    }
};

/**
 * Update a saved search
 */
const updateSavedSearch = async (
    userId: number,
    searchId: string,
    updateData: { name?: string; isFavorite?: boolean }
): Promise<SavedSearch> => {
    try {
        const existingSearch = await prisma.savedSearch.findFirst({
            where: { id: searchId, userId }
        });

        if (!existingSearch) {
            throw new ApiError(httpStatus.NOT_FOUND, 'Saved search not found');
        }

        return await prisma.savedSearch.update({
            where: { id: searchId },
            data: {
                ...updateData,
                lastUsed: new Date()
            }
        });
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }
        throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'Failed to update saved search');
    }
};

/**
 * Delete a saved search
 */
const deleteSavedSearch = async (userId: number, searchId: string): Promise<void> => {
    try {
        const existingSearch = await prisma.savedSearch.findFirst({
            where: { id: searchId, userId }
        });

        if (!existingSearch) {
            throw new ApiError(httpStatus.NOT_FOUND, 'Saved search not found');
        }

        await prisma.savedSearch.delete({
            where: { id: searchId }
        });
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }
        throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'Failed to delete saved search');
    }
};

export default {
    performSearch,
    getSearchSuggestions,
    saveSearchHistory,
    getUserSearchHistory,
    clearUserSearchHistory,
    getUserSavedSearches,
    saveSearch,
    updateSavedSearch,
    deleteSavedSearch
};
