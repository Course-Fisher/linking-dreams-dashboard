import { FeatureHeader } from "#/components/common/header/feature-header";
import { LoadingState } from "#/components/common/loading-state";
import { DataTable } from "#/components/common/table/data-table";
import { useQuery } from "@tanstack/react-query";
import { getInstructorReviewsOptions } from "../api";
import { reviewColumns } from "../components/reviews/columns";

const InstructorReviewsView = () => {
  const { data: reviews, isLoading } = useQuery(getInstructorReviewsOptions());

  if (isLoading) return <LoadingState />;

  return (
    <div className="space-y-4">
      <FeatureHeader
        title="Course Reviews"
        description="Monitor student feedback and course ratings."
      />
      <DataTable
        columns={reviewColumns}
        data={reviews || []}
        searchKey="comment"
        searchPlaceholder="Search by comment..."
      />
    </div>
  );
};

export default InstructorReviewsView;
