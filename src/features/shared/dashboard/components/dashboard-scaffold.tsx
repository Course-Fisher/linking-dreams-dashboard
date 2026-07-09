import type { ReactNode } from "react";
import { DashboardLoadingArt } from "#/components/shared/empty-state-art";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { firstNameOf, greeting } from "../utils";
import { DashboardHeroArt } from "./dashboard-hero-art";

interface DashboardScaffoldProps {
	/** Card title, e.g. "Platform overview". */
	title: string;
	/** Card description under the title. */
	description: string;
	/** Full user name; the hero greets by first name. */
	userName?: string | null;
	isLoading?: boolean;
	/** Dashboard sections (stat grid, analytics, …). */
	children: ReactNode;
}

/**
 * Page shell shared by the admin and instructor dashboards: the standard
 * `ListCard` chrome with the dashboard loading art, an animated welcome hero
 * (time-of-day greeting + `DashboardHeroArt`), and the role's sections stacked
 * below. Roles only provide copy, loading state, and their sections.
 */
export function DashboardScaffold({
	title,
	description,
	userName,
	isLoading,
	children,
}: DashboardScaffoldProps) {
	const firstName = firstNameOf(userName);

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
			<div className="flex flex-col gap-6">
				<header className="flex items-center justify-between gap-4 overflow-hidden rounded-xl border bg-gradient-to-br from-primary/[0.07] via-card to-card p-5">
					<div className="flex flex-col gap-1">
						<p className="text-lg font-semibold tracking-tight sm:text-xl">
							{greeting()}
							{firstName ? `, ${firstName}` : ""} 👋
						</p>
						<p className="text-sm text-muted-foreground">
							Here's your latest activity at a glance.
						</p>
					</div>
					<DashboardHeroArt className="hidden shrink-0 sm:block" />
				</header>

				{children}
			</div>
		</ListCard>
	);
}
