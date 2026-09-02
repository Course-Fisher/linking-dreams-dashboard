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
import { ModuleForm } from "#/features/shared/course-modules/components/module-form";
import { ModuleList } from "#/features/shared/course-modules/components/module-list";
import { ModuleViewList } from "#/features/shared/course-modules/components/module-view-list";
import { getCourseModulesOptions } from "#/features/shared/course-modules/queries";
import { SessionsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { IconAction } from "#/features/shared/courses/components/row-actions";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { useHasPermission } from "#/features/shared/organization/use-permission";

export function ModulesPage({
	courseId,
	readOnly = false,
}: {
	courseId: string;
	readOnly?: boolean;
}) {
	const persona = usePersona();
	const navigate = useNavigate();
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const canManageOffers = useHasPermission("module_offers", "create");
	const {
		data: modulesPage,
		isLoading,
		isError,
		refetch,
	} = useQuery(getCourseModulesOptions(persona, courseId));
	const allModules = modulesPage?.data ?? [];
	const modules = readOnly
		? allModules.filter((module) => module.isPublished)
		: allModules;

	return (
		<>
			<ListCard
				bare={readOnly}
				title="Live Classes"
				description="Scheduled and recorded live classes for this course."
				action={
					readOnly ? undefined : (
						<IconAction
							label="Schedule a live class"
							tooltip="Schedule a live class"
							onClick={() => setIsCreateOpen(true)}
						>
							<PlusIcon />
						</IconAction>
					)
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
				{readOnly ? (
					<ModuleViewList
						modules={modules}
						courseId={courseId}
						onSelectModule={(module) =>
							navigate({
								to: "/admin/courses/$courseId/modules/$moduleId",
								params: { courseId, moduleId: module.id },
							})
						}
					/>
				) : (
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
				)}
			</ListCard>

			<FormDialog
				title="Schedule a live class"
				description="Add a new live class to this course"
				open={isCreateOpen}
				onOpenChange={setIsCreateOpen}
			>
				<ModuleForm
					courseId={courseId}
					onCancel={() => setIsCreateOpen(false)}
					onSuccess={() => setIsCreateOpen(false)}
					canManageOffers={canManageOffers}
				/>
			</FormDialog>
		</>
	);
}
