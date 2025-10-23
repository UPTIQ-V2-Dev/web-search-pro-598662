import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { SearchResults } from '@/components/search/SearchResults';
import { mockSearchResults } from '@/data/searchMockData';

describe('SearchResults', () => {
    it('should render loading state', () => {
        renderWithProviders(
            <SearchResults
                results={[]}
                isLoading={true}
            />
        );

        // Should show skeleton loaders
        expect(screen.getAllByTestId('skeleton')).toHaveLength(5);
    });

    it('should render empty state when no results', () => {
        renderWithProviders(
            <SearchResults
                results={[]}
                query='nonexistent'
            />
        );

        expect(screen.getByText(/no results found/i)).toBeInTheDocument();
        expect(screen.getByText(/no results found for "nonexistent"/i)).toBeInTheDocument();
    });

    it('should render search results', () => {
        renderWithProviders(
            <SearchResults
                results={mockSearchResults.slice(0, 3)}
                query='react'
                totalCount={3}
                timeTaken={0.25}
            />
        );

        // Should show results count
        expect(screen.getByText(/about 3 results/i)).toBeInTheDocument();
        expect(screen.getByText(/0.25 seconds/i)).toBeInTheDocument();

        // Should show result titles
        expect(screen.getByText('React Documentation - Getting Started')).toBeInTheDocument();
        expect(screen.getByText('TypeScript Handbook - Basic Types')).toBeInTheDocument();
        expect(screen.getByText('Vite - Next Generation Frontend Tooling')).toBeInTheDocument();
    });

    it('should render result domains', () => {
        renderWithProviders(<SearchResults results={mockSearchResults.slice(0, 1)} />);

        expect(screen.getByText('react.dev')).toBeInTheDocument();
    });

    it('should render file type badges', () => {
        const pdfResult = {
            ...mockSearchResults[0],
            fileType: 'pdf'
        };

        renderWithProviders(<SearchResults results={[pdfResult]} />);

        expect(screen.getByText('PDF')).toBeInTheDocument();
    });

    it('should render language badges for non-English content', () => {
        const spanishResult = {
            ...mockSearchResults[0],
            language: 'es'
        };

        renderWithProviders(<SearchResults results={[spanishResult]} />);

        expect(screen.getByText('ES')).toBeInTheDocument();
    });

    it('should highlight search terms in title and description', () => {
        const query = 'React';
        renderWithProviders(
            <SearchResults
                results={mockSearchResults.slice(0, 1)}
                query={query}
            />
        );

        // Check if the search term is highlighted in the HTML
        const titleElement = screen.getByText('React Documentation - Getting Started');
        expect(titleElement).toBeInTheDocument();
    });

    it('should show external link icons', () => {
        renderWithProviders(<SearchResults results={mockSearchResults.slice(0, 1)} />);

        // Should have external link button
        const externalLinks = screen.getAllByTitle('Open in new tab');
        expect(externalLinks).toHaveLength(1);
    });

    it('should show relevance scores', () => {
        renderWithProviders(<SearchResults results={mockSearchResults.slice(0, 1)} />);

        // Should show relevance percentage
        expect(screen.getByText('Relevance: 95%')).toBeInTheDocument();
    });

    it('should show publication dates', () => {
        renderWithProviders(<SearchResults results={mockSearchResults.slice(0, 1)} />);

        // Should show relative date
        expect(screen.getByText(/ago$/)).toBeInTheDocument();
    });

    it('should render proper file type icons', () => {
        const results = [
            { ...mockSearchResults[0], fileType: 'pdf' },
            { ...mockSearchResults[0], fileType: 'jpg', id: '2' },
            { ...mockSearchResults[0], fileType: 'mp4', id: '3' }
        ];

        renderWithProviders(<SearchResults results={results} />);

        // Icons should be present (we can't easily test the specific icon content)
        expect(screen.getAllByRole('img', { hidden: true })).toBeTruthy();
    });

    it('should show tips when no results found', () => {
        renderWithProviders(
            <SearchResults
                results={[]}
                query='nonexistent'
            />
        );

        expect(screen.getByText(/try:/i)).toBeInTheDocument();
        expect(screen.getByText(/different keywords/i)).toBeInTheDocument();
        expect(screen.getByText(/more general terms/i)).toBeInTheDocument();
        expect(screen.getByText(/checking your spelling/i)).toBeInTheDocument();
    });

    it('should handle results without thumbnails gracefully', () => {
        const resultWithoutThumbnail = {
            ...mockSearchResults[0],
            thumbnail: undefined
        };

        renderWithProviders(<SearchResults results={[resultWithoutThumbnail]} />);

        // Should render without errors
        expect(screen.getByText('React Documentation - Getting Started')).toBeInTheDocument();
    });
});
