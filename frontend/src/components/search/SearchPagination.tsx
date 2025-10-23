import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SearchPaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    showPageNumbers?: boolean;
    className?: string;
}

export const SearchPagination = ({
    currentPage,
    totalPages,
    onPageChange,
    showPageNumbers = true,
    className
}: SearchPaginationProps) => {
    const getVisiblePages = () => {
        const delta = 2;
        const range = [];
        const rangeWithDots = [];

        for (let i = Math.max(2, currentPage - delta); i <= Math.min(totalPages - 1, currentPage + delta); i++) {
            range.push(i);
        }

        if (currentPage - delta > 2) {
            rangeWithDots.push(1, '...');
        } else {
            rangeWithDots.push(1);
        }

        rangeWithDots.push(...range);

        if (currentPage + delta < totalPages - 1) {
            rangeWithDots.push('...', totalPages);
        } else {
            rangeWithDots.push(totalPages);
        }

        return rangeWithDots;
    };

    const visiblePages = getVisiblePages();

    if (totalPages <= 1) {
        return null;
    }

    return (
        <div className={cn('flex items-center justify-center gap-2', className)}>
            {/* Previous button */}
            <Button
                variant='outline'
                size='sm'
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage <= 1}
                className='gap-2'
            >
                <ChevronLeft className='h-4 w-4' />
                Previous
            </Button>

            {/* Page numbers */}
            {showPageNumbers && (
                <div className='flex items-center gap-1'>
                    {visiblePages.map((page, index) => {
                        if (page === '...') {
                            return (
                                <Button
                                    key={`dots-${index}`}
                                    variant='ghost'
                                    size='sm'
                                    disabled
                                    className='w-10'
                                >
                                    <MoreHorizontal className='h-4 w-4' />
                                </Button>
                            );
                        }

                        const pageNumber = page as number;
                        const isCurrentPage = pageNumber === currentPage;

                        return (
                            <Button
                                key={pageNumber}
                                variant={isCurrentPage ? 'default' : 'outline'}
                                size='sm'
                                onClick={() => onPageChange(pageNumber)}
                                className='w-10'
                            >
                                {pageNumber}
                            </Button>
                        );
                    })}
                </div>
            )}

            {/* Next button */}
            <Button
                variant='outline'
                size='sm'
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage >= totalPages}
                className='gap-2'
            >
                Next
                <ChevronRight className='h-4 w-4' />
            </Button>
        </div>
    );
};
