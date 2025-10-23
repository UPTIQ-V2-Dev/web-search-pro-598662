import { useQuery } from '@tanstack/react-query';
import { searchService } from '@/services/searchService';
import { useDebounce } from './useDebounce';

export const useSuggestions = (query: string, delay: number = 300) => {
    const debouncedQuery = useDebounce(query, delay);

    const {
        data: suggestions,
        isLoading,
        error
    } = useQuery({
        queryKey: ['suggestions', debouncedQuery],
        queryFn: () => searchService.getSuggestions(debouncedQuery),
        enabled: debouncedQuery.length > 0,
        staleTime: 5 * 60 * 1000 // 5 minutes
    });

    return {
        suggestions: suggestions || [],
        isLoading,
        error,
        query: debouncedQuery
    };
};
