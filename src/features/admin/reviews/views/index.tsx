import { FeatureHeader } from "#/components/common/header/feature-header";
import { LoadingState } from "#/components/common/loading-state";
import { DataTable } from "#/components/common/table/data-table";
import { useQuery } from "@tanstack/react-query";
import { getAdminReviewsOptions } from "../api";
import { columns } from "../components/columns";

const AdminReviewsView = () => {
  const { data: reviews, isLoading } = useQuery(getAdminReviewsOptions());

  if (isLoading) return <LoadingState />;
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
