import { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from 'next-themes';

interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
    initialRoute?: string;
    queryClient?: QueryClient;
}

export const createTestQueryClient = () => {
    return new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
                staleTime: 0,
                gcTime: 0
            },
            mutations: {
                retry: false
            }
        }
    });
};

export const renderWithProviders = (ui: ReactElement, options: CustomRenderOptions = {}) => {
    const { initialRoute = '/', queryClient = createTestQueryClient(), ...renderOptions } = options;

    // Set the initial route
    if (initialRoute !== '/') {
        window.history.pushState({}, 'Test page', initialRoute);
    }

    const Wrapper = ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>
            <ThemeProvider
                attribute='class'
                defaultTheme='light'
                enableSystem={false}
            >
                <BrowserRouter>{children}</BrowserRouter>
            </ThemeProvider>
        </QueryClientProvider>
    );

    return {
        ...render(ui, { wrapper: Wrapper, ...renderOptions }),
        queryClient
    };
};

// Re-export everything from testing library
export * from '@testing-library/react';
export { renderWithProviders as render };
