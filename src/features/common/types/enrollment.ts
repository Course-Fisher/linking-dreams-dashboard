export interface IEnrollment {
  id: string;
  studentId: string;
  courseId: string;
  student?: {
    id: string;
    name: string;
    email: string;
  };
  course?: {
    id: string;
    title: string;
  };
  createdAt: string;
  updatedAt: string;
}
