import { useQuery } from "@tanstack/react-query";
import { DataTable } from "@/components/common/table/data-table";
import { FeatureHeader } from "@/components/common/header/feature-header";
import { wishlistColumns } from "@/features/common/components/table/columns/wishlist";
import { getInstructorWishlistsOptions } from "../api";

const InstructorWishlistsView = () => {
  const {
    data: wishlists,
    isLoading,
    isError,
    error,
  } = useQuery(getInstructorWishlistsOptions());

  if (isLoading) return <div>Loading wishlists...</div>;
  if (isError) return <div>Error: {error.message}</div>;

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
