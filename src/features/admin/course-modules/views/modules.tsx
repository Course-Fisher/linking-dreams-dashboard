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
import { ModuleForm } from "#/features/shared/course-modules/components/module-form";
import { ModuleList } from "#/features/shared/course-modules/components/module-list";
import { useCreateCourseModule } from "#/features/shared/course-modules/mutations";
import { getCourseModulesOptions } from "#/features/shared/course-modules/queries";
import { SessionsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { useHasPermission } from "#/features/shared/organization/use-permission";

export function ModulesPage({ courseId }: { courseId: string }) {
	const navigate = useNavigate();
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const canManageOffers = useHasPermission("module_offers", "create");
	const {
		data: modulesPage,
		isLoading,
		isError,
		refetch,
	} = useQuery(getCourseModulesOptions(courseId));
	const modules = modulesPage?.data ?? [];
	const createMutation = useCreateCourseModule(courseId, () =>
		setIsCreateOpen(false),
	);

	return (
		<>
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
					canManageOffers={canManageOffers}
				/>
			</FormDialog>
		</>
	);
}
