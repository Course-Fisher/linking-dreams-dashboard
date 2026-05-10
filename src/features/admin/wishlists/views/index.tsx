import { FeatureHeader } from "#/components/common/header/feature-header";
import { LoadingState } from "#/components/common/loading-state";
import { DataTable } from "#/components/common/table/data-table";
import { wishlistColumns } from "#/features/common/components/table/columns/wishlist";
import { useQuery } from "@tanstack/react-query";
import { getAdminWishlistsOptions } from "../api";

const AdminWishlistsView = () => {
  const { data: wishlists, isLoading } = useQuery(getAdminWishlistsOptions());

  if (isLoading) return <LoadingState />;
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
