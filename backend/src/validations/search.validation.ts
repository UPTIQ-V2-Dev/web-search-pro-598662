import Joi from 'joi';

const performSearch = {
    query: Joi.object().keys({
        q: Joi.string().required().min(1).max(500),
        page: Joi.number().integer().min(1).default(1),
        dateFrom: Joi.string().isoDate(),
        dateTo: Joi.string().isoDate(),
        fileType: Joi.string().valid('html', 'pdf', 'doc', 'ppt', 'xls', 'txt', 'image'),
        language: Joi.string()
            .length(2)
            .pattern(/^[a-z]{2}$/), // ISO 639-1 language codes
        domain: Joi.string().hostname(),
        safeSearch: Joi.boolean().default(true),
        sortBy: Joi.string().valid('relevance', 'date').default('relevance'),
        sortOrder: Joi.string().valid('asc', 'desc').default('desc')
    })
};

const getSearchSuggestions = {
    query: Joi.object().keys({
        q: Joi.string().required().min(1).max(100)
    })
};

const addToSearchHistory = {
    body: Joi.object().keys({
        query: Joi.string().required().min(1).max(500),
        resultsCount: Joi.number().integer().min(0).required()
    })
};

const saveSearch = {
    body: Joi.object().keys({
        name: Joi.string().required().min(1).max(100),
        query: Joi.object().required().keys({
            q: Joi.string().required(),
            filters: Joi.object().optional()
        })
    })
};

const updateSavedSearch = {
    params: Joi.object().keys({
        id: Joi.string().required()
    }),
    body: Joi.object()
        .keys({
            name: Joi.string().min(1).max(100),
            isFavorite: Joi.boolean()
        })
        .min(1)
};

const deleteSavedSearch = {
    params: Joi.object().keys({
        id: Joi.string().required()
    })
};

export default {
    performSearch,
    getSearchSuggestions,
    addToSearchHistory,
    saveSearch,
    updateSavedSearch,
    deleteSavedSearch
};
