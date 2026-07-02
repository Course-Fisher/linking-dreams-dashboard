import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { EmptyState } from "#/components/shared/empty-state";
import InstructorFinanceView from "#/features/instructor/finance/views";
import { ReviewPendingArt } from "#/features/instructor/onboarding/components/onboarding-illustrations";
import { getProfileOptions } from "#/features/instructor/onboarding/queries";
import { getCurrentOrganizationOptions } from "#/features/instructor/organization/queries";

export const Route = createFileRoute("/_protected/instructor/finance/")({
	component: RouteComponent,
	staticData: {
		breadcrumb: ["Finance"],
	},
});

function RouteComponent() {
	const { data: organization } = useQuery(getCurrentOrganizationOptions());
	const { data: profile } = useQuery(getProfileOptions());
	const canView =
		organization?.kind === "instructor" &&
		profile?.verificationStatus === "approved";

	if (!canView) {
		return (
			<div className="flex min-h-[420px] items-center justify-center py-4">
				<EmptyState
					art={<ReviewPendingArt />}
					title="Not available yet"
					description="Finance becomes available once your onboarding is fully approved."
				/>
			</div>
		);
	}

	return <InstructorFinanceView />;
}
