import type { QueryKey } from "@tanstack/react-query";

export interface CourseDetailViewProps {
  courseId: string;
}

export interface PaginatedViewProps extends CourseDetailViewProps {
  cursor?: string;
  limit?: number;
}

export interface CourseSection {
  id: string;
  title: string;
  description?: string;
  order: number;
  isPublished: boolean;
  courseId: string;
}

export interface CourseAnnouncement {
  id: string;
  title: string;
  content: string;
  isPublished: boolean;
  courseId: string;
  createdAt: string;
}

export interface CourseEnrollment {
  id: number;
  studentId: string;
  courseId: number;
  status: string;
  pricePaid: string;
  enrolledAt: string;
  completedAt: string | null;
  studentName: string;
}

export interface CourseReview {
  id: string;
  rating: number;
  comment: string;
  studentId: string;
  courseId: number;
  isPublished: boolean;
  createdAt: string;
}

export interface CourseWishlist {
  id: string;
  studentId: string;
  courseId: number;
  createdAt: string;
  studentName?: string;
  studentEmail?: string;
}

export interface IPaginatedResponse<T> {
  data: T[];
  pagination: {
    nextCursor: string | null;
    hasMore: boolean;
    total: number;
  };
}

export interface GetDataFn<T> {
  (courseId: string, params?: Record<string, any>): {
    queryKey: QueryKey;
    queryFn: () => Promise<IPaginatedResponse<T>>;
  };
}