export interface SearchQuery {
    q: string;
    page: number;
    filters: SearchFilters;
    sort: SortOption;
}

export interface SearchFilters {
    dateRange?: DateRange;
    fileType?: string[];
    language?: string;
    domain?: string[];
    safeSearch?: boolean;
}

export interface DateRange {
    from: Date;
    to: Date;
}

export interface SearchResult {
    id: string;
    title: string;
    url: string;
    description: string;
    domain: string;
    publishedAt: string;
    language?: string;
    fileType?: string;
    thumbnail?: string;
    snippet: string;
    relevanceScore: number;
}

export interface SearchResponse {
    results: SearchResult[];
    totalCount: number;
    currentPage: number;
    totalPages: number;
    query: string;
    timeTaken: number;
    suggestions: string[];
    hasNextPage: boolean;
}

export interface SearchMeta {
    totalCount: number;
    timeTaken: number;
    currentPage: number;
    totalPages: number;
    hasNextPage: boolean;
}

export interface SortOption {
    field: 'relevance' | 'date' | 'popularity';
    order: 'asc' | 'desc';
}

export interface SearchSuggestion {
    query: string;
    count: number;
}

export interface AdvancedQuery {
    allWords?: string;
    exactPhrase?: string;
    anyWords?: string;
    excludeWords?: string;
    site?: string;
    fileType?: string;
    dateRange?: DateRange;
    language?: string;
    region?: string;
}

export interface SavedSearch {
    id: string;
    name: string;
    query: SearchQuery;
    createdAt: string;
    lastUsed: string;
    isFavorite: boolean;
}

export interface FilterCondition {
    field: string;
    operator: 'equals' | 'contains' | 'startsWith' | 'in';
    value: string | string[];
}

export interface SearchHistoryItem {
    id: string;
    query: string;
    timestamp: string;
    resultsCount: number;
}

export interface CreateSearchInput {
    query: string;
    filters?: Partial<SearchFilters>;
    sort?: Partial<SortOption>;
}

export interface UpdateSavedSearchInput {
    name?: string;
    isFavorite?: boolean;
}
