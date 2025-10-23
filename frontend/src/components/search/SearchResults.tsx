import { ExternalLink, Clock, FileText, Image, Video, Globe } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { SearchResult } from '@/types/search';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

interface SearchResultsProps {
    results: SearchResult[];
    isLoading?: boolean;
    query?: string;
    totalCount?: number;
    timeTaken?: number;
    className?: string;
}

export const SearchResults = ({ results, isLoading, query, totalCount, timeTaken, className }: SearchResultsProps) => {
    const getFileTypeIcon = (fileType?: string) => {
        switch (fileType?.toLowerCase()) {
            case 'pdf':
            case 'doc':
            case 'docx':
                return <FileText className='h-4 w-4' />;
            case 'jpg':
            case 'jpeg':
            case 'png':
            case 'gif':
            case 'webp':
                return <Image className='h-4 w-4' />;
            case 'mp4':
            case 'avi':
            case 'mov':
                return <Video className='h-4 w-4' />;
            default:
                return <Globe className='h-4 w-4' />;
        }
    };

    const highlightSearchTerms = (text: string, searchQuery?: string) => {
        if (!searchQuery) return text;

        const terms = searchQuery
            .toLowerCase()
            .split(' ')
            .filter(term => term.length > 0);
        let highlightedText = text;

        terms.forEach(term => {
            const regex = new RegExp(`(${term})`, 'gi');
            highlightedText = highlightedText.replace(
                regex,
                '<mark class="bg-yellow-200 dark:bg-yellow-800 px-0.5 rounded">$1</mark>'
            );
        });

        return highlightedText;
    };

    if (isLoading) {
        return (
            <div className={cn('space-y-4', className)}>
                {Array.from({ length: 5 }).map((_, i) => (
                    <Card key={i}>
                        <CardContent className='p-4'>
                            <Skeleton className='h-4 w-full mb-2' />
                            <Skeleton className='h-3 w-24 mb-2' />
                            <Skeleton className='h-3 w-full mb-1' />
                            <Skeleton className='h-3 w-3/4' />
                        </CardContent>
                    </Card>
                ))}
            </div>
        );
    }

    if (!results?.length) {
        return (
            <div className={cn('text-center py-12', className)}>
                <div className='max-w-md mx-auto'>
                    <div className='text-6xl mb-4'>🔍</div>
                    <h2 className='text-xl font-semibold mb-2'>No results found</h2>
                    <p className='text-muted-foreground mb-4'>
                        {query ? `No results found for "${query}"` : 'Try searching for something'}
                    </p>
                    <div className='text-sm text-muted-foreground space-y-1'>
                        <p>Try:</p>
                        <ul className='list-disc list-inside space-y-1'>
                            <li>Different keywords</li>
                            <li>More general terms</li>
                            <li>Checking your spelling</li>
                        </ul>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={cn('space-y-4', className)}>
            {totalCount !== undefined && timeTaken !== undefined && (
                <div className='text-sm text-muted-foreground mb-6'>
                    About {totalCount.toLocaleString()} results ({timeTaken.toFixed(2)} seconds)
                </div>
            )}

            {results.map(result => (
                <Card
                    key={result.id}
                    className='hover:shadow-md transition-shadow'
                >
                    <CardContent className='p-4'>
                        <div className='flex items-start gap-3'>
                            <div className='flex-shrink-0 mt-1'>
                                {result.thumbnail ? (
                                    <img
                                        src={result.thumbnail}
                                        alt=''
                                        className='w-4 h-4 rounded'
                                        onError={e => {
                                            const target = e.target as HTMLImageElement;
                                            target.style.display = 'none';
                                        }}
                                    />
                                ) : (
                                    <div className='text-muted-foreground'>{getFileTypeIcon(result.fileType)}</div>
                                )}
                            </div>

                            <div className='flex-1 min-w-0'>
                                <div className='flex items-center gap-2 mb-1'>
                                    <span className='text-sm text-emerald-600 dark:text-emerald-400 font-medium'>
                                        {result.domain}
                                    </span>
                                    {result.fileType && result.fileType !== 'html' && (
                                        <Badge
                                            variant='outline'
                                            className='text-xs'
                                        >
                                            {result.fileType.toUpperCase()}
                                        </Badge>
                                    )}
                                    {result.language && result.language !== 'en' && (
                                        <Badge
                                            variant='outline'
                                            className='text-xs'
                                        >
                                            {result.language.toUpperCase()}
                                        </Badge>
                                    )}
                                </div>

                                <h3 className='text-lg font-medium mb-2 line-clamp-2'>
                                    <Button
                                        variant='link'
                                        className='h-auto p-0 text-left justify-start font-medium text-lg text-blue-600 dark:text-blue-400 hover:underline'
                                        asChild
                                    >
                                        <a
                                            href={result.url}
                                            target='_blank'
                                            rel='noopener noreferrer'
                                            dangerouslySetInnerHTML={{
                                                __html: highlightSearchTerms(result.title, query)
                                            }}
                                        />
                                    </Button>
                                </h3>

                                <p
                                    className='text-sm text-muted-foreground line-clamp-3 mb-2'
                                    dangerouslySetInnerHTML={{
                                        __html: highlightSearchTerms(result.description, query)
                                    }}
                                />

                                <div className='flex items-center gap-4 text-xs text-muted-foreground'>
                                    <div className='flex items-center gap-1'>
                                        <Clock className='h-3 w-3' />
                                        {formatDistanceToNow(new Date(result.publishedAt), { addSuffix: true })}
                                    </div>

                                    <div className='flex items-center gap-1'>
                                        <span>Relevance: {Math.round(result.relevanceScore * 100)}%</span>
                                    </div>
                                </div>
                            </div>

                            <div className='flex-shrink-0'>
                                <Button
                                    variant='ghost'
                                    size='sm'
                                    className='h-8 w-8 p-0'
                                    asChild
                                >
                                    <a
                                        href={result.url}
                                        target='_blank'
                                        rel='noopener noreferrer'
                                        title='Open in new tab'
                                    >
                                        <ExternalLink className='h-4 w-4' />
                                    </a>
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
};
