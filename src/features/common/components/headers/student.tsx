import { FeatureHeader } from "@/components/common/header/feature-header";

interface StudentHeaderProps {
  title?: string;
  description?: string;
}

export function StudentHeader({
  title = "Student Directory",
  description = "View and manage students registered on the platform.",
}: StudentHeaderProps) {
  return (
    <FeatureHeader title={title} description={description} />
  );
}

