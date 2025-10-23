import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/hooks/useAuth';
import { registerSchema, getPasswordStrength } from '@/lib/authUtils';
import type { SignupRequest } from '@/types/user';

export const RegisterPage = () => {
    const navigate = useNavigate();
    const { register: registerUser, isRegisterPending, isAuthenticated } = useAuth();
    const [showPassword, setShowPassword] = useState(false);

    const form = useForm<SignupRequest>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            name: '',
            email: '',
            password: ''
        }
    });

    const watchedPassword = form.watch('password');
    const passwordStrength = getPasswordStrength(watchedPassword || '');

    useEffect(() => {
        if (isAuthenticated) {
            navigate('/');
        }
    }, [isAuthenticated, navigate]);

    const onSubmit = (data: SignupRequest) => {
        registerUser(data);
    };

    if (isAuthenticated) {
        return null;
    }

    return (
        <div className='min-h-screen flex items-center justify-center bg-background p-4'>
            <Card className='w-full max-w-md'>
                <CardHeader className='space-y-1'>
                    <CardTitle className='text-2xl font-bold text-center'>Create account</CardTitle>
                    <CardDescription className='text-center'>
                        Enter your details below to create your account
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(onSubmit)}
                            className='space-y-4'
                        >
                            <FormField
                                control={form.control}
                                name='name'
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Name</FormLabel>
                                        <FormControl>
                                            <Input
                                                type='text'
                                                placeholder='Enter your full name'
                                                autoComplete='name'
                                                disabled={isRegisterPending}
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name='email'
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Email</FormLabel>
                                        <FormControl>
                                            <Input
                                                type='email'
                                                placeholder='Enter your email'
                                                autoComplete='email'
                                                disabled={isRegisterPending}
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name='password'
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Password</FormLabel>
                                        <FormControl>
                                            <div className='relative'>
                                                <Input
                                                    type={showPassword ? 'text' : 'password'}
                                                    placeholder='Enter your password'
                                                    autoComplete='new-password'
                                                    disabled={isRegisterPending}
                                                    {...field}
                                                />
                                                <Button
                                                    type='button'
                                                    variant='ghost'
                                                    size='sm'
                                                    className='absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent'
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    disabled={isRegisterPending}
                                                >
                                                    {showPassword ? (
                                                        <EyeOff className='h-4 w-4' />
                                                    ) : (
                                                        <Eye className='h-4 w-4' />
                                                    )}
                                                    <span className='sr-only'>
                                                        {showPassword ? 'Hide password' : 'Show password'}
                                                    </span>
                                                </Button>
                                            </div>
                                        </FormControl>
                                        {watchedPassword && (
                                            <div className='mt-2'>
                                                <div className='flex justify-between items-center text-xs mb-1'>
                                                    <span>Password strength:</span>
                                                    <span
                                                        className={`font-medium ${
                                                            passwordStrength.score === 1
                                                                ? 'text-red-500'
                                                                : passwordStrength.score === 2
                                                                  ? 'text-yellow-500'
                                                                  : 'text-green-500'
                                                        }`}
                                                    >
                                                        {passwordStrength.label}
                                                    </span>
                                                </div>
                                                <Progress
                                                    value={passwordStrength.score * 33.33}
                                                    className='h-2'
                                                />
                                            </div>
                                        )}
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <Button
                                type='submit'
                                className='w-full'
                                disabled={isRegisterPending}
                            >
                                {isRegisterPending && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
                                Create account
                            </Button>
                        </form>
                    </Form>

                    <div className='mt-6'>
                        <div className='relative'>
                            <div className='absolute inset-0 flex items-center'>
                                <span className='w-full border-t' />
                            </div>
                            <div className='relative flex justify-center text-xs uppercase'>
                                <span className='bg-background px-2 text-muted-foreground'>
                                    Already have an account?
                                </span>
                            </div>
                        </div>

                        <div className='mt-6'>
                            <Button
                                variant='outline'
                                className='w-full'
                                asChild
                                disabled={isRegisterPending}
                            >
                                <Link to='/login'>Sign in</Link>
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
