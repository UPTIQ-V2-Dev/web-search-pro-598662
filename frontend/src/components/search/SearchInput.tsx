import { useState, useRef, useEffect } from 'react';
import { Search, X, Clock, TrendingUp } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useSuggestions } from '@/hooks/useSuggestions';
import { useSearchHistory } from '@/hooks/useSearchHistory';
import { cn } from '@/lib/utils';

interface SearchInputProps {
    value: string;
    onChange: (value: string) => void;
    onSearch: (query: string) => void;
    placeholder?: string;
    className?: string;
    showSuggestions?: boolean;
    showHistory?: boolean;
    autoFocus?: boolean;
}

export const SearchInput = ({
    value,
    onChange,
    onSearch,
    placeholder = 'Search the web...',
    className,
    showSuggestions = true,
    showHistory = true,
    autoFocus = false
}: SearchInputProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const inputRef = useRef<HTMLInputElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const { suggestions, isLoading: suggestionsLoading } = useSuggestions(value, 300);
    const { history } = useSearchHistory();

    const recentSearches = history?.slice(0, 5) || [];
    const filteredSuggestions = suggestions.filter(s => s.query.toLowerCase() !== value.toLowerCase()).slice(0, 5);

    const allItems = [
        ...recentSearches.map(item => ({ type: 'history' as const, query: item.query })),
        ...filteredSuggestions.map(item => ({ type: 'suggestion' as const, query: item.query }))
    ];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (value.trim()) {
            onSearch(value.trim());
            setIsOpen(false);
            inputRef.current?.blur();
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;
        onChange(newValue);
        setSelectedIndex(-1);
        setIsOpen(newValue.length > 0 || recentSearches.length > 0);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (!isOpen) return;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setSelectedIndex(prev => Math.min(prev + 1, allItems.length - 1));
                break;
            case 'ArrowUp':
                e.preventDefault();
                setSelectedIndex(prev => Math.max(prev - 1, -1));
                break;
            case 'Enter':
                e.preventDefault();
                if (selectedIndex >= 0 && allItems[selectedIndex]) {
                    const selectedItem = allItems[selectedIndex];
                    onChange(selectedItem.query);
                    onSearch(selectedItem.query);
                    setIsOpen(false);
                    inputRef.current?.blur();
                } else if (value.trim()) {
                    handleSubmit(e);
                }
                break;
            case 'Escape':
                setIsOpen(false);
                setSelectedIndex(-1);
                inputRef.current?.blur();
                break;
        }
    };

    const handleSuggestionClick = (query: string) => {
        onChange(query);
        onSearch(query);
        setIsOpen(false);
    };

    const clearInput = () => {
        onChange('');
        setIsOpen(recentSearches.length > 0);
        inputRef.current?.focus();
    };

    const handleFocus = () => {
        setIsOpen(value.length > 0 || recentSearches.length > 0);
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
                setSelectedIndex(-1);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const shouldShowDropdown =
        isOpen &&
        ((showSuggestions && filteredSuggestions.length > 0) ||
            (showHistory && recentSearches.length > 0 && value.length === 0) ||
            suggestionsLoading);

    return (
        <div
            ref={containerRef}
            className={cn('relative w-full', className)}
        >
            <form
                onSubmit={handleSubmit}
                className='relative'
            >
                <div className='relative'>
                    <Search className='absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
                    <Input
                        ref={inputRef}
                        type='search'
                        value={value}
                        onChange={handleInputChange}
                        onKeyDown={handleKeyDown}
                        onFocus={handleFocus}
                        placeholder={placeholder}
                        autoFocus={autoFocus}
                        className='pl-10 pr-20 h-12 text-base'
                    />
                    {value && (
                        <Button
                            type='button'
                            variant='ghost'
                            size='sm'
                            onClick={clearInput}
                            className='absolute right-12 top-1/2 -translate-y-1/2 h-8 w-8 p-0 hover:bg-transparent'
                        >
                            <X className='h-4 w-4' />
                        </Button>
                    )}
                    <Button
                        type='submit'
                        size='sm'
                        className='absolute right-2 top-1/2 -translate-y-1/2 h-8 px-3'
                        disabled={!value.trim()}
                    >
                        Search
                    </Button>
                </div>
            </form>

            {shouldShowDropdown && (
                <div className='absolute top-full left-0 right-0 z-50 mt-1 bg-popover border rounded-md shadow-lg max-h-80 overflow-y-auto'>
                    {suggestionsLoading && (
                        <div className='px-3 py-2 text-sm text-muted-foreground'>Loading suggestions...</div>
                    )}

                    {showHistory && recentSearches.length > 0 && value.length === 0 && (
                        <>
                            <div className='px-3 py-2 text-xs font-medium text-muted-foreground border-b'>
                                Recent searches
                            </div>
                            {recentSearches.map((item, index) => (
                                <button
                                    key={`history-${item.id}`}
                                    type='button'
                                    onClick={() => handleSuggestionClick(item.query)}
                                    className={cn(
                                        'w-full px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground flex items-center gap-2',
                                        selectedIndex === index && 'bg-accent text-accent-foreground'
                                    )}
                                >
                                    <Clock className='h-4 w-4 text-muted-foreground' />
                                    {item.query}
                                </button>
                            ))}
                        </>
                    )}

                    {showSuggestions && filteredSuggestions.length > 0 && (
                        <>
                            {recentSearches.length > 0 && value.length === 0 && <div className='border-t' />}
                            {value.length > 0 && (
                                <div className='px-3 py-2 text-xs font-medium text-muted-foreground border-b'>
                                    Suggestions
                                </div>
                            )}
                            {filteredSuggestions.map((suggestion, index) => {
                                const adjustedIndex =
                                    recentSearches.length > 0 && value.length === 0
                                        ? index + recentSearches.length
                                        : index;

                                return (
                                    <button
                                        key={`suggestion-${suggestion.query}`}
                                        type='button'
                                        onClick={() => handleSuggestionClick(suggestion.query)}
                                        className={cn(
                                            'w-full px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground flex items-center gap-2',
                                            selectedIndex === adjustedIndex && 'bg-accent text-accent-foreground'
                                        )}
                                    >
                                        <TrendingUp className='h-4 w-4 text-muted-foreground' />
                                        {suggestion.query}
                                        <span className='ml-auto text-xs text-muted-foreground'>
                                            {suggestion.count?.toLocaleString()} results
                                        </span>
                                    </button>
                                );
                            })}
                        </>
                    )}

                    {!suggestionsLoading && allItems.length === 0 && value.length > 0 && (
                        <div className='px-3 py-2 text-sm text-muted-foreground'>No suggestions found</div>
                    )}
                </div>
            )}
        </div>
    );
};
