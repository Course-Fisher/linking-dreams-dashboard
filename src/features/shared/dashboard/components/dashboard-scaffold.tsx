import type { ReactNode } from "react";
import { DashboardLoadingArt } from "#/components/shared/empty-state-art";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";

interface DashboardScaffoldProps {
	title: string;
	description: string;
	isLoading?: boolean;
	children: ReactNode;
}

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
			<div className="flex min-h-0 flex-1 flex-col gap-4">{children}</div>
		</ListCard>
	);
}
