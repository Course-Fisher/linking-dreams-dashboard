import { FeatureHeader } from "#/components/common/header/feature-header";
import { LoadingState } from "#/components/common/loading-state";
import { DataTable } from "#/components/common/table/data-table";
import { wishlistColumns } from "#/features/common/components/table/columns/wishlist";
import { useQuery } from "@tanstack/react-query";
import { getInstructorWishlistsOptions } from "../api";

const InstructorWishlistsView = () => {
  const { data: wishlists, isLoading } = useQuery(
    getInstructorWishlistsOptions(),
  );

  if (isLoading) return <LoadingState />;
  return (
    <div className="space-y-4">
      <FeatureHeader
        title="Course Wishlists"
        description="See which students have saved your courses to their wishlists."
      />
      <DataTable
        columns={wishlistColumns}
        data={wishlists || []}
        searchKey="student.name"
        searchPlaceholder="Search by student name..."
      />
    </div>
  );
};

export default InstructorWishlistsView;
