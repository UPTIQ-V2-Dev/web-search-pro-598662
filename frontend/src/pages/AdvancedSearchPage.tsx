import { ArrowLeft, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export const AdvancedSearchPage = () => {
    return (
        <div className='container mx-auto px-4 py-8'>
            <div className='max-w-4xl mx-auto'>
                {/* Header */}
                <div className='flex items-center gap-4 mb-8'>
                    <Button
                        variant='outline'
                        size='sm'
                        asChild
                    >
                        <Link to='/'>
                            <ArrowLeft className='h-4 w-4 mr-2' />
                            Back to Search
                        </Link>
                    </Button>
                    <div>
                        <h1 className='text-3xl font-bold'>Advanced Search</h1>
                        <p className='text-muted-foreground'>Create complex search queries with advanced filters</p>
                    </div>
                </div>

                {/* Coming Soon Card */}
                <Card className='text-center'>
                    <CardHeader>
                        <div className='mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4'>
                            <Search className='h-8 w-8 text-primary' />
                        </div>
                        <CardTitle className='text-2xl mb-2'>Advanced Search Coming Soon</CardTitle>
                        <CardDescription className='text-lg'>
                            We're working on powerful advanced search features including:
                        </CardDescription>
                    </CardHeader>
                    <CardContent className='space-y-4'>
                        <div className='grid md:grid-cols-2 gap-4 text-left'>
                            <div className='space-y-2'>
                                <h4 className='font-semibold text-sm'>Query Building</h4>
                                <ul className='text-sm text-muted-foreground space-y-1'>
                                    <li>• Exact phrase matching</li>
                                    <li>• Boolean operators (AND, OR, NOT)</li>
                                    <li>• Wildcard searches</li>
                                </ul>
                            </div>
                            <div className='space-y-2'>
                                <h4 className='font-semibold text-sm'>Advanced Filters</h4>
                                <ul className='text-sm text-muted-foreground space-y-1'>
                                    <li>• Date range filtering</li>
                                    <li>• Site-specific searches</li>
                                    <li>• Content type filtering</li>
                                </ul>
                            </div>
                            <div className='space-y-2'>
                                <h4 className='font-semibold text-sm'>Saved Searches</h4>
                                <ul className='text-sm text-muted-foreground space-y-1'>
                                    <li>• Save complex queries</li>
                                    <li>• Quick access favorites</li>
                                    <li>• Search templates</li>
                                </ul>
                            </div>
                            <div className='space-y-2'>
                                <h4 className='font-semibold text-sm'>Export & Share</h4>
                                <ul className='text-sm text-muted-foreground space-y-1'>
                                    <li>• Export search results</li>
                                    <li>• Share search queries</li>
                                    <li>• Collaboration tools</li>
                                </ul>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};
