export interface ISection {
  id: string;
  title: string;
  slug: string;
  description?: string;
  order: number;
  isPublished: boolean;
  courseId: string;
  createdAt: string;
  updatedAt: string;
}
