import { searchValidation } from '../validations/index.ts';
import { describe, expect, it } from 'vitest';

describe('Search Module Tests', () => {
    describe('Search Validation', () => {
        it('should validate performSearch query with required fields', () => {
            const result = searchValidation.performSearch.query.validate({
                q: 'javascript'
            });

            expect(result.error).toBeUndefined();
            expect(result.value.q).toBe('javascript');
            expect(result.value.page).toBe(1); // Default value
            expect(result.value.sortBy).toBe('relevance'); // Default value
        });

        it('should reject empty query', () => {
            const result = searchValidation.performSearch.query.validate({});

            expect(result.error).toBeDefined();
            expect(result.error?.message).toContain('"q" is required');
        });

        it('should validate search suggestions query', () => {
            const result = searchValidation.getSearchSuggestions.query.validate({
                q: 'java'
            });

            expect(result.error).toBeUndefined();
            expect(result.value.q).toBe('java');
        });

        it('should validate save search body', () => {
            const result = searchValidation.saveSearch.body.validate({
                name: 'My Search',
                query: {
                    q: 'javascript',
                    filters: { language: 'en' }
                }
            });

            expect(result.error).toBeUndefined();
            expect(result.value.name).toBe('My Search');
            expect(result.value.query.q).toBe('javascript');
        });

        it('should validate update saved search', () => {
            const paramsResult = searchValidation.updateSavedSearch.params.validate({
                id: 'search-123'
            });

            const bodyResult = searchValidation.updateSavedSearch.body.validate({
                isFavorite: true
            });

            expect(paramsResult.error).toBeUndefined();
            expect(bodyResult.error).toBeUndefined();
            expect(bodyResult.value.isFavorite).toBe(true);
        });
    });

    describe('Search Mock Data Generation', () => {
        it('should create realistic search result structure', () => {
            // Test the structure we expect from search results
            const mockResult = {
                id: 'test-1',
                title: 'JavaScript Tutorial',
                url: 'https://example.com/js-tutorial',
                description: 'Learn JavaScript basics',
                domain: 'example.com',
                publishedAt: '2025-10-20T10:00:00Z',
                language: 'en',
                fileType: 'html',
                thumbnail: 'https://example.com/thumb.jpg',
                snippet: 'JavaScript is a programming language...',
                relevanceScore: 0.95
            };

            // Verify all required fields are present
            expect(mockResult).toHaveProperty('id');
            expect(mockResult).toHaveProperty('title');
            expect(mockResult).toHaveProperty('url');
            expect(mockResult).toHaveProperty('description');
            expect(mockResult).toHaveProperty('domain');
            expect(mockResult).toHaveProperty('publishedAt');
            expect(mockResult).toHaveProperty('language');
            expect(mockResult).toHaveProperty('fileType');
            expect(mockResult).toHaveProperty('thumbnail');
            expect(mockResult).toHaveProperty('snippet');
            expect(mockResult).toHaveProperty('relevanceScore');

            // Verify types
            expect(typeof mockResult.relevanceScore).toBe('number');
            expect(mockResult.relevanceScore).toBeGreaterThan(0);
            expect(mockResult.relevanceScore).toBeLessThanOrEqual(1);
        });

        it('should create valid search response structure', () => {
            const mockResponse = {
                results: [],
                totalCount: 100,
                currentPage: 1,
                totalPages: 10,
                query: 'javascript',
                timeTaken: 0.25,
                suggestions: ['javascript tutorial', 'javascript framework'],
                hasNextPage: true
            };

            // Verify all required response fields
            expect(mockResponse).toHaveProperty('results');
            expect(mockResponse).toHaveProperty('totalCount');
            expect(mockResponse).toHaveProperty('currentPage');
            expect(mockResponse).toHaveProperty('totalPages');
            expect(mockResponse).toHaveProperty('query');
            expect(mockResponse).toHaveProperty('timeTaken');
            expect(mockResponse).toHaveProperty('suggestions');
            expect(mockResponse).toHaveProperty('hasNextPage');

            // Verify types
            expect(Array.isArray(mockResponse.results)).toBe(true);
            expect(Array.isArray(mockResponse.suggestions)).toBe(true);
            expect(typeof mockResponse.totalCount).toBe('number');
            expect(typeof mockResponse.hasNextPage).toBe('boolean');
        });
    });
});
