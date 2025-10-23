import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { searchService } from '@/services/searchService';

export const useSearchHistory = () => {
    const queryClient = useQueryClient();

    // Get search history
    const {
        data: history,
        isLoading,
        error
    } = useQuery({
        queryKey: ['searchHistory'],
        queryFn: () => searchService.getSearchHistory(),
        staleTime: 2 * 60 * 1000 // 2 minutes
    });

    // Clear search history
    const clearHistoryMutation = useMutation({
        mutationFn: () => searchService.clearSearchHistory(),
        onSuccess: () => {
            queryClient.setQueryData(['searchHistory'], []);
            queryClient.invalidateQueries({ queryKey: ['searchHistory'] });
        }
    });

    return {
        history: history || [],
        isLoading,
        error,
        clearHistory: clearHistoryMutation.mutate,
        isClearingHistory: clearHistoryMutation.isPending
    };
};
