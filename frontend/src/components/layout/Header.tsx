import { Search, Settings, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useTheme } from 'next-themes';
import { SearchInput } from '@/components/search/SearchInput';
import { useSearch } from '@/hooks/useSearch';

interface HeaderProps {
    showSearchBar?: boolean;
    compact?: boolean;
}

export const Header = ({ showSearchBar = false, compact = false }: HeaderProps) => {
    const { theme, setTheme } = useTheme();
    const { query, search } = useSearch();

    const toggleTheme = () => {
        setTheme(theme === 'dark' ? 'light' : 'dark');
    };

    return (
        <header className='border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60'>
            <div className='container mx-auto px-4'>
                <div className={compact ? 'h-16' : 'h-20'}>
                    <div className='flex h-full items-center justify-between gap-4'>
                        {/* Logo */}
                        <Link
                            to='/'
                            className='flex items-center gap-2 font-bold text-xl'
                        >
                            <Search className='h-6 w-6 text-primary' />
                            WebSearch
                        </Link>

                        {/* Search bar for results page */}
                        {showSearchBar && (
                            <div className='flex-1 max-w-2xl mx-4'>
                                <SearchInput
                                    value={query}
                                    onChange={() => {}} // Controlled by useSearch
                                    onSearch={search}
                                    placeholder='Search...'
                                    showSuggestions={false}
                                    showHistory={false}
                                />
                            </div>
                        )}

                        {/* Navigation */}
                        <div className='flex items-center gap-2'>
                            <Button
                                variant='ghost'
                                size='sm'
                                asChild
                            >
                                <Link to='/advanced'>Advanced Search</Link>
                            </Button>

                            <Button
                                variant='ghost'
                                size='sm'
                                asChild
                            >
                                <Link to='/settings'>
                                    <Settings className='h-4 w-4' />
                                </Link>
                            </Button>

                            <Button
                                variant='ghost'
                                size='sm'
                                onClick={toggleTheme}
                            >
                                {theme === 'dark' ? <Sun className='h-4 w-4' /> : <Moon className='h-4 w-4' />}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};
