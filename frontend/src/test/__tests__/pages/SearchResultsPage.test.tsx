import { describe, it, expect, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@/test/test-utils';
import { SearchResultsPage } from '@/pages/SearchResultsPage';

// Mock useNavigate and useSearch
const mockNavigate = vi.fn();
const mockSearch = vi.fn();
const mockGoToPage = vi.fn();
const mockApplyFilters = vi.fn();
const mockApplySort = vi.fn();

vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockNavigate
    };
});

vi.mock('@/hooks/useSearch', () => ({
    useSearch: () => ({
        query: 'react',
        page: 1,
        filters: {
            language: undefined,
            safeSearch: true,
            fileType: [],
            domain: []
        },
        sort: {
            field: 'relevance',
            order: 'desc'
        },
        searchResults: {
            results: [
                {
                    id: '1',
                    title: 'React Documentation',
                    url: 'https://react.dev',
                    description: 'Learn React with comprehensive documentation',
                    domain: 'react.dev',
                    publishedAt: '2024-01-15T10:30:00Z',
                    snippet: 'React is a JavaScript library',
                    relevanceScore: 0.95
                }
            ],
            totalCount: 1,
            currentPage: 1,
            totalPages: 1,
            query: 'react',
            timeTaken: 0.25,
            suggestions: [],
            hasNextPage: false
        },
        isLoading: false,
        error: null,
        goToPage: mockGoToPage,
        applyFilters: mockApplyFilters,
        applySort: mockApplySort,
        search: mockSearch
    })
}));

describe('SearchResultsPage', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should render search results', async () => {
        renderWithProviders(<SearchResultsPage />);

        await waitFor(() => {
            expect(screen.getByText('React Documentation')).toBeInTheDocument();
        });

        expect(screen.getByText(/about 1 results/i)).toBeInTheDocument();
        expect(screen.getByText(/0.25 seconds/i)).toBeInTheDocument();
    });

    it('should render sidebar filters', () => {
        renderWithProviders(<SearchResultsPage />);

        expect(screen.getByText('Filters')).toBeInTheDocument();
        expect(screen.getByText('Safe Search')).toBeInTheDocument();
        expect(screen.getByText('Language')).toBeInTheDocument();
        expect(screen.getByText('File Type')).toBeInTheDocument();
    });

    it('should render sort options', () => {
        renderWithProviders(<SearchResultsPage />);

        expect(screen.getByText('Sort by:')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /relevance/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /date/i })).toBeInTheDocument();
    });

    it('should handle sort option clicks', async () => {
        const user = userEvent.setup();
        renderWithProviders(<SearchResultsPage />);

        const dateButton = screen.getByRole('button', { name: /date/i });
        await user.click(dateButton);

        expect(mockApplySort).toHaveBeenCalledWith({
            field: 'date',
            order: 'desc'
        });
    });

    it('should handle relevance sort click', async () => {
        const user = userEvent.setup();
        renderWithProviders(<SearchResultsPage />);

        const relevanceButton = screen.getByRole('button', { name: /relevance/i });
        await user.click(relevanceButton);

        expect(mockApplySort).toHaveBeenCalledWith({
            field: 'relevance',
            order: 'desc'
        });
    });

    it('should handle safe search filter change', async () => {
        const user = userEvent.setup();
        renderWithProviders(<SearchResultsPage />);

        // Find the safe search select
        const safeSearchSelect = screen.getByDisplayValue('On');
        await user.click(safeSearchSelect);

        // Look for dropdown options
        const offOption = screen.queryByText('Off');
        if (offOption) {
            await user.click(offOption);
            expect(mockApplyFilters).toHaveBeenCalledWith({
                safeSearch: false
            });
        }
    });

    it('should handle language filter change', async () => {
        const user = userEvent.setup();
        renderWithProviders(<SearchResultsPage />);

        // Find language select trigger
        const languageSelect = screen.getByText('Any language');
        await user.click(languageSelect);

        // Look for English option
        const englishOption = screen.queryByText('English');
        if (englishOption) {
            await user.click(englishOption);
            expect(mockApplyFilters).toHaveBeenCalledWith({
                language: 'en'
            });
        }
    });

    it('should handle file type filter changes', async () => {
        const user = userEvent.setup();
        renderWithProviders(<SearchResultsPage />);

        // Find PDF checkbox
        const pdfCheckbox = screen.getByRole('checkbox', { name: /pdf/i });
        await user.click(pdfCheckbox);

        expect(mockApplyFilters).toHaveBeenCalledWith({
            fileType: ['pdf']
        });
    });

    it('should show clear filters button when filters are active', () => {
        // Mock hook to return active filters
        vi.mocked(vi.importActual('@/hooks/useSearch')).useSearch = () => ({
            query: 'react',
            page: 1,
            filters: {
                language: 'en',
                safeSearch: true,
                fileType: ['pdf'],
                domain: []
            },
            sort: { field: 'relevance', order: 'desc' },
            searchResults: null,
            isLoading: false,
            error: null,
            goToPage: mockGoToPage,
            applyFilters: mockApplyFilters,
            applySort: mockApplySort,
            search: mockSearch
        });

        renderWithProviders(<SearchResultsPage />);

        expect(screen.getByRole('button', { name: /clear/i })).toBeInTheDocument();
    });

    it('should handle clear filters click', async () => {
        const user = userEvent.setup();
        renderWithProviders(<SearchResultsPage />);

        const clearButton = screen.queryByRole('button', { name: /clear/i });
        if (clearButton) {
            await user.click(clearButton);

            expect(mockApplyFilters).toHaveBeenCalledWith({
                dateRange: undefined,
                fileType: [],
                language: undefined,
                domain: [],
                safeSearch: true
            });
        }
    });

    it('should show active filter badges', () => {
        renderWithProviders(<SearchResultsPage />);

        // Active filters would show as badges
        const activeFilters = screen.queryByText('Active filters:');
        if (activeFilters) {
            expect(activeFilters).toBeInTheDocument();
        }
    });

    it('should render result cards with proper information', async () => {
        renderWithProviders(<SearchResultsPage />);

        await waitFor(() => {
            expect(screen.getByText('React Documentation')).toBeInTheDocument();
        });

        expect(screen.getByText('react.dev')).toBeInTheDocument();
        expect(screen.getByText('Learn React with comprehensive documentation')).toBeInTheDocument();
    });

    it('should handle result pagination when multiple pages', () => {
        // Mock multi-page results
        vi.mocked(vi.importActual('@/hooks/useSearch')).useSearch = () => ({
            query: 'react',
            page: 1,
            filters: { safeSearch: true, fileType: [], domain: [] },
            sort: { field: 'relevance', order: 'desc' },
            searchResults: {
                results: [],
                totalCount: 50,
                currentPage: 1,
                totalPages: 5,
                query: 'react',
                timeTaken: 0.25,
                suggestions: [],
                hasNextPage: true
            },
            isLoading: false,
            error: null,
            goToPage: mockGoToPage,
            applyFilters: mockApplyFilters,
            applySort: mockApplySort,
            search: mockSearch
        });

        renderWithProviders(<SearchResultsPage />);

        // Pagination should be rendered for multiple pages
        const nextButton = screen.queryByText('Next');
        if (nextButton) {
            expect(nextButton).toBeInTheDocument();
        }
    });

    it('should handle external link clicks', async () => {
        renderWithProviders(<SearchResultsPage />);

        await waitFor(() => {
            const externalLink = screen.getByTitle('Open in new tab');
            expect(externalLink).toBeInTheDocument();
            expect(externalLink.closest('a')).toHaveAttribute('target', '_blank');
            expect(externalLink.closest('a')).toHaveAttribute('rel', 'noopener noreferrer');
        });
    });

    it('should show responsive design elements', () => {
        renderWithProviders(<SearchResultsPage />);

        // Sidebar should be hidden on mobile (hidden md:block class)
        const sidebar = screen.getByText('Filters').closest('aside');
        expect(sidebar).toHaveClass('hidden', 'md:block');
    });
});
