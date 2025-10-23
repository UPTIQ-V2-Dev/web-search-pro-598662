import { searchController } from '../../controllers/index.ts';
import auth from '../../middlewares/auth.ts';
import validate from '../../middlewares/validate.ts';
import { searchValidation } from '../../validations/index.ts';
import express from 'express';

const router = express.Router();

// Main search endpoints
router.route('/').get(auth('search'), validate(searchValidation.performSearch), searchController.performSearch);

router
    .route('/suggestions')
    .get(auth('search'), validate(searchValidation.getSearchSuggestions), searchController.getSearchSuggestions);

export default router;

/**
 * @swagger
 * tags:
 *   name: Search
 *   description: Search functionality
 */

/**
 * @swagger
 * /search:
 *   get:
 *     summary: Perform search with filters and pagination
 *     description: Perform a search query with optional filters and pagination. Results are returned with relevance scores and metadata.
 *     tags: [Search]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *           minLength: 1
 *           maxLength: 500
 *         description: Search query string
 *         example: "javascript"
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: dateFrom
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter results from this date (ISO format)
 *         example: "2025-01-01"
 *       - in: query
 *         name: dateTo
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter results to this date (ISO format)
 *         example: "2025-12-31"
 *       - in: query
 *         name: fileType
 *         schema:
 *           type: string
 *           enum: [html, pdf, doc, ppt, xls, txt, image]
 *         description: Filter by file type
 *       - in: query
 *         name: language
 *         schema:
 *           type: string
 *           pattern: "^[a-z]{2}$"
 *         description: ISO 639-1 language code (e.g., "en", "es")
 *         example: "en"
 *       - in: query
 *         name: domain
 *         schema:
 *           type: string
 *         description: Filter by domain name
 *         example: "example.com"
 *       - in: query
 *         name: safeSearch
 *         schema:
 *           type: boolean
 *           default: true
 *         description: Enable safe search filtering
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [relevance, date]
 *           default: "relevance"
 *         description: Sort results by relevance or date
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: "desc"
 *         description: Sort order (ascending or descending)
 *     responses:
 *       "200":
 *         description: Search results retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 results:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         description: Unique identifier for the result
 *                       title:
 *                         type: string
 *                         description: Title of the search result
 *                       url:
 *                         type: string
 *                         format: uri
 *                         description: URL of the search result
 *                       description:
 *                         type: string
 *                         description: Description or summary
 *                       domain:
 *                         type: string
 *                         description: Domain of the source
 *                       publishedAt:
 *                         type: string
 *                         format: date-time
 *                         description: Publication date
 *                       language:
 *                         type: string
 *                         description: Language code
 *                       fileType:
 *                         type: string
 *                         description: File type
 *                       thumbnail:
 *                         type: string
 *                         format: uri
 *                         description: Thumbnail image URL
 *                       snippet:
 *                         type: string
 *                         description: Text snippet from the content
 *                       relevanceScore:
 *                         type: number
 *                         format: float
 *                         description: Relevance score (0.0 to 1.0)
 *                 totalCount:
 *                   type: integer
 *                   description: Total number of results found
 *                 currentPage:
 *                   type: integer
 *                   description: Current page number
 *                 totalPages:
 *                   type: integer
 *                   description: Total number of pages
 *                 query:
 *                   type: string
 *                   description: The original search query
 *                 timeTaken:
 *                   type: number
 *                   format: float
 *                   description: Time taken for search in seconds
 *                 suggestions:
 *                   type: array
 *                   items:
 *                     type: string
 *                   description: Related search suggestions
 *                 hasNextPage:
 *                   type: boolean
 *                   description: Whether there are more pages available
 *               example:
 *                 results:
 *                   - id: "javascript-1"
 *                     title: "JavaScript Tutorial - Complete Guide"
 *                     url: "https://example.com/javascript-tutorial"
 *                     description: "Comprehensive tutorial covering all aspects of JavaScript"
 *                     domain: "example.com"
 *                     publishedAt: "2025-10-20T10:00:00Z"
 *                     language: "en"
 *                     fileType: "html"
 *                     thumbnail: "https://example.com/javascript-thumb.jpg"
 *                     snippet: "JavaScript is a powerful technology that enables developers..."
 *                     relevanceScore: 0.95
 *                 totalCount: 100
 *                 currentPage: 1
 *                 totalPages: 10
 *                 query: "javascript"
 *                 timeTaken: 0.25
 *                 suggestions: ["javascript tutorial", "javascript framework"]
 *                 hasNextPage: true
 *       "400":
 *         $ref: '#/components/responses/BadRequest'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "500":
 *         $ref: '#/components/responses/InternalServerError'
 */

/**
 * @swagger
 * /search/suggestions:
 *   get:
 *     summary: Get search query suggestions
 *     description: Get search suggestions based on input query to help users refine their searches.
 *     tags: [Search]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *           minLength: 1
 *           maxLength: 100
 *         description: Partial query string for suggestions
 *         example: "java"
 *     responses:
 *       "200":
 *         description: Search suggestions retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   query:
 *                     type: string
 *                     description: Suggested search query
 *                   count:
 *                     type: integer
 *                     description: Number of results for this suggestion
 *               example:
 *                 - query: "javascript"
 *                   count: 1500
 *                 - query: "java tutorial"
 *                   count: 800
 *       "400":
 *         $ref: '#/components/responses/BadRequest'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "500":
 *         $ref: '#/components/responses/InternalServerError'
 */
