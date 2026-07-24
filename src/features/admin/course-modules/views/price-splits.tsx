"use client";

import { useQuery } from "@tanstack/react-query";
import { EmptyState } from "#/components/shared/empty-state";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { ModuleBundleCanvas } from "#/features/admin/course-modules/components/module-bundle-canvas";
import { PriceSplitPanel } from "#/features/admin/course-modules/components/price-split-panel";
import { getCourseOptions } from "#/features/admin/courses/queries";
import {
	getCourseModulesOptions,
	getModuleBundlesOptions,
} from "#/features/shared/course-modules/queries";
import { SessionsEmptyArt } from "#/features/shared/courses/components/course-illustrations";

export function PriceSplitsPage({ courseId }: { courseId: string }) {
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
				title="Schedule live classes first, price splits divide their price once they exist."
			/>
		);
	}

	return (
		<div className="flex flex-col gap-4">
			{modules.length > 1 && (
				<Card className="shrink-0">
					<CardHeader>
						<CardTitle>Price-split bundles</CardTitle>
						<CardDescription>
							Drag a split onto the canvas to group modules into a bundle
							students can buy on its own; the rest of the course stays a
							separate purchase.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<ModuleBundleCanvas
							courseId={courseId}
							modules={modules}
							bundles={bundles ?? []}
							coursePrice={course.price}
						/>
					</CardContent>
				</Card>
			)}

			<Card className="shrink-0">
				<CardHeader>
					<CardTitle>Price split</CardTitle>
					<CardDescription>
						Divide the course price across its live classes so each can be sold
						on its own.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<PriceSplitPanel
						courseId={courseId}
						modules={modules}
						coursePrice={course.price}
					/>
				</CardContent>
			</Card>
		</div>
	);
}
