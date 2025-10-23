import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';

export const AppLayout = () => {
    const location = useLocation();

    // Show search bar in header for search results page
    const showSearchBar = location.pathname === '/search';
    const isCompact = showSearchBar;

    return (
        <div className='min-h-screen bg-background'>
            <Header
                showSearchBar={showSearchBar}
                compact={isCompact}
            />
            <main className='flex-1'>
                <Outlet />
            </main>
        </div>
    );
};
