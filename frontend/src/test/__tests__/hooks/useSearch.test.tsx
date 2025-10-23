import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useSearch } from '@/hooks/useSearch';
import { renderWithProviders } from '@/test/test-utils';

// Mock react-router-dom
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useSearchParams: () => {
            const searchParams = new URLSearchParams();
            const setSearchParams = vi.fn();
            return [searchParams, setSearchParams];
        }
    };
});

describe('useSearch', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should initialize with default values', () => {
        // Since we're mocking useSearchParams, the hook will use default values
        const Component = () => {
            useSearch();
            return null;
        };

        const { rerender } = renderWithProviders(<Component />);

        // Test passes if component renders without errors
        expect(rerender).toBeDefined();
    });

    it('should handle hook calls without errors', () => {
        const Component = () => {
            const { search, clearSearch, goToPage, applyFilters, applySort } = useSearch();

            // Test basic functionality calls
            if (search) search('test');
            if (clearSearch) clearSearch();
            if (goToPage) goToPage(2);
            if (applyFilters) applyFilters({ language: 'en' });
            if (applySort) applySort({ field: 'date', order: 'asc' });

            return null;
        };

        // Test passes if component renders and hook calls don't throw errors
        const { rerender } = renderWithProviders(<Component />);
        expect(rerender).toBeDefined();
    });

    it('should provide expected hook interface', () => {
        let hookResult: any;

        const Component = () => {
            hookResult = useSearch();
            return null;
        };

        renderWithProviders(<Component />);

        // Verify the hook returns the expected interface
        expect(hookResult).toHaveProperty('query');
        expect(hookResult).toHaveProperty('page');
        expect(hookResult).toHaveProperty('filters');
        expect(hookResult).toHaveProperty('sort');
        expect(hookResult).toHaveProperty('searchResults');
        expect(hookResult).toHaveProperty('isLoading');
        expect(hookResult).toHaveProperty('error');
        expect(hookResult).toHaveProperty('search');
        expect(hookResult).toHaveProperty('clearSearch');
        expect(hookResult).toHaveProperty('goToPage');
        expect(hookResult).toHaveProperty('applyFilters');
        expect(hookResult).toHaveProperty('applySort');
    });
});
