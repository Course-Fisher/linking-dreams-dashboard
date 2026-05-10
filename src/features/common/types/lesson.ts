export interface ILesson {
  id: string;
  title: string;
  slug: string;
  description?: string;
  type: "video" | "text" | "quiz";
  content?: string;
  videoUrl?: string;
  videoDuration?: number;
  order: number;
  isFreePreview: boolean;
  isPublished: boolean;
  sectionId: string;
  createdAt: string;
  updatedAt: string;

  section: {
    id: string;
    title: string;
    courseId: string;
  }
}
