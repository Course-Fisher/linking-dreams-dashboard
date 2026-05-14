export interface IReview {
  id: string;
  rating: number;
  comment: string;
  studentId: string;
  courseId: string;
  isPublished: boolean;
  student?: {
    id: string;
    name: string;
  };
  course?: {
    id: string;
    title: string;
  };
  createdAt: string;
  updatedAt: string;
}
