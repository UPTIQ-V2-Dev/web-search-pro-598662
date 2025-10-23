import { useNavigate } from 'react-router-dom';
import { Search, Zap, Shield, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SearchInput } from '@/components/search/SearchInput';
import { useSearch } from '@/hooks/useSearch';
import { useSearchHistory } from '@/hooks/useSearchHistory';
import { useState } from 'react';

export const HomePage = () => {
    const navigate = useNavigate();
    const { search } = useSearch();
    const { history } = useSearchHistory();
    const [searchQuery, setSearchQuery] = useState('');

    const handleSearch = (query: string) => {
        search(query);
        navigate('/search');
    };

    const recentSearches = history?.slice(0, 6) || [];

    const features = [
        {
            icon: <Zap className='h-6 w-6 text-yellow-500' />,
            title: 'Lightning Fast',
            description: 'Get results in milliseconds with our optimized search engine'
        },
        {
            icon: <Shield className='h-6 w-6 text-green-500' />,
            title: 'Safe Search',
            description: 'Advanced filtering to keep your search experience safe and clean'
        },
        {
            icon: <Clock className='h-6 w-6 text-blue-500' />,
            title: 'Real-time Results',
            description: 'Up-to-date information from across the web, indexed in real-time'
        }
    ];

    return (
        <div className='min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900'>
            {/* Hero Section */}
            <div className='container mx-auto px-4 pt-16 pb-8'>
                <div className='text-center max-w-4xl mx-auto'>
                    {/* Logo and Title */}
                    <div className='flex items-center justify-center gap-3 mb-6'>
                        <div className='p-3 bg-primary rounded-full'>
                            <Search className='h-8 w-8 text-primary-foreground' />
                        </div>
                        <h1 className='text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent'>
                            WebSearch
                        </h1>
                    </div>

                    {/* Subtitle */}
                    <p className='text-xl text-muted-foreground mb-12 max-w-2xl mx-auto'>
                        Search the web with lightning speed and precision. Find exactly what you're looking for with our
                        advanced search technology.
                    </p>

                    {/* Search Input */}
                    <div className='max-w-2xl mx-auto mb-8'>
                        <SearchInput
                            value={searchQuery}
                            onChange={setSearchQuery}
                            onSearch={handleSearch}
                            placeholder='Search anything...'
                            className='shadow-lg'
                            autoFocus
                        />
                    </div>

                    {/* Search Stats */}
                    <div className='flex items-center justify-center gap-8 text-sm text-muted-foreground mb-16'>
                        <div className='flex items-center gap-2'>
                            <Badge variant='outline'>Fast</Badge>
                            <span>Sub-second results</span>
                        </div>
                        <div className='flex items-center gap-2'>
                            <Badge variant='outline'>Accurate</Badge>
                            <span>Relevant results</span>
                        </div>
                        <div className='flex items-center gap-2'>
                            <Badge variant='outline'>Secure</Badge>
                            <span>Safe browsing</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Features Section */}
            <div className='container mx-auto px-4 py-8'>
                <div className='max-w-6xl mx-auto'>
                    <h2 className='text-3xl font-bold text-center mb-12'>Why Choose WebSearch?</h2>

                    <div className='grid md:grid-cols-3 gap-8 mb-16'>
                        {features.map((feature, index) => (
                            <Card
                                key={index}
                                className='text-center border-0 shadow-lg bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm'
                            >
                                <CardContent className='p-8'>
                                    <div className='flex justify-center mb-4'>{feature.icon}</div>
                                    <h3 className='text-xl font-semibold mb-3'>{feature.title}</h3>
                                    <p className='text-muted-foreground'>{feature.description}</p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent Searches */}
            {recentSearches.length > 0 && (
                <div className='container mx-auto px-4 py-8'>
                    <div className='max-w-4xl mx-auto'>
                        <Card className='border-0 shadow-lg bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm'>
                            <CardContent className='p-8'>
                                <div className='flex items-center gap-2 mb-6'>
                                    <Clock className='h-5 w-5 text-muted-foreground' />
                                    <h3 className='text-xl font-semibold'>Recent Searches</h3>
                                </div>

                                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3'>
                                    {recentSearches.map(item => (
                                        <button
                                            key={item.id}
                                            onClick={() => handleSearch(item.query)}
                                            className='text-left p-3 rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors border border-border/50'
                                        >
                                            <div className='font-medium text-sm truncate mb-1'>{item.query}</div>
                                            <div className='text-xs text-muted-foreground'>
                                                {item.resultsCount.toLocaleString()} results
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            )}

            {/* Footer */}
            <footer className='border-t mt-16'>
                <div className='container mx-auto px-4 py-8'>
                    <div className='text-center text-sm text-muted-foreground'>
                        <p>© 2024 WebSearch. Built with React, TypeScript, and Tailwind CSS.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};
