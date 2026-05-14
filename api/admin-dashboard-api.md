# Admin Dashboard API Documentation

Base URL: `http://localhost:3000/api`

Authentication: Requires admin role via Better Auth

**Headers:**
```
Authorization: Bearer <session_token>
Content-Type: application/json
```

---

## Table of Contents

1. [Authentication & Authorization](#authentication--authorization)
2. [Dashboard Overview](#dashboard-overview)
3. [Courses](#courses)
4. [Students](#students)
5. [Enrollments](#enrollments)
6. [Revenue](#revenue)
7. [Content Module](#content-module)
8. [Error Responses](#error-responses)
9. [HTTP Status Codes](#http-status-codes)

---

## Authentication & Authorization

### Required Roles
- All endpoints in this documentation require the `admin` role
- Role is determined from the Better Auth session
- Unauthorized requests return `403 Forbidden`

### Session Validation
```json
// Successful authentication
{
  "user": {
    "id": "admin-uuid",
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

---

## Dashboard Overview

### GET /admin/dashboard/overview

Returns platform-wide statistics including total courses, students, enrollments, and revenue.

**Authorization:** Admin only

**Request:**
```
GET /admin/dashboard/overview
```

**Response (200 OK):**
```json
{
  "totalCourses": 25,
  "totalStudents": 150,
  "totalEnrollments": 450,
  "totalRevenue": "25000.00",
  "publishedCourses": 20,
  "draftCourses": 5,
  "activeEnrollments": 300,
  "completedEnrollments": 150
}
```

**Field Descriptions:**
| Field | Type | Description |
|-------|------|-------------|
| totalCourses | number | Total number of courses (published + draft) |
| totalStudents | number | Total number of students (role = 'student') |
| totalEnrollments | number | Total number of enrollments |
| totalRevenue | string | Total revenue as decimal string |
| publishedCourses | number | Number of published courses |
| draftCourses | number | Number of unpublished courses |
| activeEnrollments | number | Enrollments with status 'active' |
| completedEnrollments | number | Enrollments with status 'completed' |

---

## Courses

### GET /admin/dashboard/courses

Returns all courses with enrollment statistics, ratings, and revenue data.

**Authorization:** Admin only

**Query Parameters:**
| Parameter | Type | Required | Default | Description | Example |
|-----------|------|----------|---------|-------------|---------|
| cursor | string | No | - | Pagination cursor (ISO 8601 timestamp) | `2026-01-15T10:30:00.000Z` |
| limit | number | No | 10 | Number of results (1-100) | `20` |
| search | string | No | - | Search term for course title (case-insensitive) | `React` |
| isPublished | boolean | No | - | Filter by publication status | `true` |

**Request Example:**
```
GET /admin/dashboard/courses?search=react&isPublished=true&limit=20
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "title": "Introduction to React",
      "thumbnail": "https://cdn.example.com/thumbnails/react-course.jpg",
      "isPublished": true,
      "price": "49.99",
      "createdAt": "2026-01-15T10:30:00.000Z",
      "enrolledCount": 45,
      "completedCount": 30,
      "averageRating": "4.5",
      "totalReviews": 20,
      "revenue": "2249.55"
    },
    {
      "id": 2,
      "title": "Advanced React Patterns",
      "thumbnail": "https://cdn.example.com/thumbnails/advanced-react.jpg",
      "isPublished": true,
      "price": "79.99",
      "createdAt": "2026-02-01T09:00:00.000Z",
      "enrolledCount": 25,
      "completedCount": 18,
      "averageRating": "4.8",
      "totalReviews": 15,
      "revenue": "1999.75"
    }
  ],
  "pagination": {
    "nextCursor": "2026-02-01T09:00:00.000Z",
    "hasMore": true,
    "total": 25
  }
}
```

**Field Descriptions:**
| Field | Type | Description |
|-------|------|-------------|
| id | number | Unique course identifier |
| title | string | Course title |
| thumbnail | string | URL to course thumbnail image |
| isPublished | boolean | Publication status |
| price | string | Course price as decimal string |
| createdAt | string | ISO 8601 timestamp |
| enrolledCount | number | Total enrollments |
| completedCount | number | Completed enrollments |
| averageRating | string | Average rating (1-5, one decimal) |
| totalReviews | number | Total published reviews |
| revenue | string | Total revenue from course |

**Error Responses:**
- 401 Unauthorized: Invalid or missing session
- 403 Forbidden: User is not an admin

---

## Students

### GET /admin/dashboard/students

Returns all students with their enrollment statistics.

**Authorization:** Admin only

**Query Parameters:**
| Parameter | Type | Required | Default | Description | Example |
|-----------|------|----------|---------|-------------|---------|
| cursor | string | No | - | Pagination cursor | `2026-01-10T08:00:00.000Z` |
| limit | number | No | 10 | Number of results (1-100) | `50` |
| search | string | No | - | Search by name or email (case-insensitive) | `john` |

**Request Example:**
```
GET /admin/dashboard/students?search=john&limit=20
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "image": "https://cdn.example.com/avatars/john.jpg",
      "createdAt": "2026-01-10T08:00:00.000Z",
      "totalEnrollments": 5,
      "completedCourses": 3
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "name": "John Smith",
      "email": "john.smith@example.com",
      "image": null,
      "createdAt": "2026-01-12T14:30:00.000Z",
      "totalEnrollments": 2,
      "completedCourses": 1
    }
  ],
  "pagination": {
    "nextCursor": "2026-01-12T14:30:00.000Z",
    "hasMore": true,
    "total": 150
  }
}
```

**Field Descriptions:**
| Field | Type | Description |
|-------|------|-------------|
| id | string | User UUID |
| name | string | User's full name |
| email | string | User's email address |
| image | string/null | URL to avatar or null |
| createdAt | string | Account creation timestamp |
| totalEnrollments | number | Total courses enrolled |
| completedCourses | number | Courses with 'completed' status |

---

## Enrollments

### GET /admin/dashboard/enrollments

Returns all enrollments with student and course details.

**Authorization:** Admin only

**Query Parameters:**
| Parameter | Type | Required | Default | Description | Example |
|-----------|------|----------|---------|-------------|---------|
| cursor | string | No | - | Pagination cursor | `2026-01-15T10:30:00.000Z` |
| limit | number | No | 10 | Number of results (1-100) | `50` |
| status | string | No | - | Filter by enrollment status | `active` |

**Valid Status Values:** `active`, `completed`, `cancelled`, `refunded`

**Request Example:**
```
GET /admin/dashboard/enrollments?status=active&limit=30
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 101,
      "studentId": "550e8400-e29b-41d4-a716-446655440000",
      "courseId": 1,
      "status": "active",
      "pricePaid": "49.99",
      "enrolledAt": "2026-01-15T10:30:00.000Z",
      "completedAt": null,
      "studentName": "John Doe",
      "courseTitle": "Introduction to React"
    },
    {
      "id": 102,
      "studentId": "550e8400-e29b-41d4-a716-446655440001",
      "courseId": 2,
      "status": "completed",
      "pricePaid": "79.99",
      "enrolledAt": "2026-01-20T15:45:00.000Z",
      "completedAt": "2026-02-15T10:00:00.000Z",
      "studentName": "Jane Smith",
      "courseTitle": "Advanced React Patterns"
    }
  ],
  "pagination": {
    "nextCursor": "2026-01-20T15:45:00.000Z",
    "hasMore": true,
    "total": 450
  }
}
```

**Field Descriptions:**
| Field | Type | Description |
|-------|------|-------------|
| id | number | Unique enrollment ID |
| studentId | string | Student UUID |
| courseId | number | Course ID |
| status | string | Enrollment status |
| pricePaid | string | Amount paid |
| enrolledAt | string | Enrollment timestamp |
| completedAt | string/null | Completion timestamp or null |
| studentName | string | Derived from user record |
| courseTitle | string | Derived from course record |

---

## Revenue

### GET /admin/dashboard/revenue

Returns revenue analytics with breakdowns by month and course.

**Authorization:** Admin only

**Query Parameters:**
| Parameter | Type | Required | Default | Description | Example |
|-----------|------|----------|---------|-------------|---------|
| range | string | No* | - | Predefined date range | `monthly` |
| from | string | No* | - | Start date (YYYY-MM-DD) | `2026-01-01` |
| to | string | No* | - | End date (YYYY-MM-DD) | `2026-03-31` |

**Note:** Use either `range` parameter OR `from`/`to` combination (not both).

**Valid Range Values:**
- `day`: Today's revenue (from midnight)
- `weekly`: Last 7 days
- `monthly`: Current month (from 1st)
- `3month`: Last 3 months

**Request Examples:**
```
GET /admin/dashboard/revenue?range=monthly
GET /admin/dashboard/revenue?from=2026-01-01&to=2026-03-31
```

**Response (200 OK):**
```json
{
  "total": "25000.00",
  "byMonth": [
    {
      "month": "2026-01",
      "amount": "5000.00"
    },
    {
      "month": "2026-02",
      "amount": "7500.00"
    },
    {
      "month": "2026-03",
      "amount": "12500.00"
    }
  ],
  "byCourse": [
    {
      "courseId": 1,
      "courseTitle": "Introduction to React",
      "amount": "10000.00"
    },
    {
      "courseId": 2,
      "courseTitle": "Advanced React Patterns",
      "amount": "8000.00"
    },
    {
      "courseId": 3,
      "courseTitle": "Node.js Masterclass",
      "amount": "7000.00"
    }
  ]
}
```

**Field Descriptions:**
| Field | Type | Description |
|-------|------|-------------|
| total | string | Total revenue for the period |
| byMonth[] | array | Revenue grouped by month (YYYY-MM format) |
| byCourse[] | array | Revenue grouped by course |
| month | string | Month in YYYY-MM format |
| amount | string | Revenue for that month |
| courseId | number | Course ID |
| courseTitle | string | Course title |
| amount | string | Revenue from that course |

---

## Content Module

### Courses

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /courses | List all courses | All |
| POST | /courses | Create new course | Instructor |
| GET | /courses/:id | Get course by ID | All |
| PATCH | /courses/:id | Update course | Owner/Admin |
| DELETE | /courses/:id | Delete course | Owner/Admin |

**GET /courses Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| cursor | string | Pagination cursor |
| limit | number | Results per page (max 100) |
| search | string | Search by title |
| isPublished | boolean | Filter by status |

**POST /courses Request Body:**
```json
{
  "title": "Course Title",
  "description": "Course description",
  "price": 49.99,
  "isFree": false,
  "isPublished": false
}
```

---

### Sections

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /courses/:courseId/sections | List sections | All |
| POST | /courses/:courseId/sections | Create section | Owner |
| GET | /sections/:id | Get section | All |
| PATCH | /sections/:id | Update section | Owner |
| DELETE | /sections/:id | Delete section | Owner |

**GET /courses/:courseId/sections Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| cursor | string | Pagination cursor |
| limit | number | Results per page |
| search | string | Search by title |

---

### Lessons

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /sections/:sectionId/lessons | List lessons | All |
| POST | /sections/:sectionId/lessons | Create lesson | Owner |
| GET | /lessons/:id | Get lesson | All |
| PATCH | /lessons/:id | Update lesson | Owner |
| DELETE | /lessons/:id | Delete lesson | Owner |

**GET /sections/:sectionId/lessons Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| cursor | string | Pagination cursor |
| limit | number | Results per page |
| search | string | Search by title |

---

### Announcements

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /courses/:courseId/announcements | List announcements | All |
| POST | /courses/:courseId/announcements | Create announcement | Owner |
| GET | /announcements/:id | Get announcement | All |
| PATCH | /announcements/:id | Update announcement | Owner |
| DELETE | /announcements/:id | Delete announcement | Owner |

**GET /courses/:courseId/announcements Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| cursor | string | Pagination cursor |
| limit | number | Results per page |
| courseId | number | Filter by course |

---

### Reviews

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /courses/:courseId/reviews | List reviews | All |
| POST | /courses/:courseId/reviews | Create review | Student |
| GET | /reviews/:id | Get review | All |
| PATCH | /reviews/:id | Update review | Owner |
| DELETE | /reviews/:id | Delete review | Owner/Admin |

**GET /courses/:courseId/reviews Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| cursor | string | Pagination cursor |
| limit | number | Results per page |
| studentId | number | Filter by student |
| rating | number | Filter by rating (1-5) |
| isPublished | boolean | Filter by publication status |
| courseId | number | Filter by course |

---

### Wishlists

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /wishlists | List wishlists | Owner/Admin |
| POST | /wishlists | Add to wishlist | Student |
| GET | /wishlists/:id | Get wishlist item | Owner |
| DELETE | /wishlists/:id | Remove from wishlist | Owner |

**GET /wishlists Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| cursor | string | Pagination cursor |
| limit | number | Results per page |
| studentId | number | Filter by student (admin) |
| courseId | number | Filter by course |

---

### Enrollments (Content Module)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /enrollments | List enrollments | Admin/Instructor |
| POST | /enrollments | Create enrollment | Student |
| GET | /enrollments/my | My enrollments | Student |
| GET | /enrollments/courses/:courseId | Course enrollments | Admin/Instructor |
| GET | /enrollments/:id | Get enrollment | Owner/Admin |
| PATCH | /enrollments/:id | Update enrollment | Owner/Admin |
| DELETE | /enrollments/:id | Delete enrollment | Admin |

**GET /enrollments Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| cursor | string | Pagination cursor |
| limit | number | Results per page |
| studentId | number | Filter by student |
| status | string | Filter by status |
| courseId | number | Filter by course |

---

### Notifications

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /notifications | List notifications | Owner/Admin |
| POST | /notifications | Create notification | Admin |
| GET | /notifications/unread | Get unread count | All |
| GET | /notifications/:id | Get notification | Owner |
| PATCH | /notifications/:id | Mark as read | Owner |
| DELETE | /notifications/:id | Delete notification | Owner |

**GET /notifications Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| cursor | string | Pagination cursor |
| limit | number | Results per page |
| studentId | number | Filter by student (admin) |
| type | string | Filter by type |
| isRead | boolean | Filter by read status |

---

### Students

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /students | List all students | Admin/Instructor |
| GET | /students/:id | Get student | Admin |

**GET /students Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| cursor | string | Pagination cursor |
| limit | number | Results per page |
| search | string | Search by name or email |

---

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid query parameters",
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden - Admin role required",
  "error": "Forbidden"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Resource not found",
  "error": "Not Found"
}
```

### 422 Validation Error
```json
{
  "statusCode": 422,
  "message": ["limit must be between 1 and 100"],
  "error": "Validation Error"
}
```

---

## HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid parameters |
| 401 | Unauthorized - Invalid or missing authentication |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 422 | Validation Error - Invalid request body |
| 500 | Internal Server Error |

---

## Pagination

All list endpoints support cursor-based pagination.

**Request:**
```
GET /endpoint?cursor=2026-01-15T10:30:00.000Z&limit=20
```

**Response:**
```json
{
  "data": [...],
  "pagination": {
    "nextCursor": "2026-01-10T08:00:00.000Z",
    "hasMore": true,
    "total": 150
  }
}
```

**Usage:**
- Use `nextCursor` value in next request's `cursor` parameter
- `hasMore: false` indicates last page
- `total` is approximate for large datasets