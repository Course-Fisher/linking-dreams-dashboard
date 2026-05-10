import { useQuery } from "@tanstack/react-query";
import { DataTable } from "#/components/common/table/data-table";
import { FeatureHeader } from "#/components/common/header/feature-header";
import { wishlistColumns } from "#/features/common/components/table/columns/wishlist";
import { getAdminWishlistsOptions } from "../api";

const AdminWishlistsView = () => {
  const {
    data: wishlists,
    isLoading,
    isError,
    error,
  } = useQuery(getAdminWishlistsOptions());

  if (isLoading) return <div>Loading wishlists...</div>;
  if (isError) return <div>Error: {error.message}</div>;

  return (
    <div className="space-y-4">
      <FeatureHeader
        title="Global Wishlists"
        description="Monitor student interest in platform courses."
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

export default AdminWishlistsView;
