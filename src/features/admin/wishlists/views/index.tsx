import { useQuery } from "@tanstack/react-query";
import { DataTable } from "@/components/common/table/data-table";
import { WishlistHeader } from "@/features/common/components/headers/wishlist";
import { wishlistColumns } from "@/features/common/components/table/columns/wishlist";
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
      <WishlistHeader />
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



