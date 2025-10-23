import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../test-utils';
import { LoginPage } from '@/pages/LoginPage';
import { authService } from '@/services/auth';
import * as apiUtils from '@/lib/api';

// Mock the auth service
vi.mock('@/services/auth');
const mockAuthService = vi.mocked(authService);

// Mock the API utilities
vi.mock('@/lib/api', async importOriginal => {
    const actual = await importOriginal<typeof import('@/lib/api')>();
    return {
        ...actual,
        isAuthenticated: vi.fn(() => false),
        getStoredUser: vi.fn(() => null)
    };
});

// Mock react-router-dom
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async importOriginal => {
    const actual = await importOriginal<typeof import('react-router-dom')>();
    return {
        ...actual,
        useNavigate: () => mockNavigate,
        Link: ({ children, to, ...props }: any) => (
            <a
                href={to}
                {...props}
            >
                {children}
            </a>
        )
    };
});

describe('LoginPage', () => {
    const user = userEvent.setup();

    beforeEach(() => {
        vi.clearAllMocks();
        // Reset authentication state
        vi.mocked(apiUtils.isAuthenticated).mockReturnValue(false);
    });

    it('should render login form with all required fields', () => {
        renderWithProviders(<LoginPage />);

        expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
        expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
        expect(screen.getByText(/don't have an account/i)).toBeInTheDocument();
        expect(screen.getByRole('link', { name: /create an account/i })).toBeInTheDocument();
    });

    it('should show validation errors for empty fields', async () => {
        renderWithProviders(<LoginPage />);

        const submitButton = screen.getByRole('button', { name: /sign in/i });
        await user.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText(/email is required/i)).toBeInTheDocument();
            expect(screen.getByText(/password is required/i)).toBeInTheDocument();
        });
    });

    it('should show validation error for invalid email', async () => {
        renderWithProviders(<LoginPage />);

        const emailInput = screen.getByLabelText(/email/i);
        const submitButton = screen.getByRole('button', { name: /sign in/i });

        await user.type(emailInput, 'invalid-email');
        await user.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
        });
    });

    it('should show validation error for short password', async () => {
        renderWithProviders(<LoginPage />);

        const passwordInput = screen.getByLabelText(/password/i);
        const submitButton = screen.getByRole('button', { name: /sign in/i });

        await user.type(passwordInput, '123');
        await user.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText(/password must be at least 8 characters long/i)).toBeInTheDocument();
        });
    });

    it('should toggle password visibility', async () => {
        renderWithProviders(<LoginPage />);

        const passwordInput = screen.getByLabelText(/password/i) as HTMLInputElement;
        const toggleButton = screen.getByRole('button', { name: /show password/i });

        expect(passwordInput.type).toBe('password');

        await user.click(toggleButton);
        expect(passwordInput.type).toBe('text');
        expect(screen.getByRole('button', { name: /hide password/i })).toBeInTheDocument();

        await user.click(toggleButton);
        expect(passwordInput.type).toBe('password');
    });

    it('should call login service with valid credentials', async () => {
        const mockAuthResponse = {
            user: {
                id: 1,
                email: 'test@example.com',
                name: 'Test User',
                role: 'USER' as const,
                isEmailVerified: true,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            tokens: {
                access: { token: 'access-token', expires: new Date().toISOString() },
                refresh: { token: 'refresh-token', expires: new Date().toISOString() }
            }
        };

        mockAuthService.login.mockResolvedValue(mockAuthResponse);

        renderWithProviders(<LoginPage />);

        const emailInput = screen.getByLabelText(/email/i);
        const passwordInput = screen.getByLabelText(/password/i);
        const submitButton = screen.getByRole('button', { name: /sign in/i });

        await user.type(emailInput, 'test@example.com');
        await user.type(passwordInput, 'password123');
        await user.click(submitButton);

        await waitFor(() => {
            expect(mockAuthService.login).toHaveBeenCalledWith({
                email: 'test@example.com',
                password: 'password123'
            });
        });
    });

    it('should show loading state during login', async () => {
        // Mock a pending login request
        mockAuthService.login.mockImplementation(() => new Promise(() => {}));

        renderWithProviders(<LoginPage />);

        const emailInput = screen.getByLabelText(/email/i);
        const passwordInput = screen.getByLabelText(/password/i);
        const submitButton = screen.getByRole('button', { name: /sign in/i });

        await user.type(emailInput, 'test@example.com');
        await user.type(passwordInput, 'password123');
        await user.click(submitButton);

        await waitFor(() => {
            expect(screen.getByRole('button', { name: /sign in/i })).toBeDisabled();
            expect(screen.getByText(/sign in/i).closest('button')).toHaveAttribute('disabled');
        });
    });

    it('should redirect authenticated users', () => {
        vi.mocked(apiUtils.isAuthenticated).mockReturnValue(true);

        const { container } = renderWithProviders(<LoginPage />);

        expect(container.firstChild).toBeNull();
        expect(mockNavigate).toHaveBeenCalledWith('/');
    });

    it('should disable form fields during login', async () => {
        mockAuthService.login.mockImplementation(() => new Promise(() => {}));

        renderWithProviders(<LoginPage />);

        const emailInput = screen.getByLabelText(/email/i);
        const passwordInput = screen.getByLabelText(/password/i);
        const toggleButton = screen.getByRole('button', { name: /show password/i });
        const submitButton = screen.getByRole('button', { name: /sign in/i });
        const createAccountButton = screen.getByRole('link', { name: /create an account/i });

        await user.type(emailInput, 'test@example.com');
        await user.type(passwordInput, 'password123');
        await user.click(submitButton);

        await waitFor(() => {
            expect(emailInput).toBeDisabled();
            expect(passwordInput).toBeDisabled();
            expect(toggleButton).toBeDisabled();
            expect(submitButton).toBeDisabled();
            expect(createAccountButton.closest('button')).toBeDisabled();
        });
    });
});
