export interface INotification {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  type: "info" | "warning" | "success" | "error";
  recipientType: "all" | "course" | "student";
  courseId?: string;
  studentId?: string;
  course?: {
    id: string;
    title: string;
  };
  student?: {
    id: string;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
}
