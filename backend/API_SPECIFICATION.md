# API Specification

## Database Models

```prisma
model User {
  id              Int               @id @default(autoincrement())
  email           String            @unique
  name            String?
  password        String
  role            String            @default("USER")
  isEmailVerified Boolean           @default(false)
  createdAt       DateTime          @default(now())
  updatedAt       DateTime          @updatedAt
  tokens          Token[]
  searchHistory   SearchHistory[]
  savedSearches   SavedSearch[]
}

model Token {
  id          Int       @id @default(autoincrement())
  token       String
  type        String
  expires     DateTime
  blacklisted Boolean   @default(false)
  createdAt   DateTime  @default(now())
  user        User      @relation(fields: [userId], references: [id])
  userId      Int
}

model SearchHistory {
  id           String   @id @default(cuid())
  query        String
  resultsCount Int
  timestamp    DateTime @default(now())
  user         User     @relation(fields: [userId], references: [id])
  userId       Int
}

model SavedSearch {
  id        String   @id @default(cuid())
  name      String
  query     Json
  createdAt DateTime @default(now())
  lastUsed  DateTime @default(now())
  isFavorite Boolean @default(false)
  user      User     @relation(fields: [userId], references: [id])
  userId    Int
}
```

---

EP: POST /auth/register
DESC: Register a new user account.
IN: body:{name:str!, email:str!, password:str!}
OUT: 201:{user:{id:int, email:str, name:str, role:str, isEmailVerified:bool, createdAt:str, updatedAt:str}, tokens:{access:{token:str, expires:str}, refresh:{token:str, expires:str}}}
ERR: {"400":"Invalid input or email already exists", "500":"Internal server error"}
EX_REQ: curl -X POST /auth/register -H "Content-Type: application/json" -d '{"name":"John Doe","email":"john@example.com","password":"password123"}'
EX_RES_201: {"user":{"id":1,"email":"john@example.com","name":"John Doe","role":"USER","isEmailVerified":false,"createdAt":"2025-10-23T10:00:00Z","updatedAt":"2025-10-23T10:00:00Z"},"tokens":{"access":{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...","expires":"2025-10-23T10:15:00Z"},"refresh":{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...","expires":"2025-10-30T10:00:00Z"}}}

---

EP: POST /auth/login
DESC: Authenticate user and return tokens.
IN: body:{email:str!, password:str!}
OUT: 200:{user:{id:int, email:str, name:str, role:str, isEmailVerified:bool, createdAt:str, updatedAt:str}, tokens:{access:{token:str, expires:str}, refresh:{token:str, expires:str}}}
ERR: {"401":"Invalid email or password", "400":"Invalid input", "500":"Internal server error"}
EX_REQ: curl -X POST /auth/login -H "Content-Type: application/json" -d '{"email":"john@example.com","password":"password123"}'
EX_RES_200: {"user":{"id":1,"email":"john@example.com","name":"John Doe","role":"USER","isEmailVerified":true,"createdAt":"2025-10-23T10:00:00Z","updatedAt":"2025-10-23T10:00:00Z"},"tokens":{"access":{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...","expires":"2025-10-23T10:15:00Z"},"refresh":{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...","expires":"2025-10-30T10:00:00Z"}}}

---

EP: POST /auth/logout
DESC: Logout user by blacklisting refresh token.
IN: body:{refreshToken:str!}
OUT: 204:{}
ERR: {"404":"Token not found", "400":"Invalid token", "500":"Internal server error"}
EX_REQ: curl -X POST /auth/logout -H "Content-Type: application/json" -d '{"refreshToken":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."}'
EX_RES_204: {}

---

EP: POST /auth/refresh
DESC: Refresh authentication tokens.
IN: body:{refreshToken:str!}
OUT: 200:{access:{token:str, expires:str}, refresh:{token:str, expires:str}}
ERR: {"401":"Invalid refresh token", "400":"Invalid input", "500":"Internal server error"}
EX_REQ: curl -X POST /auth/refresh -H "Content-Type: application/json" -d '{"refreshToken":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."}'
EX_RES_200: {"access":{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...","expires":"2025-10-23T10:15:00Z"},"refresh":{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...","expires":"2025-10-30T10:00:00Z"}}

---

EP: POST /auth/forgot-password
DESC: Send password reset email to user.
IN: body:{email:str!}
OUT: 204:{}
ERR: {"404":"User not found", "400":"Invalid email", "500":"Internal server error"}
EX_REQ: curl -X POST /auth/forgot-password -H "Content-Type: application/json" -d '{"email":"john@example.com"}'
EX_RES_204: {}

---

EP: POST /auth/reset-password
DESC: Reset user password using reset token.
IN: query:{token:str!}, body:{password:str!}
OUT: 204:{}
ERR: {"401":"Invalid or expired token", "400":"Invalid password", "500":"Internal server error"}
EX_REQ: curl -X POST /auth/reset-password?token=abc123 -H "Content-Type: application/json" -d '{"password":"newpassword123"}'
EX_RES_204: {}

---

EP: POST /auth/verify-email
DESC: Verify user email using verification token.
IN: query:{token:str!}
OUT: 204:{}
ERR: {"401":"Invalid or expired token", "500":"Internal server error"}
EX_REQ: curl -X POST /auth/verify-email?token=abc123
EX_RES_204: {}

---

EP: POST /auth/send-verification-email
DESC: Send email verification email to authenticated user.
IN: headers:{Authorization:str!}
OUT: 204:{}
ERR: {"401":"Unauthorized", "500":"Internal server error"}
EX_REQ: curl -X POST /auth/send-verification-email -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
EX_RES_204: {}

---

EP: GET /users
DESC: Get paginated list of users (admin only).
IN: headers:{Authorization:str!}, query:{name?:str, role?:str, sortBy?:str, limit?:int, page?:int}
OUT: 200:{results:arr[{id:int, email:str, name:str, role:str, isEmailVerified:bool, createdAt:str, updatedAt:str}], page:int, limit:int, totalPages:int, totalResults:int}
ERR: {"401":"Unauthorized", "403":"Insufficient permissions", "500":"Internal server error"}
EX_REQ: curl -X GET /users?page=1&limit=10 -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
EX_RES_200: {"results":[{"id":1,"email":"john@example.com","name":"John Doe","role":"USER","isEmailVerified":true,"createdAt":"2025-10-23T10:00:00Z","updatedAt":"2025-10-23T10:00:00Z"}],"page":1,"limit":10,"totalPages":1,"totalResults":1}

---

EP: POST /users
DESC: Create a new user (admin only).
IN: headers:{Authorization:str!}, body:{name:str!, email:str!, password:str!, role:str!}
OUT: 201:{id:int, email:str, name:str, role:str, isEmailVerified:bool, createdAt:str, updatedAt:str}
ERR: {"400":"Invalid input or email already exists", "401":"Unauthorized", "403":"Insufficient permissions", "500":"Internal server error"}
EX_REQ: curl -X POST /users -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." -H "Content-Type: application/json" -d '{"name":"Jane Doe","email":"jane@example.com","password":"password123","role":"USER"}'
EX_RES_201: {"id":2,"email":"jane@example.com","name":"Jane Doe","role":"USER","isEmailVerified":false,"createdAt":"2025-10-23T10:00:00Z","updatedAt":"2025-10-23T10:00:00Z"}

---

EP: GET /users/{userId}
DESC: Get user by ID (users can only access their own data, admins can access any).
IN: headers:{Authorization:str!}, params:{userId:int!}
OUT: 200:{id:int, email:str, name:str, role:str, isEmailVerified:bool, createdAt:str, updatedAt:str}
ERR: {"401":"Unauthorized", "403":"Insufficient permissions", "404":"User not found", "500":"Internal server error"}
EX_REQ: curl -X GET /users/1 -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
EX_RES_200: {"id":1,"email":"john@example.com","name":"John Doe","role":"USER","isEmailVerified":true,"createdAt":"2025-10-23T10:00:00Z","updatedAt":"2025-10-23T10:00:00Z"}

---

EP: PATCH /users/{userId}
DESC: Update user information (users can only update their own data, admins can update any).
IN: headers:{Authorization:str!}, params:{userId:int!}, body:{name?:str, email?:str, password?:str}
OUT: 200:{id:int, email:str, name:str, role:str, isEmailVerified:bool, createdAt:str, updatedAt:str}
ERR: {"400":"Invalid input or email already exists", "401":"Unauthorized", "403":"Insufficient permissions", "404":"User not found", "500":"Internal server error"}
EX_REQ: curl -X PATCH /users/1 -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." -H "Content-Type: application/json" -d '{"name":"John Smith"}'
EX_RES_200: {"id":1,"email":"john@example.com","name":"John Smith","role":"USER","isEmailVerified":true,"createdAt":"2025-10-23T10:00:00Z","updatedAt":"2025-10-23T10:05:00Z"}

---

EP: DELETE /users/{userId}
DESC: Delete user (users can only delete themselves, admins can delete any).
IN: headers:{Authorization:str!}, params:{userId:int!}
OUT: 200:{}
ERR: {"401":"Unauthorized", "403":"Insufficient permissions", "404":"User not found", "500":"Internal server error"}
EX_REQ: curl -X DELETE /users/1 -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
EX_RES_200: {}

---

EP: GET /search
DESC: Perform search with filters and pagination.
IN: headers:{Authorization:str!}, query:{q:str!, page?:int, dateFrom?:str, dateTo?:str, fileType?:str, language?:str, domain?:str, safeSearch?:bool, sortBy?:str, sortOrder?:str}
OUT: 200:{results:arr[{id:str, title:str, url:str, description:str, domain:str, publishedAt:str, language:str, fileType:str, thumbnail:str, snippet:str, relevanceScore:float}], totalCount:int, currentPage:int, totalPages:int, query:str, timeTaken:float, suggestions:arr[str], hasNextPage:bool}
ERR: {"400":"Invalid query parameters", "401":"Unauthorized", "500":"Internal server error"}
EX_REQ: curl -X GET "/search?q=javascript&page=1&sortBy=relevance" -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
EX_RES_200: {"results":[{"id":"1","title":"JavaScript Tutorial","url":"https://example.com","description":"Learn JavaScript","domain":"example.com","publishedAt":"2025-10-20T10:00:00Z","language":"en","fileType":"html","thumbnail":"https://example.com/thumb.jpg","snippet":"JavaScript is a programming language...","relevanceScore":0.95}],"totalCount":100,"currentPage":1,"totalPages":10,"query":"javascript","timeTaken":0.25,"suggestions":["javascript tutorial","javascript framework"],"hasNextPage":true}

---

EP: GET /search/suggestions
DESC: Get search query suggestions based on input.
IN: headers:{Authorization:str!}, query:{q:str!}
OUT: 200:arr[{query:str, count:int}]
ERR: {"400":"Invalid query parameter", "401":"Unauthorized", "500":"Internal server error"}
EX_REQ: curl -X GET "/search/suggestions?q=java" -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
EX_RES_200: [{"query":"javascript","count":1500},{"query":"java tutorial","count":800}]

---

EP: GET /user/searches/history
DESC: Get user's search history.
IN: headers:{Authorization:str!}
OUT: 200:arr[{id:str, query:str, timestamp:str, resultsCount:int}]
ERR: {"401":"Unauthorized", "500":"Internal server error"}
EX_REQ: curl -X GET /user/searches/history -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
EX_RES_200: [{"id":"hist1","query":"javascript","timestamp":"2025-10-23T10:00:00Z","resultsCount":100}]

---

EP: POST /user/searches/history
DESC: Add search to user's history.
IN: headers:{Authorization:str!}, body:{query:str!, resultsCount:int!}
OUT: 201:{}
ERR: {"400":"Invalid input", "401":"Unauthorized", "500":"Internal server error"}
EX_REQ: curl -X POST /user/searches/history -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." -H "Content-Type: application/json" -d '{"query":"react hooks","resultsCount":50}'
EX_RES_201: {}

---

EP: DELETE /user/searches/history
DESC: Clear user's search history.
IN: headers:{Authorization:str!}
OUT: 200:{}
ERR: {"401":"Unauthorized", "500":"Internal server error"}
EX_REQ: curl -X DELETE /user/searches/history -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
EX_RES_200: {}

---

EP: GET /user/searches/saved
DESC: Get user's saved searches.
IN: headers:{Authorization:str!}
OUT: 200:arr[{id:str, name:str, query:obj, createdAt:str, lastUsed:str, isFavorite:bool}]
ERR: {"401":"Unauthorized", "500":"Internal server error"}
EX_REQ: curl -X GET /user/searches/saved -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
EX_RES_200: [{"id":"saved1","name":"My JS Search","query":{"q":"javascript","filters":{"language":"en"}},"createdAt":"2025-10-23T10:00:00Z","lastUsed":"2025-10-23T10:05:00Z","isFavorite":false}]

---

EP: POST /user/searches/saved
DESC: Save a search query.
IN: headers:{Authorization:str!}, body:{name:str!, query:obj!}
OUT: 201:{id:str, name:str, query:obj, createdAt:str, lastUsed:str, isFavorite:bool}
ERR: {"400":"Invalid input", "401":"Unauthorized", "500":"Internal server error"}
EX_REQ: curl -X POST /user/searches/saved -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." -H "Content-Type: application/json" -d '{"name":"React Search","query":{"q":"react","filters":{"language":"en"}}}'
EX_RES_201: {"id":"saved2","name":"React Search","query":{"q":"react","filters":{"language":"en"}},"createdAt":"2025-10-23T10:10:00Z","lastUsed":"2025-10-23T10:10:00Z","isFavorite":false}

---

EP: PUT /user/searches/saved/{id}
DESC: Update a saved search.
IN: headers:{Authorization:str!}, params:{id:str!}, body:{name?:str, isFavorite?:bool}
OUT: 200:{id:str, name:str, query:obj, createdAt:str, lastUsed:str, isFavorite:bool}
ERR: {"400":"Invalid input", "401":"Unauthorized", "404":"Saved search not found", "500":"Internal server error"}
EX_REQ: curl -X PUT /user/searches/saved/saved1 -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." -H "Content-Type: application/json" -d '{"isFavorite":true}'
EX_RES_200: {"id":"saved1","name":"My JS Search","query":{"q":"javascript","filters":{"language":"en"}},"createdAt":"2025-10-23T10:00:00Z","lastUsed":"2025-10-23T10:05:00Z","isFavorite":true}

---

EP: DELETE /user/searches/saved/{id}
DESC: Delete a saved search.
IN: headers:{Authorization:str!}, params:{id:str!}
OUT: 200:{}
ERR: {"401":"Unauthorized", "404":"Saved search not found", "500":"Internal server error"}
EX_REQ: curl -X DELETE /user/searches/saved/saved1 -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
EX_RES_200: {}
