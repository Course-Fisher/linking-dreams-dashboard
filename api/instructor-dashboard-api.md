# Instructor Dashboard API Documentation

Base URL: `http://localhost:3000/api`

Authentication: Requires instructor role via Better Auth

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
- All endpoints in this documentation require the `instructor` role
- Role is determined from the Better Auth session
- Instructors can only access their own data (unless also admin)
- Unauthorized requests return `403 Forbidden`

### Session Validation
```json
// Successful authentication
{
  "user": {
    "id": "instructor-uuid",
    "name": "Jane Instructor",
    "email": "jane@example.com",
    "role": "instructor"
  }
}
```

---

## Dashboard Overview

### GET /instructor/dashboard/overview

Returns instructor's personal statistics including courses, students, enrollments, and revenue.

**Authorization:** Instructor only

**Request:**
```
GET /instructor/dashboard/overview
```

**Response (200 OK):**
```json
{
  "totalCourses": 10,
  "totalStudents": 80,
  "totalEnrollments": 200,
  "totalRevenue": "15000.00",
  "publishedCourses": 8,
  "draftCourses": 2,
  "activeEnrollments": 150,
  "completedEnrollments": 50,
  "averageRating": "4.6"
}
```

**Field Descriptions:**
| Field | Type | Description |
|-------|------|-------------|
| totalCourses | number | Total courses created by instructor |
| totalStudents | number | Unique students in instructor's courses |
| totalEnrollments | number | Total enrollments across all courses |
| totalRevenue | string | Total revenue from own courses |
| publishedCourses | number | Number of published courses |
| draftCourses | number | Number of unpublished courses |
| activeEnrollments | number | Active enrollments in own courses |
| completedEnrollments | number | Completed enrollments in own courses |
| averageRating | string | Average rating across all own courses |

**Note:** Statistics are scoped to courses owned by the authenticated instructor.

---

## Courses

### GET /instructor/dashboard/courses

Returns instructor's own courses with statistics.

**Authorization:** Instructor only

**Query Parameters:**
| Parameter | Type | Required | Default | Description | Example |
|-----------|------|----------|---------|-------------|---------|
| cursor | string | No | - | Pagination cursor (ISO 8601 timestamp) | `2026-01-15T10:30:00.000Z` |
| limit | number | No | 10 | Number of results (1-100) | `20` |
| search | string | No | - | Search by course title (case-insensitive) | `React` |
| isPublished | boolean | No | - | Filter by publication status | `true` |

**Request Example:**
```
GET /instructor/dashboard/courses?search=react&isPublished=true&limit=20
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "title": "Advanced React Patterns",
      "thumbnail": "https://cdn.example.com/thumbnails/advanced-react.jpg",
      "isPublished": true,
      "price": "79.99",
      "createdAt": "2026-01-15T10:30:00.000Z",
      "enrolledCount": 45,
      "completedCount": 30,
      "averageRating": "4.8",
      "totalReviews": 20,
      "revenue": "3599.55"
    },
    {
      "id": 2,
      "title": "React Performance Optimization",
      "thumbnail": "https://cdn.example.com/thumbnails/react-perf.jpg",
      "isPublished": false,
      "price": "59.99",
      "createdAt": "2026-02-01T09:00:00.000Z",
      "enrolledCount": 0,
      "completedCount": 0,
      "averageRating": null,
      "totalReviews": 0,
      "revenue": "0"
    }
  ],
  "pagination": {
    "nextCursor": "2026-02-01T09:00:00.000Z",
    "hasMore": true,
    "total": 10
  }
}
```

**Field Descriptions:**
| Field | Type | Description |
|-------|------|-------------|
| id | number | Unique course identifier |
| title | string | Course title |
| thumbnail | string | URL to course thumbnail |
| isPublished | boolean | Publication status |
| price | string | Course price as decimal string |
| createdAt | string | ISO 8601 timestamp |
| enrolledCount | number | Total enrollments |
| completedCount | number | Completed enrollments |
| averageRating | string/null | Average rating or null if no reviews |
| totalReviews | number | Total published reviews |
| revenue | string | Total revenue from course |

**Authorization:** Only returns courses where `teacherId` matches session user ID.

---

## Students

### GET /instructor/dashboard/students

Returns students enrolled in instructor's courses.

**Authorization:** Instructor only

**Query Parameters:**
| Parameter | Type | Required | Default | Description | Example |
|-----------|------|----------|---------|-------------|---------|
| cursor | string | No | - | Pagination cursor | `2026-01-10T08:00:00.000Z` |
| limit | number | No | 10 | Number of results (1-100) | `50` |
| search | string | No | - | Search by name or email (case-insensitive) | `jane` |

**Request Example:**
```
GET /instructor/dashboard/students?search=jane&limit=30
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Jane Smith",
      "email": "jane.smith@example.com",
      "image": "https://cdn.example.com/avatars/jane.jpg",
      "createdAt": "2026-01-10T08:00:00.000Z",
      "totalEnrollments": 3,
      "completedCourses": 2
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "image": null,
      "createdAt": "2026-01-12T14:30:00.000Z",
      "totalEnrollments": 2,
      "completedCourses": 1
    }
  ],
  "pagination": {
    "nextCursor": "2026-01-12T14:30:00.000Z",
    "hasMore": true,
    "total": 80
  }
}
```

**Field Descriptions:**
| Field | Type | Description |
|-------|------|-------------|
| id | string | Student UUID |
| name | string | Student's full name |
| email | string | Student's email |
| image | string/null | Avatar URL or null |
| createdAt | string | Account creation timestamp |
| totalEnrollments | number | Total enrollments in YOUR courses |
| completedCourses | number | Completed courses in YOUR courses |

**Authorization:** Only returns students enrolled in courses owned by the instructor.

---

## Enrollments

### GET /instructor/dashboard/enrollments

Returns enrollments for instructor's courses.

**Authorization:** Instructor only

**Query Parameters:**
| Parameter | Type | Required | Default | Description | Example |
|-----------|------|----------|---------|-------------|---------|
| cursor | string | No | - | Pagination cursor | `2026-01-15T10:30:00.000Z` |
| limit | number | No | 10 | Number of results (1-100) | `50` |
| status | string | No | - | Filter by enrollment status | `active` |

**Valid Status Values:** `active`, `completed`, `cancelled`, `refunded`

**Request Example:**
```
GET /instructor/dashboard/enrollments?status=active&limit=30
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
      "pricePaid": "79.99",
      "enrolledAt": "2026-01-15T10:30:00.000Z",
      "completedAt": null,
      "studentName": "Jane Smith",
      "courseTitle": "Advanced React Patterns"
    },
    {
      "id": 102,
      "studentId": "550e8400-e29b-41d4-a716-446655440001",
      "courseId": 2,
      "status": "completed",
      "pricePaid": "59.99",
      "enrolledAt": "2026-01-20T15:45:00.000Z",
      "completedAt": "2026-02-15T10:00:00.000Z",
      "studentName": "John Doe",
      "courseTitle": "React Performance Optimization"
    }
  ],
  "pagination": {
    "nextCursor": "2026-01-20T15:45:00.000Z",
    "hasMore": true,
    "total": 200
  }
}
```

**Field Descriptions:**
| Field | Type | Description |
|-------|------|-------------|
| id | number | Unique enrollment ID |
| studentId | string | Student UUID |
| courseId | number | Course ID (your course) |
| status | string | Enrollment status |
| pricePaid | string | Amount paid |
| enrolledAt | string | Enrollment timestamp |
| completedAt | string/null | Completion timestamp |
| studentName | string | Student name |
| courseTitle | string | Course title |

**Authorization:** Only returns enrollments for courses owned by the instructor.

---

## Revenue

### GET /instructor/dashboard/revenue

Returns revenue analytics for instructor's courses.

**Authorization:** Instructor only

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
GET /instructor/dashboard/revenue?range=monthly
GET /instructor/dashboard/revenue?from=2026-01-01&to=2026-03-31
```

**Response (200 OK):**
```json
{
  "total": "15000.00",
  "byMonth": [
    {
      "month": "2026-01",
      "amount": "3000.00"
    },
    {
      "month": "2026-02",
      "amount": "4500.00"
    },
    {
      "month": "2026-03",
      "amount": "7500.00"
    }
  ],
  "byCourse": [
    {
      "courseId": 1,
      "courseTitle": "Advanced React Patterns",
      "amount": "8000.00"
    },
    {
      "courseId": 2,
      "courseTitle": "React Performance Optimization",
      "amount": "4000.00"
    },
    {
      "courseId": 3,
      "courseTitle": "React Hooks Deep Dive",
      "amount": "3000.00"
    }
  ]
}
```

**Field Descriptions:**
| Field | Type | Description |
|-------|------|-------------|
| total | string | Total revenue from your courses |
| byMonth[] | array | Revenue grouped by month |
| byCourse[] | array | Revenue grouped by your courses |
| month | string | Month in YYYY-MM format |
| amount | string | Revenue for that month |
| courseId | number | Your course ID |
| courseTitle | string | Your course title |
| amount | string | Revenue from that course |

**Authorization:** Only calculates revenue from courses owned by the instructor.

---

## Content Module

### Courses

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /courses | List courses (own + published) | All |
| POST | /courses | Create new course | Instructor |
| GET | /courses/:id | Get course by ID | All |
| PATCH | /courses/:id | Update own course | Owner |
| DELETE | /course/:id | Delete own course | Owner |

**GET /courses Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| cursor | string | Pagination cursor |
| limit | number | Results per page (max 100) |
| search | string | Search by title |
| isPublished | boolean | Filter by status |

**Authorization:** 
- Instructors can create/update/delete their own courses
- Published courses visible to all
- Unpublished only visible to owner/admin

---

### Sections

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /courses/:courseId/sections | List sections | All |
| POST | /courses/:courseId/sections | Create section | Owner |
| GET | /sections/:id | Get section | All |
| PATCH | /sections/:id | Update section | Owner |
| DELETE | /sections/:id | Delete section | Owner |

**Authorization:** Only course owner can modify sections.

---

### Lessons

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /sections/:sectionId/lessons | List lessons | All |
| POST | /sections/:sectionId/lessons | Create lesson | Owner |
| GET | /lessons/:id | Get lesson | All |
| PATCH | /lessons/:id | Update lesson | Owner |
| DELETE | /lessons/:id | Delete lesson | Owner |

**Authorization:** Only section owner (via course) can modify lessons.

---

### Announcements

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /courses/:courseId/announcements | List announcements | All |
| POST | /courses/:courseId/announcements | Create announcement | Owner |
| GET | /announcements/:id | Get announcement | All |
| PATCH | /announcements/:id | Update announcement | Owner |
| DELETE | /announcements/:id | Delete announcement | Owner |

---

### Enrollments (Content Module)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /enrollments/courses/:courseId | Course enrollments | Owner/Admin |
| GET | /enrollments/my | Student's enrolled courses | Student |

**Authorization:** 
- Instructors can view enrollments for their own courses
- Students can view their own enrollments

---

### Student Courses (for Students)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|
| GET | /enrollments/my | Student's enrolled courses |

**Response:**
```json
{
  "data": [
    {
      "id": 1,
      "title": "Advanced React Patterns",
      "thumbnail": "https://...",
      "isPublished": true,
      "price": "79.99",
      "createdAt": "2026-01-15T10:30:00.000Z",
      "enrolledAt": "2026-01-20T10:00:00.000Z",
      "status": "active",
      "progress": 45
    }
  ],
  "pagination": {
    "nextCursor": null,
    "hasMore": false,
    "total": 3
  }
}
```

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

**Common Causes:**
- Invalid `limit` value (not between 1-100)
- Invalid `status` value (not one of: active, completed, cancelled)
- Invalid `isPublished` value (not boolean)
- Invalid `range` value (not one of: day, weekly, monthly, 3month)
- Invalid date format in `from` or `to`

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

**Common Causes:**
- Missing authentication header
- Invalid or expired session token

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden - Instructor role required",
  "error": "Forbidden"
}
```

**Common Causes:**
- User is not an instructor
- User is trying to access another instructor's data
- Admin-only endpoint accessed by instructor

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Resource not found",
  "error": "Not Found"
}
```

**Common Causes:**
- Course not found
- Invalid course ID
- Course does not belong to authenticated instructor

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

**How to Use:**

1. Initial request without cursor:
```
GET /instructor/dashboard/courses?limit=20
```

2. Response returns pagination info:
```json
{
  "data": [...],
  "pagination": {
    "nextCursor": "2026-01-15T10:30:00.000Z",
    "hasMore": true,
    "total": 50
  }
}
```

3. Use cursor for next page:
```
GET /instructor/dashboard/courses?limit=20&cursor=2026-01-15T10:30:00.000Z
```

4. Repeat until `hasMore` is false

**Notes:**
- Cursor is based on `createdAt` timestamp (descending order)
- `total` is approximate for large datasets
- Cursor is opaque (don't parse, just pass through)

---

## Filtering Examples

### Search Courses by Title
```
GET /instructor/dashboard/courses?search=react
```

### Filter Published Courses
```
GET /instructor/dashboard/courses?isPublished=true
```

### Combined Search and Filter
```
GET /instructor/dashboard/courses?search=react&isPublished=true
```

### Filter Active Enrollments
```
GET /instructor/dashboard/enrollments?status=active
```

### Filter Revenue by Date Range
```
GET /instructor/dashboard/revenue?range=3month
```

### Custom Date Range
```
GET /instructor/dashboard/revenue?from=2026-01-01&to=2026-03-31
```

---

## Rate Limiting

The API is protected by NestJS throttler:

- **Default:** 10 requests per minute
- **Bypass:** Admin role

If exceeded, response:
```json
{
  "statusCode": 429,
  "message": "ThrottlerException: Too Many Requests",
  "error": "Too Many Requests"
}
```