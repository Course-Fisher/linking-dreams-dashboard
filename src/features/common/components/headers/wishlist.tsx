import { FeatureHeader } from "@/components/common/header/feature-header";

interface WishlistHeaderProps {
  title?: string;
  description?: string;
}

export function WishlistHeader({
  title = "Global Wishlists",
  description = "Monitor student interest in platform courses.",
}: WishlistHeaderProps) {
  return (
    <FeatureHeader title={title} description={description} />
  );
}

