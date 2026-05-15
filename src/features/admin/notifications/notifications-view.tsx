import { useQuery } from "@tanstack/react-query";
import { FeatureHeader } from "#/components/common/header/feature-header";
import { LoadingState } from "#/components/common/loading-state";
import { DataTable } from "#/components/common/table/data-table";
import { getNotificationsOptions } from "#/features/common/api/notifications";
import { adminNotificationColumns } from "./components/columns";

const AdminNotificationsView = () => {
	const { data: result, isLoading } = useQuery(getNotificationsOptions());

	if (isLoading) return <LoadingState />;
	return (
		<div className="space-y-4 p-6">
			<FeatureHeader
				title="All Notifications"
				description="View all platform notifications."
			/>
			<DataTable
				columns={adminNotificationColumns}
				data={result?.data ?? []}
				searchKey="message"
				searchPlaceholder="Search notifications..."
			/>
		</div>
	);
};

export default AdminNotificationsView;
