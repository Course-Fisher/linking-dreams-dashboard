export interface ICourse {
  id: string;
  title: string;
  slug: string;
  description?: string;
  thumbnail?: string;
  videoUrl?: string;
  price: number;
  discountedPrice: number;
  level?: string;
  isPublished: boolean;
  isFree: boolean;
  instructorId: string;
  categoryId?: string;
  createdAt: string;
  updatedAt: string;
}
