import { searchValidation } from '../validations/index.ts';
import { describe, expect, it } from 'vitest';

describe('Search Validation', () => {
    describe('performSearch validation', () => {
        it('should validate valid search query', () => {
            const result = searchValidation.performSearch.query.validate({
                q: 'javascript',
                page: 1,
                sortBy: 'relevance',
                sortOrder: 'desc'
            });

            expect(result.error).toBeUndefined();
        });

        it('should require query parameter', () => {
            const result = searchValidation.performSearch.query.validate({
                page: 1
            });

            expect(result.error).toBeDefined();
            expect(result.error?.message).toContain('"q" is required');
        });

        it('should validate page number', () => {
            const result = searchValidation.performSearch.query.validate({
                q: 'javascript',
                page: 0 // Invalid page number
            });

            expect(result.error).toBeDefined();
            expect(result.error?.message).toContain('must be greater than or equal to 1');
        });

        it('should validate file type enum', () => {
            const validResult = searchValidation.performSearch.query.validate({
                q: 'javascript',
                fileType: 'pdf'
            });

            expect(validResult.error).toBeUndefined();

            const invalidResult = searchValidation.performSearch.query.validate({
                q: 'javascript',
                fileType: 'invalid-type'
            });

            expect(invalidResult.error).toBeDefined();
        });

        it('should validate language code format', () => {
            const validResult = searchValidation.performSearch.query.validate({
                q: 'javascript',
                language: 'en'
            });

            expect(validResult.error).toBeUndefined();

            const invalidResult = searchValidation.performSearch.query.validate({
                q: 'javascript',
                language: 'english' // Should be 2-character code
            });

            expect(invalidResult.error).toBeDefined();
        });

        it('should validate domain hostname', () => {
            const validResult = searchValidation.performSearch.query.validate({
                q: 'javascript',
                domain: 'example.com'
            });

            expect(validResult.error).toBeUndefined();
        });

        it('should validate sort parameters', () => {
            const validResult = searchValidation.performSearch.query.validate({
                q: 'javascript',
                sortBy: 'date',
                sortOrder: 'asc'
            });

            expect(validResult.error).toBeUndefined();

            const invalidSortBy = searchValidation.performSearch.query.validate({
                q: 'javascript',
                sortBy: 'invalid-sort'
            });

            expect(invalidSortBy.error).toBeDefined();

            const invalidSortOrder = searchValidation.performSearch.query.validate({
                q: 'javascript',
                sortOrder: 'invalid-order'
            });

            expect(invalidSortOrder.error).toBeDefined();
        });

        it('should validate ISO date format', () => {
            const validResult = searchValidation.performSearch.query.validate({
                q: 'javascript',
                dateFrom: '2025-01-01',
                dateTo: '2025-12-31'
            });

            expect(validResult.error).toBeUndefined();

            const invalidResult = searchValidation.performSearch.query.validate({
                q: 'javascript',
                dateFrom: 'invalid-date'
            });

            expect(invalidResult.error).toBeDefined();
        });

        it('should set default values', () => {
            const result = searchValidation.performSearch.query.validate({
                q: 'javascript'
            });

            expect(result.error).toBeUndefined();
            expect(result.value.page).toBe(1);
            expect(result.value.safeSearch).toBe(true);
            expect(result.value.sortBy).toBe('relevance');
            expect(result.value.sortOrder).toBe('desc');
        });
    });

    describe('getSearchSuggestions validation', () => {
        it('should validate valid suggestion query', () => {
            const result = searchValidation.getSearchSuggestions.query.validate({
                q: 'java'
            });

            expect(result.error).toBeUndefined();
        });

        it('should require query parameter', () => {
            const result = searchValidation.getSearchSuggestions.query.validate({});

            expect(result.error).toBeDefined();
            expect(result.error?.message).toContain('"q" is required');
        });

        it('should validate query length limits', () => {
            const validResult = searchValidation.getSearchSuggestions.query.validate({
                q: 'a'.repeat(100) // Max length
            });

            expect(validResult.error).toBeUndefined();

            const invalidResult = searchValidation.getSearchSuggestions.query.validate({
                q: 'a'.repeat(101) // Exceeds max length
            });

            expect(invalidResult.error).toBeDefined();
        });
    });

    describe('addToSearchHistory validation', () => {
        it('should validate valid history entry', () => {
            const result = searchValidation.addToSearchHistory.body.validate({
                query: 'javascript',
                resultsCount: 100
            });

            expect(result.error).toBeUndefined();
        });

        it('should require all fields', () => {
            const missingQuery = searchValidation.addToSearchHistory.body.validate({
                resultsCount: 100
            });

            expect(missingQuery.error).toBeDefined();
            expect(missingQuery.error?.message).toContain('"query" is required');

            const missingCount = searchValidation.addToSearchHistory.body.validate({
                query: 'javascript'
            });

            expect(missingCount.error).toBeDefined();
            expect(missingCount.error?.message).toContain('"resultsCount" is required');
        });

        it('should validate results count as non-negative integer', () => {
            const validResult = searchValidation.addToSearchHistory.body.validate({
                query: 'javascript',
                resultsCount: 0
            });

            expect(validResult.error).toBeUndefined();

            const invalidResult = searchValidation.addToSearchHistory.body.validate({
                query: 'javascript',
                resultsCount: -1
            });

            expect(invalidResult.error).toBeDefined();
        });
    });

    describe('saveSearch validation', () => {
        it('should validate valid save search request', () => {
            const result = searchValidation.saveSearch.body.validate({
                name: 'My Search',
                query: {
                    q: 'javascript',
                    filters: { language: 'en' }
                }
            });

            expect(result.error).toBeUndefined();
        });

        it('should require name and query', () => {
            const missingName = searchValidation.saveSearch.body.validate({
                query: { q: 'javascript' }
            });

            expect(missingName.error).toBeDefined();
            expect(missingName.error?.message).toContain('"name" is required');

            const missingQuery = searchValidation.saveSearch.body.validate({
                name: 'My Search'
            });

            expect(missingQuery.error).toBeDefined();
            expect(missingQuery.error?.message).toContain('"query" is required');
        });

        it('should validate name length', () => {
            const validResult = searchValidation.saveSearch.body.validate({
                name: 'a'.repeat(100), // Max length
                query: { q: 'javascript' }
            });

            expect(validResult.error).toBeUndefined();

            const invalidResult = searchValidation.saveSearch.body.validate({
                name: 'a'.repeat(101), // Exceeds max length
                query: { q: 'javascript' }
            });

            expect(invalidResult.error).toBeDefined();
        });

        it('should require q field in query object', () => {
            const result = searchValidation.saveSearch.body.validate({
                name: 'My Search',
                query: { filters: { language: 'en' } } // Missing q field
            });

            expect(result.error).toBeDefined();
            expect(result.error?.message).toContain('"query.q" is required');
        });
    });

    describe('updateSavedSearch validation', () => {
        it('should validate valid update request', () => {
            const paramsResult = searchValidation.updateSavedSearch.params.validate({
                id: 'search-id-123'
            });

            expect(paramsResult.error).toBeUndefined();

            const bodyResult = searchValidation.updateSavedSearch.body.validate({
                name: 'Updated Name',
                isFavorite: true
            });

            expect(bodyResult.error).toBeUndefined();
        });

        it('should require at least one field to update', () => {
            const result = searchValidation.updateSavedSearch.body.validate({});

            expect(result.error).toBeDefined();
            expect(result.error?.message).toContain('must have at least 1 key');
        });

        it('should validate individual update fields', () => {
            const validName = searchValidation.updateSavedSearch.body.validate({
                name: 'Valid Name'
            });

            expect(validName.error).toBeUndefined();

            const validFavorite = searchValidation.updateSavedSearch.body.validate({
                isFavorite: false
            });

            expect(validFavorite.error).toBeUndefined();
        });
    });

    describe('deleteSavedSearch validation', () => {
        it('should validate valid delete request', () => {
            const result = searchValidation.deleteSavedSearch.params.validate({
                id: 'search-id-123'
            });

            expect(result.error).toBeUndefined();
        });

        it('should require id parameter', () => {
            const result = searchValidation.deleteSavedSearch.params.validate({});

            expect(result.error).toBeDefined();
            expect(result.error?.message).toContain('"id" is required');
        });
    });
});
