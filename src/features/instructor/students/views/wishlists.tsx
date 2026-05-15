import { useQuery } from "@tanstack/react-query";
import { FeatureHeader } from "#/components/common/header/feature-header";
import { LoadingState } from "#/components/common/loading-state";
import { DataTable } from "#/components/common/table/data-table";
import { getInstructorWishlistsOptions } from "../api";
import { wishlistColumns } from "../components/columns/wishlist";

const InstructorWishlistsView = () => {
	const { data: wishlists, isLoading } = useQuery(
		getInstructorWishlistsOptions(),
	);

	if (isLoading) return <LoadingState />;
	return (
		<div className="space-y-4">
			<FeatureHeader
				title="Course Wishlists"
				description="See which students have added your courses to their wishlist."
			/>
			<DataTable
				columns={wishlistColumns}
				data={wishlists || []}
				searchKey="student_name"
				searchPlaceholder="Search by student name..."
			/>
		</div>
	);
};

export default InstructorWishlistsView;
