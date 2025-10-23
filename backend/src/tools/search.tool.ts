import { searchService } from '../services/index.ts';
import { MCPTool } from '../types/mcp.ts';
import pick from '../utils/pick.ts';
import { z } from 'zod';

// Schema for search result item
const searchResultSchema = z.object({
    id: z.string(),
    title: z.string(),
    url: z.string(),
    description: z.string(),
    domain: z.string(),
    publishedAt: z.string(),
    language: z.string(),
    fileType: z.string(),
    thumbnail: z.string(),
    snippet: z.string(),
    relevanceScore: z.number()
});

// Schema for search response
const searchResponseSchema = z.object({
    results: z.array(searchResultSchema),
    totalCount: z.number(),
    currentPage: z.number(),
    totalPages: z.number(),
    query: z.string(),
    timeTaken: z.number(),
    suggestions: z.array(z.string()),
    hasNextPage: z.boolean()
});

// Schema for search suggestions
const searchSuggestionSchema = z.object({
    query: z.string(),
    count: z.number()
});

// Schema for search history item
const searchHistorySchema = z.object({
    id: z.string(),
    query: z.string(),
    resultsCount: z.number(),
    timestamp: z.string(),
    userId: z.number()
});

// Schema for saved search item
const savedSearchSchema = z.object({
    id: z.string(),
    name: z.string(),
    query: z.any(), // JSON object
    createdAt: z.string(),
    lastUsed: z.string(),
    isFavorite: z.boolean(),
    userId: z.number()
});

const performSearchTool: MCPTool = {
    id: 'search_perform',
    name: 'Perform Search',
    description: 'Perform a search with filters and pagination',
    inputSchema: z.object({
        q: z.string().min(1).max(500),
        userId: z.number().int(),
        page: z.number().int().min(1).optional().default(1),
        dateFrom: z.string().optional(),
        dateTo: z.string().optional(),
        fileType: z.enum(['html', 'pdf', 'doc', 'ppt', 'xls', 'txt', 'image']).optional(),
        language: z.string().length(2).optional(),
        domain: z.string().optional(),
        safeSearch: z.boolean().optional().default(true),
        sortBy: z.enum(['relevance', 'date']).optional().default('relevance'),
        sortOrder: z.enum(['asc', 'desc']).optional().default('desc')
    }),
    outputSchema: searchResponseSchema,
    fn: async (inputs: {
        q: string;
        userId: number;
        page?: number;
        dateFrom?: string;
        dateTo?: string;
        fileType?: string;
        language?: string;
        domain?: string;
        safeSearch?: boolean;
        sortBy?: string;
        sortOrder?: string;
    }) => {
        const filters = pick(inputs, [
            'q',
            'page',
            'dateFrom',
            'dateTo',
            'fileType',
            'language',
            'domain',
            'safeSearch',
            'sortBy',
            'sortOrder'
        ]);
        const result = await searchService.performSearch(filters as any, inputs.userId);
        return result;
    }
};

const getSearchSuggestionsTool: MCPTool = {
    id: 'search_get_suggestions',
    name: 'Get Search Suggestions',
    description: 'Get search query suggestions based on input',
    inputSchema: z.object({
        q: z.string().min(1).max(100)
    }),
    outputSchema: z.object({
        suggestions: z.array(searchSuggestionSchema)
    }),
    fn: (inputs: { q: string }) => {
        const suggestions = searchService.getSearchSuggestions(inputs.q);
        return { suggestions };
    }
};

const getUserSearchHistoryTool: MCPTool = {
    id: 'search_get_user_history',
    name: 'Get User Search History',
    description: 'Get the search history for a specific user',
    inputSchema: z.object({
        userId: z.number().int()
    }),
    outputSchema: z.object({
        history: z.array(searchHistorySchema)
    }),
    fn: async (inputs: { userId: number }) => {
        const history = await searchService.getUserSearchHistory(inputs.userId);
        return { history };
    }
};

const addToSearchHistoryTool: MCPTool = {
    id: 'search_add_to_history',
    name: 'Add to Search History',
    description: "Add a search query to user's search history",
    inputSchema: z.object({
        userId: z.number().int(),
        query: z.string().min(1).max(500),
        resultsCount: z.number().int().min(0)
    }),
    outputSchema: searchHistorySchema,
    fn: async (inputs: { userId: number; query: string; resultsCount: number }) => {
        const result = await searchService.saveSearchHistory(inputs.userId, inputs.query, inputs.resultsCount);
        return result;
    }
};

const clearSearchHistoryTool: MCPTool = {
    id: 'search_clear_history',
    name: 'Clear Search History',
    description: 'Clear all search history for a user',
    inputSchema: z.object({
        userId: z.number().int()
    }),
    outputSchema: z.object({
        success: z.boolean()
    }),
    fn: async (inputs: { userId: number }) => {
        await searchService.clearUserSearchHistory(inputs.userId);
        return { success: true };
    }
};

const getUserSavedSearchesTool: MCPTool = {
    id: 'search_get_user_saved',
    name: 'Get User Saved Searches',
    description: 'Get all saved searches for a specific user',
    inputSchema: z.object({
        userId: z.number().int()
    }),
    outputSchema: z.object({
        savedSearches: z.array(savedSearchSchema)
    }),
    fn: async (inputs: { userId: number }) => {
        const savedSearches = await searchService.getUserSavedSearches(inputs.userId);
        return { savedSearches };
    }
};

const saveSearchTool: MCPTool = {
    id: 'search_save',
    name: 'Save Search',
    description: 'Save a search query for future use',
    inputSchema: z.object({
        userId: z.number().int(),
        name: z.string().min(1).max(100),
        query: z.object({
            q: z.string(),
            filters: z.object({}).optional()
        })
    }),
    outputSchema: savedSearchSchema,
    fn: async (inputs: { userId: number; name: string; query: object }) => {
        const result = await searchService.saveSearch(inputs.userId, inputs.name, inputs.query);
        return result;
    }
};

const updateSavedSearchTool: MCPTool = {
    id: 'search_update_saved',
    name: 'Update Saved Search',
    description: 'Update a saved search (name or favorite status)',
    inputSchema: z.object({
        userId: z.number().int(),
        searchId: z.string(),
        name: z.string().min(1).max(100).optional(),
        isFavorite: z.boolean().optional()
    }),
    outputSchema: savedSearchSchema,
    fn: async (inputs: { userId: number; searchId: string; name?: string; isFavorite?: boolean }) => {
        const updateData = pick(inputs, ['name', 'isFavorite']);
        const result = await searchService.updateSavedSearch(inputs.userId, inputs.searchId, updateData);
        return result;
    }
};

const deleteSavedSearchTool: MCPTool = {
    id: 'search_delete_saved',
    name: 'Delete Saved Search',
    description: 'Delete a saved search by ID',
    inputSchema: z.object({
        userId: z.number().int(),
        searchId: z.string()
    }),
    outputSchema: z.object({
        success: z.boolean()
    }),
    fn: async (inputs: { userId: number; searchId: string }) => {
        await searchService.deleteSavedSearch(inputs.userId, inputs.searchId);
        return { success: true };
    }
};

export const searchTools: MCPTool[] = [
    performSearchTool,
    getSearchSuggestionsTool,
    getUserSearchHistoryTool,
    addToSearchHistoryTool,
    clearSearchHistoryTool,
    getUserSavedSearchesTool,
    saveSearchTool,
    updateSavedSearchTool,
    deleteSavedSearchTool
];
