import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import { AppLayout } from '@/components/layout/AppLayout';
import { HomePage } from '@/pages/HomePage';
import { SearchResultsPage } from '@/pages/SearchResultsPage';
import { AdvancedSearchPage } from '@/pages/AdvancedSearchPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';

// Create a client
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 1000 * 60 * 5, // 5 minutes
            retry: 1
        }
    }
});

export const App = () => {
    return (
        <QueryClientProvider client={queryClient}>
            <ThemeProvider
                attribute='class'
                defaultTheme='system'
                enableSystem
                disableTransitionOnChange
            >
                <Router>
                    <Routes>
                        {/* Authentication routes - standalone */}
                        <Route
                            path='/login'
                            element={<LoginPage />}
                        />
                        <Route
                            path='/register'
                            element={<RegisterPage />}
                        />

                        {/* Main app routes - with layout */}
                        <Route
                            path='/'
                            element={<AppLayout />}
                        >
                            <Route
                                index
                                element={<HomePage />}
                            />
                            <Route
                                path='search'
                                element={<SearchResultsPage />}
                            />
                            <Route
                                path='advanced'
                                element={<AdvancedSearchPage />}
                            />
                            <Route
                                path='settings'
                                element={<SettingsPage />}
                            />
                        </Route>
                    </Routes>
                    <Toaster />
                </Router>
            </ThemeProvider>
        </QueryClientProvider>
    );
};
