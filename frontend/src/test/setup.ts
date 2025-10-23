import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeAll, afterAll } from 'vitest';
import { server } from './__mocks__/server';

// Start server before all tests
beforeAll(() => {
    server.listen({ onUnhandledRequest: 'error' });
});

// Cleanup after each test case
afterEach(() => {
    cleanup();
    server.resetHandlers();
});

// Close server after all tests
afterAll(() => {
    server.close();
});

// Mock environment variables
Object.defineProperty(import.meta, 'env', {
    value: {
        VITE_USE_MOCK_DATA: 'true'
    },
    writable: true
});

// Mock window.scrollTo
Object.defineProperty(window, 'scrollTo', {
    value: () => {},
    writable: true
});
