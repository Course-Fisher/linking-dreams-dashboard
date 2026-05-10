import { useQuery } from "@tanstack/react-query";
import { DataTable } from "#/components/common/table/data-table";
import { FeatureHeader } from "#/components/common/header/feature-header";
import { columns } from "../components/columns";
import { getAdminReviewsOptions } from "../api";

const AdminReviewsView = () => {
  const {
    data: reviews,
    isLoading,
    isError,
    error,
  } = useQuery(getAdminReviewsOptions());

  if (isLoading) return <div>Loading reviews...</div>;
  if (isError) return <div>Error: {error.message}</div>;

  return (
    <div className="space-y-4">
      <FeatureHeader
        title="Course Reviews"
        description="Monitor student feedback and course ratings."
      />
      <DataTable
        columns={columns}
        data={reviews || []}
        searchKey="comment"
        searchPlaceholder="Search review content..."
      />
    </div>
  );
};

export default AdminReviewsView;
