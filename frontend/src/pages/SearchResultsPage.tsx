import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Filter, SortAsc, SortDesc, FileType, Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { SearchResults } from '@/components/search/SearchResults';
import { SearchPagination } from '@/components/search/SearchPagination';
import { useSearch } from '@/hooks/useSearch';
import type { SearchFilters, SortOption } from '@/types/search';

export const SearchResultsPage = () => {
    const navigate = useNavigate();
    const { query, page, filters, sort, searchResults, isLoading, error, goToPage, applyFilters, applySort } =
        useSearch();

    // Redirect to home if no query
    useEffect(() => {
        if (!query) {
            navigate('/');
        }
    }, [query, navigate]);

    const handleSortChange = (field: SortOption['field']) => {
        const newOrder = sort.field === field && sort.order === 'desc' ? 'asc' : 'desc';
        applySort({ field, order: newOrder });
    };

    const handleFilterChange = (key: keyof SearchFilters, value: any) => {
        applyFilters({ [key]: value });
    };

    const clearFilters = () => {
        applyFilters({
            dateRange: undefined,
            fileType: [],
            language: undefined,
            domain: [],
            safeSearch: true
        });
    };

    const hasActiveFilters = Boolean(
        filters.dateRange ||
            filters.fileType?.length ||
            filters.language ||
            filters.domain?.length ||
            filters.safeSearch === false
    );

    if (error) {
        return (
            <div className='container mx-auto px-4 py-8'>
                <div className='text-center py-12'>
                    <div className='text-6xl mb-4'>⚠️</div>
                    <h2 className='text-xl font-semibold mb-2'>Something went wrong</h2>
                    <p className='text-muted-foreground mb-4'>We couldn't complete your search. Please try again.</p>
                    <Button onClick={() => navigate('/')}>Back to Search</Button>
                </div>
            </div>
        );
    }

    return (
        <div className='container mx-auto px-4 py-6'>
            <div className='flex gap-6'>
                {/* Sidebar Filters */}
                <aside className='hidden md:block w-64 flex-shrink-0'>
                    <Card>
                        <CardContent className='p-4'>
                            <div className='flex items-center justify-between mb-4'>
                                <h3 className='font-semibold flex items-center gap-2'>
                                    <Filter className='h-4 w-4' />
                                    Filters
                                </h3>
                                {hasActiveFilters && (
                                    <Button
                                        variant='ghost'
                                        size='sm'
                                        onClick={clearFilters}
                                    >
                                        Clear
                                    </Button>
                                )}
                            </div>

                            <div className='space-y-6'>
                                {/* Safe Search */}
                                <div>
                                    <label className='text-sm font-medium mb-2 block'>Safe Search</label>
                                    <Select
                                        value={filters.safeSearch ? 'true' : 'false'}
                                        onValueChange={value => handleFilterChange('safeSearch', value === 'true')}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value='true'>On</SelectItem>
                                            <SelectItem value='false'>Off</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Language */}
                                <div>
                                    <label className='text-sm font-medium mb-2 block flex items-center gap-2'>
                                        <Languages className='h-4 w-4' />
                                        Language
                                    </label>
                                    <Select
                                        value={filters.language || ''}
                                        onValueChange={value => handleFilterChange('language', value || undefined)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder='Any language' />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value=''>Any language</SelectItem>
                                            <SelectItem value='en'>English</SelectItem>
                                            <SelectItem value='es'>Spanish</SelectItem>
                                            <SelectItem value='fr'>French</SelectItem>
                                            <SelectItem value='de'>German</SelectItem>
                                            <SelectItem value='zh'>Chinese</SelectItem>
                                            <SelectItem value='ja'>Japanese</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* File Type */}
                                <div>
                                    <label className='text-sm font-medium mb-2 block flex items-center gap-2'>
                                        <FileType className='h-4 w-4' />
                                        File Type
                                    </label>
                                    <div className='space-y-2'>
                                        {['pdf', 'doc', 'ppt', 'xls', 'txt'].map(type => (
                                            <label
                                                key={type}
                                                className='flex items-center gap-2 text-sm'
                                            >
                                                <input
                                                    type='checkbox'
                                                    checked={filters.fileType?.includes(type) || false}
                                                    onChange={e => {
                                                        const currentTypes = filters.fileType || [];
                                                        const newTypes = e.target.checked
                                                            ? [...currentTypes, type]
                                                            : currentTypes.filter(t => t !== type);
                                                        handleFilterChange('fileType', newTypes);
                                                    }}
                                                    className='rounded border-gray-300'
                                                />
                                                {type.toUpperCase()}
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </aside>

                {/* Main Content */}
                <div className='flex-1 min-w-0'>
                    {/* Toolbar */}
                    <div className='flex items-center justify-between mb-6'>
                        <div className='flex items-center gap-4'>
                            {/* Sort Options */}
                            <div className='flex items-center gap-2'>
                                <span className='text-sm text-muted-foreground'>Sort by:</span>
                                <div className='flex gap-1'>
                                    <Button
                                        variant={sort.field === 'relevance' ? 'default' : 'outline'}
                                        size='sm'
                                        onClick={() => handleSortChange('relevance')}
                                    >
                                        Relevance
                                        {sort.field === 'relevance' &&
                                            (sort.order === 'desc' ? (
                                                <SortDesc className='ml-1 h-3 w-3' />
                                            ) : (
                                                <SortAsc className='ml-1 h-3 w-3' />
                                            ))}
                                    </Button>
                                    <Button
                                        variant={sort.field === 'date' ? 'default' : 'outline'}
                                        size='sm'
                                        onClick={() => handleSortChange('date')}
                                    >
                                        Date
                                        {sort.field === 'date' &&
                                            (sort.order === 'desc' ? (
                                                <SortDesc className='ml-1 h-3 w-3' />
                                            ) : (
                                                <SortAsc className='ml-1 h-3 w-3' />
                                            ))}
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {/* Active Filters */}
                        {hasActiveFilters && (
                            <div className='flex items-center gap-2'>
                                <span className='text-xs text-muted-foreground'>Active filters:</span>
                                {filters.language && (
                                    <Badge
                                        variant='secondary'
                                        className='text-xs'
                                    >
                                        {filters.language.toUpperCase()}
                                    </Badge>
                                )}
                                {filters.fileType?.map(type => (
                                    <Badge
                                        key={type}
                                        variant='secondary'
                                        className='text-xs'
                                    >
                                        {type.toUpperCase()}
                                    </Badge>
                                ))}
                                {filters.safeSearch === false && (
                                    <Badge
                                        variant='secondary'
                                        className='text-xs'
                                    >
                                        Safe Search Off
                                    </Badge>
                                )}
                            </div>
                        )}
                    </div>

                    <Separator className='mb-6' />

                    {/* Search Results */}
                    <SearchResults
                        results={searchResults?.results || []}
                        isLoading={isLoading}
                        query={query}
                        totalCount={searchResults?.totalCount}
                        timeTaken={searchResults?.timeTaken}
                    />

                    {/* Pagination */}
                    {searchResults && searchResults.totalPages > 1 && (
                        <div className='mt-8'>
                            <SearchPagination
                                currentPage={page}
                                totalPages={searchResults.totalPages}
                                onPageChange={goToPage}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
