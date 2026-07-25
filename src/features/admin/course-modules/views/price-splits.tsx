"use client";

import { useQuery } from "@tanstack/react-query";
import { EyeIcon } from "lucide-react";
import { useState } from "react";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { ModuleBundleBoard } from "#/features/admin/course-modules/components/module-bundle-board";
import { toMinor } from "#/features/admin/course-modules/components/price-split/money";
import { PriceSplitBar } from "#/features/admin/course-modules/components/price-split/price-split-bar";
import { PriceSplitPanel } from "#/features/admin/course-modules/components/price-split-panel";
import { getCourseOptions } from "#/features/admin/courses/queries";
import {
	getCourseModulesOptions,
	getModuleBundlesOptions,
} from "#/features/shared/course-modules/queries";
import { SessionsEmptyArt } from "#/features/shared/courses/components/course-illustrations";

export function PriceSplitsPage({ courseId }: { courseId: string }) {
	const [isSettlementOpen, setIsSettlementOpen] = useState(false);
	const { data: course } = useQuery(getCourseOptions(courseId));
	const { data: modulesPage } = useQuery(getCourseModulesOptions(courseId));
	const modules = modulesPage?.data ?? [];
	const { data: bundles } = useQuery({
		...getModuleBundlesOptions(courseId),
		enabled: modules.length > 1,
	});

	if (!course || modules.length === 0) {
		return (
			<EmptyState
				art={<SessionsEmptyArt />}
				title="Schedule live classes first, price settlements divide their price once they exist."
			/>
		);
	}

	const targetMinor = toMinor(course.price);

	return (
		<div className="flex h-full min-h-0 flex-1 flex-col gap-4">
			<Card className="flex min-h-0 flex-1 flex-col">
				<CardHeader className="shrink-0">
					<CardTitle>Price-split bundles</CardTitle>
					<CardDescription>
						Drag live classes into a group to bundle them for a single price;
						whatever's left over stays its own purchase.
					</CardDescription>
				</CardHeader>
				<CardContent className="flex min-h-0 flex-1 flex-col">
					<ModuleBundleBoard
						courseId={courseId}
						modules={modules}
						bundles={bundles ?? []}
						coursePrice={course.price}
					/>
				</CardContent>
			</Card>

			<Card className="shrink-0">
				<CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
					<div className="flex flex-col gap-1.5">
						<CardTitle>Price settlement</CardTitle>
						<CardDescription>
							How the course price divides across its live classes.
						</CardDescription>
					</div>
					<Button
						variant="outline"
						size="sm"
						onClick={() => setIsSettlementOpen(true)}
					>
						<EyeIcon />
						View price settlement
					</Button>
				</CardHeader>
				<CardContent>
					<PriceSplitBar
						segments={modules.map((module) => ({
							id: module.id,
							label: module.title,
							minor: toMinor(module.price),
						}))}
						targetMinor={targetMinor}
					/>
				</CardContent>
			</Card>

			<ViewDialog
				title="Price settlement"
				description="Divide the course price across its live classes so each can be sold on its own."
				open={isSettlementOpen}
				onOpenChange={setIsSettlementOpen}
			>
				<PriceSplitPanel
					courseId={courseId}
					modules={modules}
					coursePrice={course.price}
					onSaved={() => setIsSettlementOpen(false)}
				/>
			</ViewDialog>
		</div>
	);
}
