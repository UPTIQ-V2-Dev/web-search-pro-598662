import { searchService } from '../services/index.ts';
import catchAsyncWithAuth from '../utils/catchAsyncWithAuth.ts';
import pick from '../utils/pick.ts';
import httpStatus from 'http-status';

const performSearch = catchAsyncWithAuth(async (req, res) => {
    const filters = pick(req.validatedQuery, [
        'q',
        'page',
        'dateFrom',
        'dateTo',
        'fileType',
        'language',
        'domain',
        'safeSearch',
        'sortBy',
        'sortOrder'
    ]);

    const result = await searchService.performSearch(filters as any, req.user.id);
    res.send(result);
});

const getSearchSuggestions = catchAsyncWithAuth((req, res) => {
    const { q } = pick(req.validatedQuery, ['q']);
    const suggestions = searchService.getSearchSuggestions(q as string);
    res.send(suggestions);
});

const getSearchHistory = catchAsyncWithAuth(async (req, res) => {
    const history = await searchService.getUserSearchHistory(req.user.id);
    res.send(history);
});

const addToSearchHistory = catchAsyncWithAuth(async (req, res) => {
    const { query, resultsCount } = req.body;
    await searchService.saveSearchHistory(req.user.id, query, resultsCount);
    res.status(httpStatus.CREATED).send({});
});

const clearSearchHistory = catchAsyncWithAuth(async (req, res) => {
    await searchService.clearUserSearchHistory(req.user.id);
    res.send({});
});

const getSavedSearches = catchAsyncWithAuth(async (req, res) => {
    const savedSearches = await searchService.getUserSavedSearches(req.user.id);
    res.send(savedSearches);
});

const saveSearch = catchAsyncWithAuth(async (req, res) => {
    const { name, query } = req.body;
    const savedSearch = await searchService.saveSearch(req.user.id, name, query);
    res.status(httpStatus.CREATED).send(savedSearch);
});

const updateSavedSearch = catchAsyncWithAuth(async (req, res) => {
    const { id } = req.params;
    const updateData = pick(req.body, ['name', 'isFavorite']);
    const savedSearch = await searchService.updateSavedSearch(req.user.id, id, updateData);
    res.send(savedSearch);
});

const deleteSavedSearch = catchAsyncWithAuth(async (req, res) => {
    const { id } = req.params;
    await searchService.deleteSavedSearch(req.user.id, id);
    res.send({});
});

export default {
    performSearch,
    getSearchSuggestions,
    getSearchHistory,
    addToSearchHistory,
    clearSearchHistory,
    getSavedSearches,
    saveSearch,
    updateSavedSearch,
    deleteSavedSearch
};
