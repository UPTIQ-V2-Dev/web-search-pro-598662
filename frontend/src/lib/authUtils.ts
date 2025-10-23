import { z } from 'zod';

export const loginSchema = z.object({
    email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
    password: z.string().min(1, 'Password is required').min(8, 'Password must be at least 8 characters long')
});

export const registerSchema = z.object({
    name: z
        .string()
        .min(1, 'Name is required')
        .min(2, 'Name must be at least 2 characters long')
        .max(50, 'Name must be less than 50 characters'),
    email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
    password: z
        .string()
        .min(1, 'Password is required')
        .min(8, 'Password must be at least 8 characters long')
        .regex(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
            'Password must contain at least one uppercase letter, one lowercase letter, and one number'
        )
});

export const getPasswordStrength = (
    password: string
): {
    score: number;
    label: string;
    color: string;
} => {
    let score = 0;

    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    if (/[a-z]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    if (score <= 2) {
        return { score: 1, label: 'Weak', color: 'bg-red-500' };
    } else if (score <= 4) {
        return { score: 2, label: 'Medium', color: 'bg-yellow-500' };
    } else {
        return { score: 3, label: 'Strong', color: 'bg-green-500' };
    }
};

export const formatAuthError = (error: any): string => {
    if (error.response?.data?.message) {
        return error.response.data.message;
    }

    if (error.response?.status === 401) {
        return 'Invalid email or password';
    }

    if (error.response?.status === 422) {
        return 'Please check your input and try again';
    }

    if (error.response?.status === 429) {
        return 'Too many attempts. Please try again later';
    }

    if (error.response?.status >= 500) {
        return 'Server error. Please try again later';
    }

    return error.message || 'An unexpected error occurred';
};
