import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { authService } from '@/services/auth';
import { clearAuthData, getStoredUser, isAuthenticated } from '@/lib/api';
import type { LoginRequest, SignupRequest } from '@/types/user';

export const useAuth = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { data: user, isLoading: isUserLoading } = useQuery({
        queryKey: ['user'],
        queryFn: () => getStoredUser(),
        staleTime: Infinity,
        enabled: isAuthenticated()
    });

    const loginMutation = useMutation({
        mutationFn: authService.login,
        onSuccess: data => {
            queryClient.setQueryData(['user'], data.user);
            queryClient.invalidateQueries({ queryKey: ['user'] });
            toast.success('Login successful!');
            navigate('/');
        },
        onError: (error: any) => {
            const message = error.response?.data?.message || 'Login failed';
            toast.error(message);
        }
    });

    const registerMutation = useMutation({
        mutationFn: authService.register,
        onSuccess: data => {
            queryClient.setQueryData(['user'], data.user);
            queryClient.invalidateQueries({ queryKey: ['user'] });
            toast.success('Registration successful!');
            navigate('/');
        },
        onError: (error: any) => {
            const message = error.response?.data?.message || 'Registration failed';
            toast.error(message);
        }
    });

    const logoutMutation = useMutation({
        mutationFn: authService.logout,
        onSuccess: () => {
            clearAuthData();
            queryClient.setQueryData(['user'], null);
            queryClient.clear();
            toast.success('Logged out successfully');
            navigate('/login');
        },
        onError: (error: any) => {
            // Clear auth data even if logout fails
            clearAuthData();
            queryClient.setQueryData(['user'], null);
            queryClient.clear();
            const message = error.response?.data?.message || 'Logout failed';
            toast.error(message);
            navigate('/login');
        }
    });

    const login = (credentials: LoginRequest) => {
        loginMutation.mutate(credentials);
    };

    const register = (userData: SignupRequest) => {
        registerMutation.mutate(userData);
    };

    const logout = () => {
        logoutMutation.mutate();
    };

    return {
        user,
        isLoading: isUserLoading || loginMutation.isPending || registerMutation.isPending || logoutMutation.isPending,
        isAuthenticated: isAuthenticated(),
        login,
        register,
        logout,
        loginError: loginMutation.error,
        registerError: registerMutation.error,
        isLoginPending: loginMutation.isPending,
        isRegisterPending: registerMutation.isPending
    };
};
