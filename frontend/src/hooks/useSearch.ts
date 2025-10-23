import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { searchService } from '@/services/searchService';
import type { CreateSearchInput, SearchFilters, SortOption } from '@/types/search';

export const useSearch = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const queryClient = useQueryClient();

    const query = searchParams.get('q') || '';
    const page = parseInt(searchParams.get('page') || '1', 10);

    // Parse filters from URL
    const filters: SearchFilters = {
        language: searchParams.get('lang') || undefined,
        safeSearch: searchParams.get('safe') === 'true',
        fileType: searchParams.get('type')?.split(',').filter(Boolean) || [],
        domain: searchParams.get('site')?.split(',').filter(Boolean) || []
    };

    // Parse sort from URL
    const sort: SortOption = {
        field: (searchParams.get('sort') as SortOption['field']) || 'relevance',
        order: (searchParams.get('order') as SortOption['order']) || 'desc'
    };

    // Search query
    const {
        data: searchResults,
        isLoading,
        error,
        isFetching
    } = useQuery({
        queryKey: ['search', query, page, filters, sort],
        queryFn: () => searchService.search({ query, page, filters, sort }),
        enabled: query.length > 0,
        staleTime: 5 * 60 * 1000 // 5 minutes
    });

    // Search mutation for immediate searches
    const searchMutation = useMutation({
        mutationFn: (searchInput: CreateSearchInput & { page?: number }) => searchService.search(searchInput),
        onSuccess: data => {
            // Update cache
            queryClient.setQueryData(['search', data.query, page, filters, sort], data);

            // Add to search history
            searchService.addToSearchHistory(data.query, data.totalCount);
        }
    });

    // Update URL with search parameters
    const updateSearchParams = (newParams: {
        query?: string;
        page?: number;
        filters?: Partial<SearchFilters>;
        sort?: Partial<SortOption>;
    }) => {
        const params = new URLSearchParams(searchParams);

        if (newParams.query !== undefined) {
            if (newParams.query) {
                params.set('q', newParams.query);
            } else {
                params.delete('q');
            }
        }

        if (newParams.page !== undefined) {
            if (newParams.page > 1) {
                params.set('page', String(newParams.page));
            } else {
                params.delete('page');
            }
        }

        if (newParams.filters) {
            if (newParams.filters.language) {
                params.set('lang', newParams.filters.language);
            } else if (newParams.filters.language === null) {
                params.delete('lang');
            }

            if (newParams.filters.safeSearch !== undefined) {
                params.set('safe', String(newParams.filters.safeSearch));
            }

            if (newParams.filters.fileType?.length) {
                params.set('type', newParams.filters.fileType.join(','));
            } else if (newParams.filters.fileType !== undefined) {
                params.delete('type');
            }

            if (newParams.filters.domain?.length) {
                params.set('site', newParams.filters.domain.join(','));
            } else if (newParams.filters.domain !== undefined) {
                params.delete('site');
            }
        }

        if (newParams.sort) {
            if (newParams.sort.field && newParams.sort.field !== 'relevance') {
                params.set('sort', newParams.sort.field);
            } else if (newParams.sort.field === 'relevance') {
                params.delete('sort');
            }

            if (newParams.sort.order && newParams.sort.order !== 'desc') {
                params.set('order', newParams.sort.order);
            } else if (newParams.sort.order === 'desc') {
                params.delete('order');
            }
        }

        setSearchParams(params);
    };

    // Search function
    const search = (
        newQuery: string,
        options?: {
            filters?: Partial<SearchFilters>;
            sort?: Partial<SortOption>;
            page?: number;
        }
    ) => {
        updateSearchParams({
            query: newQuery,
            page: options?.page || 1,
            filters: options?.filters,
            sort: options?.sort
        });
    };

    // Clear search
    const clearSearch = () => {
        setSearchParams(new URLSearchParams());
    };

    // Go to page
    const goToPage = (newPage: number) => {
        updateSearchParams({ page: newPage });
    };

    // Apply filters
    const applyFilters = (newFilters: Partial<SearchFilters>) => {
        updateSearchParams({
            filters: { ...filters, ...newFilters },
            page: 1
        });
    };

    // Apply sort
    const applySort = (newSort: Partial<SortOption>) => {
        updateSearchParams({
            sort: { ...sort, ...newSort },
            page: 1
        });
    };

    return {
        // State
        query,
        page,
        filters,
        sort,

        // Data
        searchResults,
        isLoading: isLoading || searchMutation.isPending,
        error: error || searchMutation.error,
        isFetching,

        // Actions
        search,
        clearSearch,
        goToPage,
        applyFilters,
        applySort,
        updateSearchParams,

        // Mutation
        searchMutation
    };
};
