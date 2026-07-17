"use client";

import { useQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import {
	getLessonResourcesOptions,
	useCreateResource,
} from "#/features/admin/courses/api-resources";
import { ResourceList } from "#/features/admin/courses/components/resource-list";
import { ResourcesEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { ResourceForm } from "#/features/shared/resources/components/resource-form";

export function LessonResourcesTab({
	lessonId,
	courseId,
	sectionId,
}: {
	lessonId: string;
	courseId: string;
	sectionId: string;
}) {
	const [isOpen, setIsOpen] = useState(false);
	const canCreate = useHasPermission("courses", "create");
	const { data, isLoading } = useQuery(getLessonResourcesOptions(lessonId));

	const createMutation = useCreateResource(lessonId, () => setIsOpen(false));
	const resources = data?.data ?? [];

	const actions = canCreate && (
		<FormDialog
			title="Add resource"
			description="Attach a downloadable file or an external link for students."
			open={isOpen}
			onOpenChange={setIsOpen}
			trigger={
				<Button>
					<PlusIcon />
					Create
				</Button>
			}
		>
			<ResourceForm
				courseId={courseId}
				sectionId={sectionId}
				onSubmit={(values) =>
					createMutation.mutate({ ...values, lessonId: Number(lessonId) })
				}
				isPending={createMutation.isPending}
				onCancel={() => setIsOpen(false)}
			/>
		</FormDialog>
	);

	return (
		<ListCard
			fill={false}
			title="Resources"
			description="Manage this lesson's resources."
			action={actions}
			isLoading={isLoading}
			isEmpty={resources.length === 0}
			loading={
				<LoadingState art={<ResourcesEmptyArt />} text="Loading resources…" />
			}
			empty={
				<EmptyState art={<ResourcesEmptyArt />} title="No resources yet" />
			}
		>
			<ResourceList
				resources={resources}
				lessonId={lessonId}
				courseId={courseId}
				sectionId={sectionId}
			/>
		</ListCard>
	);
}
