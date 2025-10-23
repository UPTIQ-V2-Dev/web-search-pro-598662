import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authService } from '@/services/auth';
import { api, setAuthData, clearAuthData, getStoredRefreshToken } from '@/lib/api';
import { mockApiDelay } from '@/lib/utils';
import { mockAuthResponse } from '@/data/mockData';

// Mock dependencies
vi.mock('@/lib/api', async importOriginal => {
    const actual = await importOriginal<typeof import('@/lib/api')>();
    return {
        ...actual,
        api: {
            post: vi.fn()
        },
        setAuthData: vi.fn(),
        clearAuthData: vi.fn(),
        getStoredRefreshToken: vi.fn()
    };
});

vi.mock('@/lib/utils', () => ({
    mockApiDelay: vi.fn()
}));

vi.mock('@/data/mockData', () => ({
    mockAuthResponse: {
        user: {
            id: 1,
            email: 'test@example.com',
            name: 'Test User',
            role: 'USER',
            isEmailVerified: true,
            createdAt: '2023-01-01T00:00:00Z',
            updatedAt: '2023-01-01T00:00:00Z'
        },
        tokens: {
            access: { token: 'access-token', expires: '2023-01-01T01:00:00Z' },
            refresh: { token: 'refresh-token', expires: '2023-01-08T00:00:00Z' }
        }
    }
}));

const mockApi = vi.mocked(api);
const mockSetAuthData = vi.mocked(setAuthData);
const mockClearAuthData = vi.mocked(clearAuthData);
const mockGetStoredRefreshToken = vi.mocked(getStoredRefreshToken);
const mockDelay = vi.mocked(mockApiDelay);

// Store original env value
const originalEnv = import.meta.env.VITE_USE_MOCK_DATA;

describe('authService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockDelay.mockResolvedValue(undefined);
    });

    afterEach(() => {
        // Reset environment variable
        import.meta.env.VITE_USE_MOCK_DATA = originalEnv;
    });

    describe('login', () => {
        const credentials = { email: 'test@example.com', password: 'password123' };

        it('should use mock data when VITE_USE_MOCK_DATA is true', async () => {
            import.meta.env.VITE_USE_MOCK_DATA = 'true';

            const result = await authService.login(credentials);

            expect(mockDelay).toHaveBeenCalled();
            expect(result).toEqual(mockAuthResponse);
            expect(mockApi.post).not.toHaveBeenCalled();
        });

        it('should make API call when VITE_USE_MOCK_DATA is not true', async () => {
            import.meta.env.VITE_USE_MOCK_DATA = 'false';

            const mockResponse = { data: mockAuthResponse };
            mockApi.post.mockResolvedValue(mockResponse);

            const result = await authService.login(credentials);

            expect(mockApi.post).toHaveBeenCalledWith('/auth/login', credentials);
            expect(mockSetAuthData).toHaveBeenCalledWith(mockAuthResponse);
            expect(result).toEqual(mockAuthResponse);
        });

        it('should handle API errors', async () => {
            import.meta.env.VITE_USE_MOCK_DATA = 'false';

            const mockError = new Error('Login failed');
            mockApi.post.mockRejectedValue(mockError);

            await expect(authService.login(credentials)).rejects.toThrow('Login failed');
            expect(mockSetAuthData).not.toHaveBeenCalled();
        });
    });

    describe('register', () => {
        const userData = { name: 'Test User', email: 'test@example.com', password: 'password123' };

        it('should use mock data when VITE_USE_MOCK_DATA is true', async () => {
            import.meta.env.VITE_USE_MOCK_DATA = 'true';

            const result = await authService.register(userData);

            expect(mockDelay).toHaveBeenCalled();
            expect(result).toEqual(mockAuthResponse);
            expect(mockApi.post).not.toHaveBeenCalled();
        });

        it('should make API call when VITE_USE_MOCK_DATA is not true', async () => {
            import.meta.env.VITE_USE_MOCK_DATA = 'false';

            const mockResponse = { data: mockAuthResponse };
            mockApi.post.mockResolvedValue(mockResponse);

            const result = await authService.register(userData);

            expect(mockApi.post).toHaveBeenCalledWith('/auth/register', userData);
            expect(mockSetAuthData).toHaveBeenCalledWith(mockAuthResponse);
            expect(result).toEqual(mockAuthResponse);
        });

        it('should handle API errors', async () => {
            import.meta.env.VITE_USE_MOCK_DATA = 'false';

            const mockError = new Error('Registration failed');
            mockApi.post.mockRejectedValue(mockError);

            await expect(authService.register(userData)).rejects.toThrow('Registration failed');
            expect(mockSetAuthData).not.toHaveBeenCalled();
        });
    });

    describe('refreshToken', () => {
        it('should use mock data when VITE_USE_MOCK_DATA is true', async () => {
            import.meta.env.VITE_USE_MOCK_DATA = 'true';

            const result = await authService.refreshToken();

            expect(mockDelay).toHaveBeenCalled();
            expect(result).toEqual(mockAuthResponse);
            expect(mockApi.post).not.toHaveBeenCalled();
        });

        it('should make API call when VITE_USE_MOCK_DATA is not true', async () => {
            import.meta.env.VITE_USE_MOCK_DATA = 'false';

            const mockResponse = { data: mockAuthResponse };
            mockApi.post.mockResolvedValue(mockResponse);

            const result = await authService.refreshToken();

            expect(mockApi.post).toHaveBeenCalledWith('/auth/refresh');
            expect(mockSetAuthData).toHaveBeenCalledWith(mockAuthResponse);
            expect(result).toEqual(mockAuthResponse);
        });

        it('should handle API errors', async () => {
            import.meta.env.VITE_USE_MOCK_DATA = 'false';

            const mockError = new Error('Refresh failed');
            mockApi.post.mockRejectedValue(mockError);

            await expect(authService.refreshToken()).rejects.toThrow('Refresh failed');
            expect(mockSetAuthData).not.toHaveBeenCalled();
        });
    });

    describe('logout', () => {
        it('should use mock data when VITE_USE_MOCK_DATA is true', async () => {
            import.meta.env.VITE_USE_MOCK_DATA = 'true';

            await authService.logout();

            expect(mockDelay).toHaveBeenCalled();
            expect(mockApi.post).not.toHaveBeenCalled();
            expect(mockClearAuthData).not.toHaveBeenCalled();
        });

        it('should make API call when VITE_USE_MOCK_DATA is not true', async () => {
            import.meta.env.VITE_USE_MOCK_DATA = 'false';

            const refreshToken = 'refresh-token';
            mockGetStoredRefreshToken.mockReturnValue(refreshToken);
            mockApi.post.mockResolvedValue({});

            await authService.logout();

            expect(mockGetStoredRefreshToken).toHaveBeenCalled();
            expect(mockApi.post).toHaveBeenCalledWith('/auth/logout', { refreshToken });
            expect(mockClearAuthData).toHaveBeenCalled();
        });

        it('should throw error when no refresh token is found', async () => {
            import.meta.env.VITE_USE_MOCK_DATA = 'false';

            mockGetStoredRefreshToken.mockReturnValue(null);

            await expect(authService.logout()).rejects.toThrow('No refresh token found');
            expect(mockApi.post).not.toHaveBeenCalled();
            expect(mockClearAuthData).not.toHaveBeenCalled();
        });

        it('should handle API errors', async () => {
            import.meta.env.VITE_USE_MOCK_DATA = 'false';

            const refreshToken = 'refresh-token';
            mockGetStoredRefreshToken.mockReturnValue(refreshToken);

            const mockError = new Error('Logout failed');
            mockApi.post.mockRejectedValue(mockError);

            await expect(authService.logout()).rejects.toThrow('Logout failed');
            expect(mockClearAuthData).not.toHaveBeenCalled();
        });
    });
});
