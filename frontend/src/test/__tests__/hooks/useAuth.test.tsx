import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/auth';
import * as apiUtils from '@/lib/api';
import { toast } from 'sonner';

// Mock dependencies
vi.mock('@/services/auth');
vi.mock('@/lib/api', async importOriginal => {
    const actual = await importOriginal<typeof import('@/lib/api')>();
    return {
        ...actual,
        isAuthenticated: vi.fn(),
        getStoredUser: vi.fn(),
        clearAuthData: vi.fn()
    };
});

vi.mock('sonner', () => ({
    toast: {
        success: vi.fn(),
        error: vi.fn()
    }
}));

const mockNavigate = vi.fn();
vi.mock('react-router-dom', () => ({
    useNavigate: () => mockNavigate
}));

const mockAuthService = vi.mocked(authService);
const mockApiUtils = vi.mocked(apiUtils);
const mockToast = vi.mocked(toast);

const createWrapper = () => {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false }
        }
    });

    return ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
};

describe('useAuth', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockApiUtils.isAuthenticated.mockReturnValue(false);
        mockApiUtils.getStoredUser.mockReturnValue(null);
    });

    it('should return initial state correctly', () => {
        mockApiUtils.isAuthenticated.mockReturnValue(false);

        const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });

        expect(result.current.user).toBeNull();
        expect(result.current.isAuthenticated).toBe(false);
        expect(result.current.isLoading).toBe(false);
        expect(result.current.loginError).toBeNull();
        expect(result.current.registerError).toBeNull();
    });

    it('should return user data when authenticated', () => {
        const mockUser = {
            id: 1,
            email: 'test@example.com',
            name: 'Test User',
            role: 'USER' as const,
            isEmailVerified: true,
            createdAt: '2023-01-01T00:00:00Z',
            updatedAt: '2023-01-01T00:00:00Z'
        };

        mockApiUtils.isAuthenticated.mockReturnValue(true);
        mockApiUtils.getStoredUser.mockReturnValue(mockUser);

        const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });

        expect(result.current.isAuthenticated).toBe(true);
        expect(result.current.user).toEqual(mockUser);
    });

    it('should handle successful login', async () => {
        const mockCredentials = { email: 'test@example.com', password: 'password123' };
        const mockAuthResponse = {
            user: {
                id: 1,
                email: 'test@example.com',
                name: 'Test User',
                role: 'USER' as const,
                isEmailVerified: true,
                createdAt: '2023-01-01T00:00:00Z',
                updatedAt: '2023-01-01T00:00:00Z'
            },
            tokens: {
                access: { token: 'access-token', expires: '2023-01-01T01:00:00Z' },
                refresh: { token: 'refresh-token', expires: '2023-01-08T00:00:00Z' }
            }
        };

        mockAuthService.login.mockResolvedValue(mockAuthResponse);

        const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });

        act(() => {
            result.current.login(mockCredentials);
        });

        expect(result.current.isLoginPending).toBe(true);

        await waitFor(() => {
            expect(result.current.isLoginPending).toBe(false);
        });

        expect(mockAuthService.login).toHaveBeenCalledWith(mockCredentials);
        expect(mockToast.success).toHaveBeenCalledWith('Login successful!');
        expect(mockNavigate).toHaveBeenCalledWith('/');
    });

    it('should handle login failure', async () => {
        const mockCredentials = { email: 'test@example.com', password: 'wrongpassword' };
        const mockError = {
            response: {
                data: { message: 'Invalid credentials' }
            }
        };

        mockAuthService.login.mockRejectedValue(mockError);

        const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });

        act(() => {
            result.current.login(mockCredentials);
        });

        await waitFor(() => {
            expect(result.current.isLoginPending).toBe(false);
        });

        expect(mockToast.error).toHaveBeenCalledWith('Invalid credentials');
        expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('should handle successful registration', async () => {
        const mockUserData = {
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123'
        };
        const mockAuthResponse = {
            user: {
                id: 1,
                email: 'test@example.com',
                name: 'Test User',
                role: 'USER' as const,
                isEmailVerified: true,
                createdAt: '2023-01-01T00:00:00Z',
                updatedAt: '2023-01-01T00:00:00Z'
            },
            tokens: {
                access: { token: 'access-token', expires: '2023-01-01T01:00:00Z' },
                refresh: { token: 'refresh-token', expires: '2023-01-08T00:00:00Z' }
            }
        };

        mockAuthService.register.mockResolvedValue(mockAuthResponse);

        const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });

        act(() => {
            result.current.register(mockUserData);
        });

        expect(result.current.isRegisterPending).toBe(true);

        await waitFor(() => {
            expect(result.current.isRegisterPending).toBe(false);
        });

        expect(mockAuthService.register).toHaveBeenCalledWith(mockUserData);
        expect(mockToast.success).toHaveBeenCalledWith('Registration successful!');
        expect(mockNavigate).toHaveBeenCalledWith('/');
    });

    it('should handle registration failure', async () => {
        const mockUserData = {
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123'
        };
        const mockError = {
            response: {
                data: { message: 'Email already exists' }
            }
        };

        mockAuthService.register.mockRejectedValue(mockError);

        const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });

        act(() => {
            result.current.register(mockUserData);
        });

        await waitFor(() => {
            expect(result.current.isRegisterPending).toBe(false);
        });

        expect(mockToast.error).toHaveBeenCalledWith('Email already exists');
        expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('should handle successful logout', async () => {
        mockAuthService.logout.mockResolvedValue();

        const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });

        act(() => {
            result.current.logout();
        });

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        expect(mockAuthService.logout).toHaveBeenCalled();
        expect(mockApiUtils.clearAuthData).toHaveBeenCalled();
        expect(mockToast.success).toHaveBeenCalledWith('Logged out successfully');
        expect(mockNavigate).toHaveBeenCalledWith('/login');
    });

    it('should handle logout failure gracefully', async () => {
        const mockError = new Error('Logout failed');
        mockAuthService.logout.mockRejectedValue(mockError);

        const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });

        act(() => {
            result.current.logout();
        });

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });

        expect(mockApiUtils.clearAuthData).toHaveBeenCalled();
        expect(mockToast.error).toHaveBeenCalledWith('Logout failed');
        expect(mockNavigate).toHaveBeenCalledWith('/login');
    });

    it('should handle error without response message', async () => {
        const mockCredentials = { email: 'test@example.com', password: 'password123' };
        const mockError = new Error('Network error');

        mockAuthService.login.mockRejectedValue(mockError);

        const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });

        act(() => {
            result.current.login(mockCredentials);
        });

        await waitFor(() => {
            expect(result.current.isLoginPending).toBe(false);
        });

        expect(mockToast.error).toHaveBeenCalledWith('Login failed');
    });
});
