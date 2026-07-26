"use client";

import { useQuery } from "@tanstack/react-query";
import { EyeIcon, PencilIcon } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { ModuleBundleBoard } from "#/features/admin/course-modules/components/module-bundle-board";
import { toMinor } from "#/features/admin/course-modules/components/price-split/money";
import { PriceSplitBar } from "#/features/admin/course-modules/components/price-split/price-split-bar";
import { PriceSplitDonut } from "#/features/admin/course-modules/components/price-split/price-split-donut";
import { PriceSplitPanel } from "#/features/admin/course-modules/components/price-split-panel";
import { getCourseOptions } from "#/features/admin/courses/queries";
import {
	getCourseModulesOptions,
	getModuleBundlesOptions,
} from "#/features/shared/course-modules/queries";
import { SessionsEmptyArt } from "#/features/shared/courses/components/course-illustrations";

export function PriceSplitsPage({ courseId }: { courseId: string }) {
	const [isSettlementOpen, setIsSettlementOpen] = useState(false);
	const [isEditOpen, setIsEditOpen] = useState(false);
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
					<CardAction className="flex gap-2">
						<Button
							variant="outline"
							size="sm"
							onClick={() => setIsSettlementOpen(true)}
						>
							<EyeIcon />
							View price settlement
						</Button>
						<Button size="sm" onClick={() => setIsEditOpen(true)}>
							<PencilIcon />
							Edit split
						</Button>
					</CardAction>
				</CardHeader>
				<CardContent className="flex min-h-0 flex-1 flex-col gap-6">
					<ModuleBundleBoard
						courseId={courseId}
						modules={modules}
						bundles={bundles ?? []}
						coursePrice={course.price}
					/>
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
				description="How the course price currently divides across its live classes."
				open={isSettlementOpen}
				onOpenChange={setIsSettlementOpen}
			>
				<PriceSplitDonut
					segments={modules.map((module) => ({
						id: module.id,
						label: module.title,
						minor: toMinor(module.price),
					}))}
					targetMinor={targetMinor}
				/>
			</ViewDialog>

			<FormDialog
				title="Edit price split"
				description="Divide the course price across its live classes so each can be sold on its own."
				open={isEditOpen}
				onOpenChange={setIsEditOpen}
				contentClassName="p-4"
			>
				<PriceSplitPanel
					courseId={courseId}
					modules={modules}
					coursePrice={course.price}
					onSaved={() => setIsEditOpen(false)}
				/>
			</FormDialog>
		</div>
	);
}
