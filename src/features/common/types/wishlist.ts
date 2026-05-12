export interface IWishlist {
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
    price: number;
  };
  createdAt: string;
}
