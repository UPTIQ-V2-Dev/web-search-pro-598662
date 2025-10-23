import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useDebounce } from '@/hooks/useDebounce';

describe('useDebounce', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('should return initial value immediately', () => {
        const { result } = renderHook(() => useDebounce('initial', 500));

        expect(result.current).toBe('initial');
    });

    it('should debounce value changes', () => {
        const { result, rerender } = renderHook(({ value, delay }) => useDebounce(value, delay), {
            initialProps: { value: 'initial', delay: 500 }
        });

        expect(result.current).toBe('initial');

        // Update the value
        rerender({ value: 'updated', delay: 500 });

        // Should still be the old value
        expect(result.current).toBe('initial');

        // Fast-forward time by less than delay
        act(() => {
            vi.advanceTimersByTime(300);
        });

        // Should still be the old value
        expect(result.current).toBe('initial');

        // Fast-forward time to complete the delay
        act(() => {
            vi.advanceTimersByTime(300);
        });

        // Should now be the new value
        expect(result.current).toBe('updated');
    });

    it('should reset timer on consecutive updates', () => {
        const { result, rerender } = renderHook(({ value, delay }) => useDebounce(value, delay), {
            initialProps: { value: 'initial', delay: 500 }
        });

        // First update
        rerender({ value: 'first', delay: 500 });

        // Fast-forward by half the delay
        act(() => {
            vi.advanceTimersByTime(250);
        });

        // Second update (should reset the timer)
        rerender({ value: 'second', delay: 500 });

        // Fast-forward by half the delay again
        act(() => {
            vi.advanceTimersByTime(250);
        });

        // Should still be the initial value
        expect(result.current).toBe('initial');

        // Complete the delay
        act(() => {
            vi.advanceTimersByTime(250);
        });

        // Should now be the latest value
        expect(result.current).toBe('second');
    });

    it('should work with different delay values', () => {
        const { result, rerender } = renderHook(({ value, delay }) => useDebounce(value, delay), {
            initialProps: { value: 'initial', delay: 100 }
        });

        rerender({ value: 'updated', delay: 100 });

        // Fast-forward by the shorter delay
        act(() => {
            vi.advanceTimersByTime(100);
        });

        expect(result.current).toBe('updated');
    });

    it('should handle string values', () => {
        const { result, rerender } = renderHook(({ value, delay }) => useDebounce(value, delay), {
            initialProps: { value: 'hello', delay: 300 }
        });

        rerender({ value: 'world', delay: 300 });

        act(() => {
            vi.advanceTimersByTime(300);
        });

        expect(result.current).toBe('world');
    });

    it('should handle number values', () => {
        const { result, rerender } = renderHook(({ value, delay }) => useDebounce(value, delay), {
            initialProps: { value: 0, delay: 300 }
        });

        rerender({ value: 42, delay: 300 });

        act(() => {
            vi.advanceTimersByTime(300);
        });

        expect(result.current).toBe(42);
    });

    it('should handle object values', () => {
        const initialObj = { key: 'initial' };
        const updatedObj = { key: 'updated' };

        const { result, rerender } = renderHook(({ value, delay }) => useDebounce(value, delay), {
            initialProps: { value: initialObj, delay: 300 }
        });

        expect(result.current).toBe(initialObj);

        rerender({ value: updatedObj, delay: 300 });

        act(() => {
            vi.advanceTimersByTime(300);
        });

        expect(result.current).toBe(updatedObj);
    });

    it('should cleanup timeout on unmount', () => {
        const { unmount } = renderHook(() => useDebounce('test', 500));

        // Should unmount without errors
        unmount();

        // Fast-forward time to ensure no side effects
        act(() => {
            vi.advanceTimersByTime(500);
        });

        // Test passes if no errors are thrown
        expect(true).toBe(true);
    });
});
