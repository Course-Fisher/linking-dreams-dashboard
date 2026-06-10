export interface IResource {
  id: string;
  courseId: string;
  title: string;
  url: string;
  description?: string;
  order: number;
  isFree: boolean;
  createdAt: string;
  updatedAt: string;
}
