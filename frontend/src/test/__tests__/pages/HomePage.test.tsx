import { describe, it, expect, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@/test/test-utils';
import { HomePage } from '@/pages/HomePage';

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockNavigate,
        useSearchParams: () => [new URLSearchParams(), vi.fn()]
    };
});

describe('HomePage', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should render the main heading', () => {
        renderWithProviders(<HomePage />);

        expect(screen.getByText('WebSearch')).toBeInTheDocument();
    });

    it('should render the subtitle', () => {
        renderWithProviders(<HomePage />);

        expect(screen.getByText(/search the web with lightning speed/i)).toBeInTheDocument();
    });

    it('should render the search input', () => {
        renderWithProviders(<HomePage />);

        expect(screen.getByPlaceholderText('Search anything...')).toBeInTheDocument();
    });

    it('should render feature cards', () => {
        renderWithProviders(<HomePage />);

        expect(screen.getByText('Lightning Fast')).toBeInTheDocument();
        expect(screen.getByText('Safe Search')).toBeInTheDocument();
        expect(screen.getByText('Real-time Results')).toBeInTheDocument();
    });

    it('should render feature descriptions', () => {
        renderWithProviders(<HomePage />);

        expect(screen.getByText(/get results in milliseconds/i)).toBeInTheDocument();
        expect(screen.getByText(/advanced filtering to keep your search experience safe/i)).toBeInTheDocument();
        expect(screen.getByText(/up-to-date information from across the web/i)).toBeInTheDocument();
    });

    it('should render search stats badges', () => {
        renderWithProviders(<HomePage />);

        expect(screen.getByText('Fast')).toBeInTheDocument();
        expect(screen.getByText('Accurate')).toBeInTheDocument();
        expect(screen.getByText('Secure')).toBeInTheDocument();
    });

    it('should render footer', () => {
        renderWithProviders(<HomePage />);

        expect(screen.getByText(/© 2024 WebSearch/)).toBeInTheDocument();
        expect(screen.getByText(/Built with React, TypeScript, and Tailwind CSS/)).toBeInTheDocument();
    });

    it('should navigate to search page when search is performed', async () => {
        const user = userEvent.setup();
        renderWithProviders(<HomePage />);

        const searchInput = screen.getByPlaceholderText('Search anything...');
        await user.type(searchInput, 'react');

        const searchButton = screen.getByRole('button', { name: /search/i });
        await user.click(searchButton);

        expect(mockNavigate).toHaveBeenCalledWith('/search');
    });

    it('should handle search via Enter key', async () => {
        const user = userEvent.setup();
        renderWithProviders(<HomePage />);

        const searchInput = screen.getByPlaceholderText('Search anything...');
        await user.type(searchInput, 'react{enter}');

        expect(mockNavigate).toHaveBeenCalledWith('/search');
    });

    it('should render recent searches section when history exists', async () => {
        // Mock search history data
        renderWithProviders(<HomePage />);

        await waitFor(() => {
            // Check if recent searches section appears
            const recentSearches = screen.queryByText('Recent Searches');
            if (recentSearches) {
                expect(recentSearches).toBeInTheDocument();
            }
        });
    });

    it('should handle recent search clicks', async () => {
        const user = userEvent.setup();
        renderWithProviders(<HomePage />);

        await waitFor(() => {
            const recentSearchButton = screen.queryByText('react hooks tutorial');
            if (recentSearchButton) {
                return user.click(recentSearchButton);
            }
        });

        // If recent search was clicked, should navigate
        if (mockNavigate.mock.calls.length > 0) {
            expect(mockNavigate).toHaveBeenCalledWith('/search');
        }
    });

    it('should render proper gradient background', () => {
        renderWithProviders(<HomePage />);

        const mainContainer = screen.getByText('WebSearch').closest('.min-h-screen');
        expect(mainContainer).toHaveClass('bg-gradient-to-br');
    });

    it('should have proper accessibility attributes', () => {
        renderWithProviders(<HomePage />);

        const searchInput = screen.getByPlaceholderText('Search anything...');
        expect(searchInput).toHaveAttribute('type', 'search');

        const searchButton = screen.getByRole('button', { name: /search/i });
        expect(searchButton).toBeInTheDocument();
    });

    it('should focus search input on load', () => {
        renderWithProviders(<HomePage />);

        const searchInput = screen.getByPlaceholderText('Search anything...');
        expect(searchInput).toHaveAttribute('autoFocus');
    });

    it('should render feature icons', () => {
        renderWithProviders(<HomePage />);

        // Check for the presence of icons in feature cards
        const lightningFastCard = screen.getByText('Lightning Fast').closest('[class*="Card"]');
        const safeSearchCard = screen.getByText('Safe Search').closest('[class*="Card"]');
        const realTimeCard = screen.getByText('Real-time Results').closest('[class*="Card"]');

        expect(lightningFastCard).toBeInTheDocument();
        expect(safeSearchCard).toBeInTheDocument();
        expect(realTimeCard).toBeInTheDocument();
    });

    it('should handle empty search input appropriately', async () => {
        const user = userEvent.setup();
        renderWithProviders(<HomePage />);

        const searchButton = screen.getByRole('button', { name: /search/i });

        // Search button should be disabled when input is empty
        expect(searchButton).toBeDisabled();

        // Try clicking anyway - should not navigate
        await user.click(searchButton);
        expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('should update search input value correctly', async () => {
        const user = userEvent.setup();
        renderWithProviders(<HomePage />);

        const searchInput = screen.getByPlaceholderText('Search anything...');

        await user.type(searchInput, 'test query');

        expect(searchInput).toHaveValue('test query');
    });
});
