import type { ReactNode } from "react";
import { DashboardLoadingArt } from "#/components/shared/empty-state-art";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";

interface DashboardScaffoldProps {
	/** Card title, e.g. "Platform overview". */
	title: string;
	/** Card description under the title. */
	description: string;
	isLoading?: boolean;
	/** Dashboard sections (stat grid, analytics, …). */
	children: ReactNode;
}

/**
 * Page shell shared by the admin and instructor dashboards: the standard
 * `ListCard` chrome with the dashboard loading art and the role's sections
 * stacked below. Roles only provide copy, loading state, and their sections.
 */
export function DashboardScaffold({
	title,
	description,
	isLoading,
	children,
}: DashboardScaffoldProps) {
	return (
		<ListCard
			title={title}
			description={description}
			isLoading={isLoading}
			loading={
				<LoadingState
					art={<DashboardLoadingArt />}
					text="Loading your dashboard…"
				/>
			}
		>
			<div className="flex min-h-0 flex-1 flex-col gap-6">{children}</div>
		</ListCard>
	);
}
