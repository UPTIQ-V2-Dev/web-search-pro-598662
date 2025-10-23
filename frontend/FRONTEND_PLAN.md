# Web Search Application - Implementation Plan

## Tech Stack

- **React 19** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS v4** for styling
- **shadcn/ui** components
- **React Router v7** for navigation
- **TanStack Query v5** for data fetching
- **React Hook Form + Zod** for form validation
- **Axios** for HTTP requests

## Project Structure Overview

```
src/
├── components/
│   ├── ui/ (shadcn components)
│   ├── layout/
│   ├── search/
│   └── common/
├── pages/
├── services/
├── hooks/
├── types/
├── lib/
└── test/
```

## Page-by-Page Implementation Plan

### 1. Authentication Pages

#### Login Page (`/login`)

**File**: `src/pages/LoginPage.tsx`

**Components Required**:

- `LoginForm` - Email/password login form with validation
- `AuthCard` - Reusable card wrapper for auth pages
- `OAuthButtons` - Social login options (optional)
- `ForgotPasswordLink` - Link to password reset

**Utils/Services**:

- `authService.ts` - Already implemented authentication API calls
- `authUtils.ts` - Authentication utility functions
- `useAuth.ts` - Authentication hook for state management
- `formValidation.ts` - Zod schemas for form validation

**Types**:

- `LoginRequest` - Already defined in types/user.ts
- `AuthResponse` - Already defined in types/user.ts
- `AuthError` - Authentication error structure

**API Endpoints**:

- `POST /auth/login` - User login
- `POST /auth/refresh` - Token refresh
- `POST /auth/logout` - User logout

#### Register Page (`/register`)

**File**: `src/pages/RegisterPage.tsx`

**Components Required**:

- `RegisterForm` - User registration form
- `PasswordStrengthIndicator` - Password validation feedback
- `TermsCheckbox` - Terms and conditions acceptance

**Types**:

- `SignupRequest` - Already defined in types/user.ts

**API Endpoints**:

- `POST /auth/register` - User registration

### 2. Home/Search Page (`/`)

**File**: `src/pages/HomePage.tsx`

**Components Required**:

- `SearchHeader` - Main search input with filters
- `SearchResults` - Results display component
- `SearchFilters` - Advanced filtering sidebar
- `SearchPagination` - Results pagination
- `RecentSearches` - User's recent searches

**Utils/Services**:

- `searchService.ts` - API calls for search functionality
- `searchUtils.ts` - Search query parsing, URL handling
- `useSearch.ts` - Custom hook for search state management
- `useSearchHistory.ts` - Recent searches management

**Types**:

- `SearchQuery` - Search parameters interface
- `SearchResult` - Individual result structure
- `SearchResponse` - API response structure
- `SearchFilters` - Filter options interface

**API Endpoints**:

- `GET /api/search` - Main search endpoint
- `GET /api/search/suggestions` - Search autocomplete
- `GET /api/search/filters` - Available filter options

### 2. Search Results Page (`/search`)

**File**: `src/pages/SearchResultsPage.tsx`

**Components Required**:

- `ResultsLayout` - Main layout wrapper
- `ResultCard` - Individual search result
- `ResultsToolbar` - Sort, view options
- `LoadMoreButton` - Infinite scroll trigger
- `NoResults` - Empty state component

**Utils/Services**:

- `resultUtils.ts` - Result formatting, highlight matching
- `useInfiniteSearch.ts` - Infinite scroll implementation
- `useFavorites.ts` - Save/unsave functionality

**Types**:

- `ResultItem` - Single result interface
- `SearchMeta` - Metadata (total, timing, etc.)
- `SortOptions` - Available sorting methods

### 3. Advanced Search Page (`/advanced`)

**File**: `src/pages/AdvancedSearchPage.tsx`

**Components Required**:

- `AdvancedSearchForm` - Complex form with multiple fields
- `FilterBuilder` - Dynamic filter creation
- `SearchPreview` - Preview of constructed query
- `SavedSearches` - User's saved search queries

**Utils/Services**:

- `advancedSearchUtils.ts` - Query builder logic
- `useSavedSearches.ts` - Manage saved searches
- `formValidation.ts` - Zod schemas for form validation

**Types**:

- `AdvancedQuery` - Complex search parameters
- `SavedSearch` - Saved search structure
- `FilterCondition` - Individual filter logic

### 4. Settings Page (`/settings`)

**File**: `src/pages/SettingsPage.tsx`

**Components Required**:

- `SettingsLayout` - Settings page wrapper
- `SearchPreferences` - Search behavior settings
- `ThemeSelector` - Theme switching component
- `DataExport` - Export search history
- `AccountSettings` - User preferences

**Utils/Services**:

- `settingsService.ts` - Save/load user preferences
- `themeUtils.ts` - Theme management utilities
- `useSettings.ts` - Settings state management

**Types**:

- `UserSettings` - User preference structure
- `ThemeOptions` - Available themes
- `ExportFormat` - Data export options

**API Endpoints**:

- `GET/PUT /api/user/settings` - User settings
- `POST /api/user/export` - Export user data

## Common Components

### Layout Components

- `AppLayout.tsx` - Root layout with header/footer
- `Header.tsx` - Main navigation header
- `Sidebar.tsx` - Collapsible navigation sidebar
- `Footer.tsx` - Application footer

### Common UI Components

- `SearchInput.tsx` - Reusable search input with suggestions
- `LoadingSpinner.tsx` - Loading states
- `ErrorBoundary.tsx` - Error handling wrapper
- `Toast.tsx` - Notification system (using sonner)

## Services & API Layer

### Core Services

- `api.ts` - Axios instance with interceptors
- `searchService.ts` - All search-related API calls
- `userService.ts` - User preferences and settings
- `cacheService.ts` - Local storage management

### API Structure

```
/api/
├── search
│   ├── ?q=query&page=1&filters={}
│   └── suggestions?q=partial
├── user/
│   ├── settings
│   ├── searches/history
│   └── searches/saved
└── health
```

## Hooks

### Custom Hooks

- `useSearch.ts` - Main search functionality
- `useSearchHistory.ts` - Search history management
- `useDebounce.ts` - Input debouncing
- `useLocalStorage.ts` - Local storage integration
- `usePagination.ts` - Results pagination logic
- `useKeyboardShortcuts.ts` - Search shortcuts

## State Management

### Context Providers

- `SearchProvider.tsx` - Global search state
- `SettingsProvider.tsx` - User settings context
- `ThemeProvider.tsx` - Theme management (next-themes)

### TanStack Query Keys

```typescript
export const queryKeys = {
    search: (query: string, filters: SearchFilters) => ['search', query, filters],
    suggestions: (query: string) => ['suggestions', query],
    savedSearches: ['savedSearches'],
    settings: ['settings']
};
```

## Utilities

### Core Utils

- `searchUtils.ts` - Query parsing, URL encoding
- `formatUtils.ts` - Date, number formatting
- `validationUtils.ts` - Input validation helpers
- `storageUtils.ts` - LocalStorage wrapper
- `keyboardUtils.ts` - Keyboard event handling

## Types & Interfaces

### Core Types (`src/types/`)

```typescript
// search.ts
export interface SearchQuery {
    q: string;
    page: number;
    filters: SearchFilters;
    sort: SortOption;
}

// api.ts
export interface ApiResponse<T> {
    data: T;
    meta: ResponseMeta;
    success: boolean;
}
```

## Testing Strategy

### Testing Framework

- **Vitest** - Unit and integration tests
- **React Testing Library** - Component testing
- **MSW** - API mocking
- **@testing-library/user-event** - User interaction testing

### Test Organization

```
src/test/
├── __tests__/
│   ├── components/
│   ├── pages/
│   ├── hooks/
│   └── services/
├── __mocks__/
├── fixtures/
├── setupTests.ts
└── test-utils.tsx
```

### Test Files Naming Convention

- Components: `ComponentName.test.tsx`
- Hooks: `useHookName.test.ts`
- Services: `serviceName.test.ts`
- Pages: `PageName.test.tsx`
- Utils: `utilName.test.ts`

### Key Test Categories

#### 1. Component Tests

- **SearchInput.test.tsx**
    - Input value changes
    - Suggestion dropdown behavior
    - Keyboard navigation (arrow keys, enter, escape)
    - Debounced search triggering
- **SearchResults.test.tsx**
    - Results rendering with mock data
    - Loading and error states
    - Pagination interaction
    - Empty state display
- **AdvancedSearchForm.test.tsx**
    - Form validation with Zod schemas
    - Dynamic filter addition/removal
    - Form submission with complex queries

#### 2. Hook Tests

- **useSearch.test.ts**
    - Search state management
    - Query parameter updates
    - Error handling and retry logic
- **useSearchHistory.test.ts**
    - History persistence in localStorage
    - Recent searches limit enforcement
    - Search history clearing

#### 3. Service Tests

- **authService.test.ts**
    - Login API request formatting
    - Register API request formatting
    - Token refresh logic
    - Logout functionality
    - Error response handling
- **searchService.test.ts**
    - API request formatting
    - Response transformation
    - Error response handling
    - Request cancellation

#### 4. Page Tests

- **LoginPage.test.tsx**
    - Form validation with invalid inputs
    - Successful login flow with mock API
    - Error handling for failed login attempts
    - Navigation after successful login
- **RegisterPage.test.tsx**
    - Registration form validation
    - Password strength indicator behavior
    - Terms and conditions requirement
    - Successful registration flow
- **HomePage.test.tsx**
    - Initial load behavior
    - Search form interaction
    - Navigation to results page
- **SearchResultsPage.test.tsx**
    - URL parameter parsing
    - Results display and pagination
    - Filter application and clearing

### Service/API Mocking Strategy

#### MSW Setup (`src/test/__mocks__/handlers.ts`)

```typescript
export const handlers = [
    rest.get('/api/search', (req, res, ctx) => {
        const query = req.url.searchParams.get('q');
        return res(ctx.json(mockSearchResults));
    }),
    rest.get('/api/search/suggestions', (req, res, ctx) => {
        return res(ctx.json(mockSuggestions));
    })
];
```

#### Mock Data (`src/test/fixtures/`)

- `searchResults.ts` - Mock search responses
- `userSettings.ts` - Mock user preferences
- `suggestions.ts` - Mock autocomplete data

### Test Utilities

#### Custom Render (`src/test/test-utils.tsx`)

```typescript
export const renderWithProviders = (
  ui: React.ReactElement,
  options?: RenderOptions
) => {
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClient>
      <SearchProvider>
        <SettingsProvider>
          {children}
        </SettingsProvider>
      </SearchProvider>
    </QueryClient>
  );

  return render(ui, { wrapper: Wrapper, ...options });
};
```

#### Test Setup (`src/test/setupTests.ts`)

- Configure RTL and jest-dom
- Setup MSW server
- Configure test environment variables
- Mock window APIs (localStorage, fetch)

### Critical Test Cases

#### Form Validation Tests

- Empty search query handling
- Special character escaping
- Maximum query length validation
- Advanced search form field validation

#### State Transition Tests

- Loading → Success → Error states
- Search history updates
- Settings persistence
- Theme switching

#### Error Handling Tests

- Network failure scenarios
- Invalid API responses
- Rate limiting responses
- Timeout handling

#### User Interaction Tests

- Keyboard shortcuts (Ctrl+K for search)
- Search suggestions selection
- Filter application and clearing
- Infinite scroll behavior

### Example Test Patterns

#### Component Test Example

```typescript
describe('SearchInput', () => {
  it('should show suggestions when typing', async () => {
    const user = userEvent.setup();
    render(<SearchInput onSearch={mockSearch} />);

    const input = screen.getByRole('searchbox');
    await user.type(input, 'react');

    await waitFor(() => {
      expect(screen.getByText('React.js')).toBeInTheDocument();
    });
  });
});
```

#### Hook Test Example

```typescript
describe('useSearch', () => {
    it('should update search results', async () => {
        const { result } = renderHook(() => useSearch());

        act(() => {
            result.current.search('test query');
        });

        await waitFor(() => {
            expect(result.current.results).toHaveLength(5);
        });
    });
});
```

### Test Coverage Goals

- **Components**: 90%+ coverage
- **Hooks**: 95%+ coverage
- **Services**: 85%+ coverage
- **Critical paths**: 100% coverage

### Performance Testing

- Search input debounce timing
- Large result set rendering
- Infinite scroll performance
- Bundle size monitoring

## Implementation Phases

### Phase 1: Core Foundation

1. Set up routing with React Router
2. Implement basic search functionality
3. Create main layout components
4. Set up TanStack Query for data fetching

### Phase 2: Search Features

1. Advanced search form
2. Search filters and sorting
3. Search history and saved searches
4. Results pagination and infinite scroll

### Phase 3: User Experience

1. Settings and preferences
2. Theme switching
3. Keyboard shortcuts
4. Performance optimizations

### Phase 4: Testing & Polish

1. Comprehensive test coverage
2. Error boundary implementation
3. Accessibility improvements
4. Performance monitoring

## Development Commands

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run test` - Run unit tests
- `npm run test:ui` - Run tests with UI
- `npm run test:coverage` - Generate coverage report
- `npm run eslint` - Lint code
- `npm run prettier` - Format code
