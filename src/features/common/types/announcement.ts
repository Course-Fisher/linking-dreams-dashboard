export interface IAnnouncement {
  id: string;
  title: string;
  content: string;
  isPublished: boolean;
  courseId?: string;
  instructorId: string;
  course?: {
    id: string;
    title: string;
  };
  instructor?: {
    id: string;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
}
