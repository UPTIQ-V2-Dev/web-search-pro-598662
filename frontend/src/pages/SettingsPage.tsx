import { ArrowLeft, Settings, Palette, Database, Shield, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export const SettingsPage = () => {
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
                        <h1 className='text-3xl font-bold'>Settings</h1>
                        <p className='text-muted-foreground'>Customize your search experience</p>
                    </div>
                </div>

                {/* Coming Soon Card */}
                <Card className='text-center'>
                    <CardHeader>
                        <div className='mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4'>
                            <Settings className='h-8 w-8 text-primary' />
                        </div>
                        <CardTitle className='text-2xl mb-2'>Settings Coming Soon</CardTitle>
                        <CardDescription className='text-lg'>
                            Personalize your search experience with customizable settings:
                        </CardDescription>
                    </CardHeader>
                    <CardContent className='space-y-6'>
                        <div className='grid md:grid-cols-2 gap-6 text-left'>
                            <Card>
                                <CardHeader className='pb-3'>
                                    <CardTitle className='text-lg flex items-center gap-2'>
                                        <Palette className='h-5 w-5 text-blue-500' />
                                        Appearance
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className='text-sm text-muted-foreground space-y-1'>
                                        <li>• Theme preferences</li>
                                        <li>• Color customization</li>
                                        <li>• Layout options</li>
                                        <li>• Font size settings</li>
                                    </ul>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className='pb-3'>
                                    <CardTitle className='text-lg flex items-center gap-2'>
                                        <Database className='h-5 w-5 text-green-500' />
                                        Search Preferences
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className='text-sm text-muted-foreground space-y-1'>
                                        <li>• Default search filters</li>
                                        <li>• Results per page</li>
                                        <li>• Auto-suggestions</li>
                                        <li>• Search history</li>
                                    </ul>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className='pb-3'>
                                    <CardTitle className='text-lg flex items-center gap-2'>
                                        <Shield className='h-5 w-5 text-orange-500' />
                                        Privacy & Security
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className='text-sm text-muted-foreground space-y-1'>
                                        <li>• Safe search settings</li>
                                        <li>• Data retention</li>
                                        <li>• Cookie preferences</li>
                                        <li>• Activity logging</li>
                                    </ul>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className='pb-3'>
                                    <CardTitle className='text-lg flex items-center gap-2'>
                                        <Bell className='h-5 w-5 text-purple-500' />
                                        Notifications
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className='text-sm text-muted-foreground space-y-1'>
                                        <li>• Search alerts</li>
                                        <li>• New features</li>
                                        <li>• System updates</li>
                                        <li>• Email preferences</li>
                                    </ul>
                                </CardContent>
                            </Card>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};
