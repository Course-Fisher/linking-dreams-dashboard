import { FeatureHeader } from "@/components/common/header/feature-header";

interface EnrollmentHeaderProps {
  title?: string;
  description?: string;
}

export function EnrollmentHeader({
  title = "Enrollments",
  description = "Track student course participation across the platform.",
}: EnrollmentHeaderProps) {
  return (
    <FeatureHeader title={title} description={description} />
  );
}

