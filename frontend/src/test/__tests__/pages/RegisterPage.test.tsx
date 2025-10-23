import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../test-utils';
import { RegisterPage } from '@/pages/RegisterPage';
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

describe('RegisterPage', () => {
    const user = userEvent.setup();

    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(apiUtils.isAuthenticated).mockReturnValue(false);
    });

    it('should render registration form with all required fields', () => {
        renderWithProviders(<RegisterPage />);

        expect(screen.getByRole('heading', { name: /create account/i })).toBeInTheDocument();
        expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
        expect(screen.getByText(/already have an account/i)).toBeInTheDocument();
        expect(screen.getByRole('link', { name: /sign in/i })).toBeInTheDocument();
    });

    it('should show validation errors for empty fields', async () => {
        renderWithProviders(<RegisterPage />);

        const submitButton = screen.getByRole('button', { name: /create account/i });
        await user.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText(/name is required/i)).toBeInTheDocument();
            expect(screen.getByText(/email is required/i)).toBeInTheDocument();
            expect(screen.getByText(/password is required/i)).toBeInTheDocument();
        });
    });

    it('should show validation error for short name', async () => {
        renderWithProviders(<RegisterPage />);

        const nameInput = screen.getByLabelText(/name/i);
        const submitButton = screen.getByRole('button', { name: /create account/i });

        await user.type(nameInput, 'A');
        await user.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText(/name must be at least 2 characters long/i)).toBeInTheDocument();
        });
    });

    it('should show validation error for invalid email', async () => {
        renderWithProviders(<RegisterPage />);

        const emailInput = screen.getByLabelText(/email/i);
        const submitButton = screen.getByRole('button', { name: /create account/i });

        await user.type(emailInput, 'invalid-email');
        await user.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
        });
    });

    it('should show validation error for weak password', async () => {
        renderWithProviders(<RegisterPage />);

        const passwordInput = screen.getByLabelText(/password/i);
        const submitButton = screen.getByRole('button', { name: /create account/i });

        await user.type(passwordInput, '12345678');
        await user.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText(/password must contain at least one uppercase letter/i)).toBeInTheDocument();
        });
    });

    it('should show password strength indicator', async () => {
        renderWithProviders(<RegisterPage />);

        const passwordInput = screen.getByLabelText(/password/i);

        // Test weak password
        await user.type(passwordInput, '12345678');
        expect(screen.getByText(/password strength:/i)).toBeInTheDocument();
        expect(screen.getByText(/weak/i)).toBeInTheDocument();

        await user.clear(passwordInput);

        // Test medium password
        await user.type(passwordInput, 'Password1');
        expect(screen.getByText(/medium/i)).toBeInTheDocument();

        await user.clear(passwordInput);

        // Test strong password
        await user.type(passwordInput, 'StrongPass123!');
        expect(screen.getByText(/strong/i)).toBeInTheDocument();
    });

    it('should toggle password visibility', async () => {
        renderWithProviders(<RegisterPage />);

        const passwordInput = screen.getByLabelText(/password/i) as HTMLInputElement;
        const toggleButton = screen.getByRole('button', { name: /show password/i });

        expect(passwordInput.type).toBe('password');

        await user.click(toggleButton);
        expect(passwordInput.type).toBe('text');
        expect(screen.getByRole('button', { name: /hide password/i })).toBeInTheDocument();

        await user.click(toggleButton);
        expect(passwordInput.type).toBe('password');
    });

    it('should call register service with valid data', async () => {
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

        mockAuthService.register.mockResolvedValue(mockAuthResponse);

        renderWithProviders(<RegisterPage />);

        const nameInput = screen.getByLabelText(/name/i);
        const emailInput = screen.getByLabelText(/email/i);
        const passwordInput = screen.getByLabelText(/password/i);
        const submitButton = screen.getByRole('button', { name: /create account/i });

        await user.type(nameInput, 'Test User');
        await user.type(emailInput, 'test@example.com');
        await user.type(passwordInput, 'StrongPass123!');
        await user.click(submitButton);

        await waitFor(() => {
            expect(mockAuthService.register).toHaveBeenCalledWith({
                name: 'Test User',
                email: 'test@example.com',
                password: 'StrongPass123!'
            });
        });
    });

    it('should show loading state during registration', async () => {
        mockAuthService.register.mockImplementation(() => new Promise(() => {}));

        renderWithProviders(<RegisterPage />);

        const nameInput = screen.getByLabelText(/name/i);
        const emailInput = screen.getByLabelText(/email/i);
        const passwordInput = screen.getByLabelText(/password/i);
        const submitButton = screen.getByRole('button', { name: /create account/i });

        await user.type(nameInput, 'Test User');
        await user.type(emailInput, 'test@example.com');
        await user.type(passwordInput, 'StrongPass123!');
        await user.click(submitButton);

        await waitFor(() => {
            expect(screen.getByRole('button', { name: /create account/i })).toBeDisabled();
            expect(screen.getByText(/create account/i).closest('button')).toHaveAttribute('disabled');
        });
    });

    it('should redirect authenticated users', () => {
        vi.mocked(apiUtils.isAuthenticated).mockReturnValue(true);

        const { container } = renderWithProviders(<RegisterPage />);

        expect(container.firstChild).toBeNull();
        expect(mockNavigate).toHaveBeenCalledWith('/');
    });

    it('should disable form fields during registration', async () => {
        mockAuthService.register.mockImplementation(() => new Promise(() => {}));

        renderWithProviders(<RegisterPage />);

        const nameInput = screen.getByLabelText(/name/i);
        const emailInput = screen.getByLabelText(/email/i);
        const passwordInput = screen.getByLabelText(/password/i);
        const toggleButton = screen.getByRole('button', { name: /show password/i });
        const submitButton = screen.getByRole('button', { name: /create account/i });
        const signInButton = screen.getByRole('link', { name: /sign in/i });

        await user.type(nameInput, 'Test User');
        await user.type(emailInput, 'test@example.com');
        await user.type(passwordInput, 'StrongPass123!');
        await user.click(submitButton);

        await waitFor(() => {
            expect(nameInput).toBeDisabled();
            expect(emailInput).toBeDisabled();
            expect(passwordInput).toBeDisabled();
            expect(toggleButton).toBeDisabled();
            expect(submitButton).toBeDisabled();
            expect(signInButton.closest('button')).toBeDisabled();
        });
    });
});
