import { FeatureHeader } from "@/components/common/header/feature-header";

interface ReviewHeaderProps {
  title?: string;
  description?: string;
}

export function ReviewHeader({
  title = "Course Reviews",
  description = "Monitor student feedback and course ratings.",
}: ReviewHeaderProps) {
  return (
    <FeatureHeader title={title} description={description} />
  );
}

