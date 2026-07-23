"use client";

import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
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
import { ModuleForm } from "#/features/shared/course-modules/components/module-form";
import { ModuleList } from "#/features/shared/course-modules/components/module-list";
import { useCreateCourseModule } from "#/features/shared/course-modules/mutations";
import {
	getCourseModulesOptions,
	getModuleBundlesOptions,
} from "#/features/shared/course-modules/queries";
import { SessionsEmptyArt } from "#/features/shared/courses/components/course-illustrations";

export function ModulesPage({ courseId }: { courseId: string }) {
	const navigate = useNavigate();
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const { data: course } = useQuery(getCourseOptions(courseId));
	const {
		data: modulesPage,
		isLoading,
		isError,
		refetch,
	} = useQuery(getCourseModulesOptions(courseId));
	const modules = modulesPage?.data ?? [];
	const { data: bundles } = useQuery({
		...getModuleBundlesOptions(courseId),
		enabled: modules.length > 1,
	});
	const createMutation = useCreateCourseModule(courseId, () =>
		setIsCreateOpen(false),
	);

	return (
		<div className="flex h-full min-h-0 flex-1 flex-col gap-4">
			<ListCard
				title="Live Classes"
				description="Scheduled and recorded live classes for this course."
				action={
					<Button onClick={() => setIsCreateOpen(true)}>
						<PlusIcon />
						Schedule
					</Button>
				}
				isLoading={isLoading}
				isError={isError}
				isEmpty={!isError && modules.length === 0}
				loading={
					<LoadingState
						art={<SessionsEmptyArt />}
						text="Loading live classes…"
					/>
				}
				error={
					<ErrorState
						text="Couldn't load live classes."
						reset={() => refetch()}
					/>
				}
				empty={
					<EmptyState
						art={<SessionsEmptyArt />}
						title="No live classes scheduled yet"
					/>
				}
			>
				<ModuleList
					modules={modules}
					courseId={courseId}
					onSelectModule={(module) =>
						navigate({
							to: "/admin/courses/$courseId/modules/$moduleId",
							params: { courseId, moduleId: module.id },
						})
					}
				/>
			</ListCard>

			{course && modules.length > 1 && (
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

			{course && modules.length > 0 && (
				<Card className="shrink-0">
					<CardHeader>
						<CardTitle>Price split</CardTitle>
						<CardDescription>
							Divide the course price across its live classes so each can be
							sold on its own.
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
			)}

			<FormDialog
				title="Schedule a live class"
				description="Add a new live class to this course"
				open={isCreateOpen}
				onOpenChange={setIsCreateOpen}
			>
				<ModuleForm
					onSubmit={(values) => createMutation.mutate(values)}
					isPending={createMutation.isPending}
					onCancel={() => setIsCreateOpen(false)}
				/>
			</FormDialog>
		</div>
	);
}
