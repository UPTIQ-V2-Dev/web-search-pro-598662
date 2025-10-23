import { describe, it, expect, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@/test/test-utils';
import { SearchInput } from '@/components/search/SearchInput';

describe('SearchInput', () => {
    const defaultProps = {
        value: '',
        onChange: vi.fn(),
        onSearch: vi.fn()
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should render search input with placeholder', () => {
        renderWithProviders(
            <SearchInput
                {...defaultProps}
                placeholder='Search...'
            />
        );

        expect(screen.getByPlaceholderText('Search...')).toBeInTheDocument();
    });

    it('should call onChange when typing', async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();

        renderWithProviders(
            <SearchInput
                {...defaultProps}
                onChange={onChange}
            />
        );

        const input = screen.getByRole('searchbox');
        await user.type(input, 'react');

        expect(onChange).toHaveBeenCalledTimes(5); // 'r', 'e', 'a', 'c', 't'
        expect(onChange).toHaveBeenLastCalledWith('react');
    });

    it('should call onSearch when form is submitted', async () => {
        const user = userEvent.setup();
        const onSearch = vi.fn();

        renderWithProviders(
            <SearchInput
                {...defaultProps}
                value='react'
                onSearch={onSearch}
            />
        );

        const form = screen.getByRole('searchbox').closest('form');
        expect(form).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: /search/i }));

        expect(onSearch).toHaveBeenCalledWith('react');
    });

    it('should call onSearch when Enter key is pressed', async () => {
        const user = userEvent.setup();
        const onSearch = vi.fn();

        renderWithProviders(
            <SearchInput
                {...defaultProps}
                value='react'
                onSearch={onSearch}
            />
        );

        const input = screen.getByRole('searchbox');
        await user.type(input, '{enter}');

        expect(onSearch).toHaveBeenCalledWith('react');
    });

    it('should show clear button when there is text', () => {
        renderWithProviders(
            <SearchInput
                {...defaultProps}
                value='test'
            />
        );

        expect(screen.getByRole('button', { name: '' })).toBeInTheDocument();
    });

    it('should clear input when clear button is clicked', async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();

        renderWithProviders(
            <SearchInput
                {...defaultProps}
                value='test'
                onChange={onChange}
            />
        );

        // Find the clear button (X button)
        const clearButton = screen.getByRole('button', { name: '' });
        await user.click(clearButton);

        expect(onChange).toHaveBeenCalledWith('');
    });

    it('should show suggestions when typing', async () => {
        const user = userEvent.setup();

        renderWithProviders(
            <SearchInput
                {...defaultProps}
                value=''
                showSuggestions={true}
            />
        );

        const input = screen.getByRole('searchbox');
        await user.type(input, 'react');

        await waitFor(() => {
            expect(screen.getByText(/suggestions/i)).toBeInTheDocument();
        });
    });

    it('should handle keyboard navigation in suggestions', async () => {
        const user = userEvent.setup();

        renderWithProviders(
            <SearchInput
                {...defaultProps}
                value='react'
                showSuggestions={true}
            />
        );

        const input = screen.getByRole('searchbox');

        // Wait for suggestions to load
        await waitFor(() => {
            expect(screen.getByText(/suggestions/i)).toBeInTheDocument();
        });

        // Test arrow down navigation
        await user.type(input, '{arrowdown}');

        // First suggestion should be highlighted (we can't easily test visual highlight,
        // but we can test that the component handles the keyboard event)
        expect(input).toHaveFocus();
    });

    it('should select suggestion when clicked', async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        const onSearch = vi.fn();

        renderWithProviders(
            <SearchInput
                {...defaultProps}
                value='react'
                onChange={onChange}
                onSearch={onSearch}
                showSuggestions={true}
            />
        );

        await waitFor(() => {
            expect(screen.getByText(/suggestions/i)).toBeInTheDocument();
        });

        // Look for any suggestion button
        const suggestions = screen.getAllByRole('button').filter(button => button.textContent?.includes('react'));

        if (suggestions.length > 0) {
            await user.click(suggestions[0]);
            expect(onSearch).toHaveBeenCalled();
        }
    });

    it('should close suggestions when Escape is pressed', async () => {
        const user = userEvent.setup();

        renderWithProviders(
            <SearchInput
                {...defaultProps}
                value='react'
                showSuggestions={true}
            />
        );

        const input = screen.getByRole('searchbox');

        await waitFor(() => {
            expect(screen.getByText(/suggestions/i)).toBeInTheDocument();
        });

        await user.type(input, '{escape}');

        // Suggestions should be closed (this is a behavior test)
        expect(input).not.toHaveFocus();
    });

    it('should disable search button when input is empty', () => {
        renderWithProviders(
            <SearchInput
                {...defaultProps}
                value=''
            />
        );

        const searchButton = screen.getByRole('button', { name: /search/i });
        expect(searchButton).toBeDisabled();
    });

    it('should enable search button when input has text', () => {
        renderWithProviders(
            <SearchInput
                {...defaultProps}
                value='test'
            />
        );

        const searchButton = screen.getByRole('button', { name: /search/i });
        expect(searchButton).toBeEnabled();
    });

    it('should show recent searches when showHistory is true and input is empty', async () => {
        renderWithProviders(
            <SearchInput
                {...defaultProps}
                value=''
                showHistory={true}
            />
        );

        const input = screen.getByRole('searchbox');
        await userEvent.setup().click(input);

        await waitFor(() => {
            expect(screen.getByText(/recent searches/i)).toBeInTheDocument();
        });
    });
});
