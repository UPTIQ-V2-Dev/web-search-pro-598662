import { searchController } from '../../controllers/index.ts';
import auth from '../../middlewares/auth.ts';
import validate from '../../middlewares/validate.ts';
import { searchValidation } from '../../validations/index.ts';
import express from 'express';

const router = express.Router();

// Search history endpoints
router
    .route('/history')
    .get(auth('manageOwnSearches'), searchController.getSearchHistory)
    .post(auth('manageOwnSearches'), validate(searchValidation.addToSearchHistory), searchController.addToSearchHistory)
    .delete(auth('manageOwnSearches'), searchController.clearSearchHistory);

// Saved searches endpoints
router
    .route('/saved')
    .get(auth('manageOwnSearches'), searchController.getSavedSearches)
    .post(auth('manageOwnSearches'), validate(searchValidation.saveSearch), searchController.saveSearch);

router
    .route('/saved/:id')
    .put(auth('manageOwnSearches'), validate(searchValidation.updateSavedSearch), searchController.updateSavedSearch)
    .delete(
        auth('manageOwnSearches'),
        validate(searchValidation.deleteSavedSearch),
        searchController.deleteSavedSearch
    );

export default router;

/**
 * @swagger
 * tags:
 *   name: User Search
 *   description: User search history and saved searches management
 */

/**
 * @swagger
 * /user/searches/history:
 *   get:
 *     summary: Get user's search history
 *     description: Retrieve the authenticated user's search history with timestamps and result counts.
 *     tags: [User Search]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       "200":
 *         description: Search history retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                     description: Unique identifier for the search history entry
 *                   query:
 *                     type: string
 *                     description: The search query that was performed
 *                   timestamp:
 *                     type: string
 *                     format: date-time
 *                     description: When the search was performed
 *                   resultsCount:
 *                     type: integer
 *                     description: Number of results returned for this search
 *               example:
 *                 - id: "hist1"
 *                   query: "javascript"
 *                   timestamp: "2025-10-23T10:00:00Z"
 *                   resultsCount: 100
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "500":
 *         $ref: '#/components/responses/InternalServerError'
 *
 *   post:
 *     summary: Add search to user's history
 *     description: Add a search query to the authenticated user's search history.
 *     tags: [User Search]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - query
 *               - resultsCount
 *             properties:
 *               query:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 500
 *                 description: The search query to add to history
 *               resultsCount:
 *                 type: integer
 *                 minimum: 0
 *                 description: Number of results returned for this search
 *             example:
 *               query: "react hooks"
 *               resultsCount: 50
 *     responses:
 *       "201":
 *         description: Search added to history successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *       "400":
 *         $ref: '#/components/responses/BadRequest'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "500":
 *         $ref: '#/components/responses/InternalServerError'
 *
 *   delete:
 *     summary: Clear user's search history
 *     description: Clear all search history for the authenticated user.
 *     tags: [User Search]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       "200":
 *         description: Search history cleared successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "500":
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /user/searches/saved:
 *   get:
 *     summary: Get user's saved searches
 *     description: Retrieve all saved searches for the authenticated user.
 *     tags: [User Search]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       "200":
 *         description: Saved searches retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                     description: Unique identifier for the saved search
 *                   name:
 *                     type: string
 *                     description: User-defined name for the saved search
 *                   query:
 *                     type: object
 *                     description: The search query and filters object
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *                     description: When the search was saved
 *                   lastUsed:
 *                     type: string
 *                     format: date-time
 *                     description: When the search was last used
 *                   isFavorite:
 *                     type: boolean
 *                     description: Whether the search is marked as favorite
 *               example:
 *                 - id: "saved1"
 *                   name: "My JS Search"
 *                   query:
 *                     q: "javascript"
 *                     filters:
 *                       language: "en"
 *                   createdAt: "2025-10-23T10:00:00Z"
 *                   lastUsed: "2025-10-23T10:05:00Z"
 *                   isFavorite: false
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "500":
 *         $ref: '#/components/responses/InternalServerError'
 *
 *   post:
 *     summary: Save a search query
 *     description: Save a search query with filters for future use.
 *     tags: [User Search]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - query
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *                 description: User-defined name for the saved search
 *               query:
 *                 type: object
 *                 required:
 *                   - q
 *                 properties:
 *                   q:
 *                     type: string
 *                     description: The search query string
 *                   filters:
 *                     type: object
 *                     description: Optional search filters
 *                 description: The search query and filters object
 *             example:
 *               name: "React Search"
 *               query:
 *                 q: "react"
 *                 filters:
 *                   language: "en"
 *     responses:
 *       "201":
 *         description: Search saved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 name:
 *                   type: string
 *                 query:
 *                   type: object
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *                 lastUsed:
 *                   type: string
 *                   format: date-time
 *                 isFavorite:
 *                   type: boolean
 *               example:
 *                 id: "saved2"
 *                 name: "React Search"
 *                 query:
 *                   q: "react"
 *                   filters:
 *                     language: "en"
 *                 createdAt: "2025-10-23T10:10:00Z"
 *                 lastUsed: "2025-10-23T10:10:00Z"
 *                 isFavorite: false
 *       "400":
 *         $ref: '#/components/responses/BadRequest'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "500":
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /user/searches/saved/{id}:
 *   put:
 *     summary: Update a saved search
 *     description: Update the name or favorite status of a saved search.
 *     tags: [User Search]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Saved search ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *                 description: New name for the saved search
 *               isFavorite:
 *                 type: boolean
 *                 description: Whether to mark as favorite
 *             minProperties: 1
 *             example:
 *               isFavorite: true
 *     responses:
 *       "200":
 *         description: Saved search updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 name:
 *                   type: string
 *                 query:
 *                   type: object
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *                 lastUsed:
 *                   type: string
 *                   format: date-time
 *                 isFavorite:
 *                   type: boolean
 *       "400":
 *         $ref: '#/components/responses/BadRequest'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 *       "500":
 *         $ref: '#/components/responses/InternalServerError'
 *
 *   delete:
 *     summary: Delete a saved search
 *     description: Delete a saved search by ID.
 *     tags: [User Search]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Saved search ID
 *     responses:
 *       "200":
 *         description: Saved search deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 *       "500":
 *         $ref: '#/components/responses/InternalServerError'
 */
