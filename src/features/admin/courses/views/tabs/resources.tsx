"use client";

import { useQuery } from "@tanstack/react-query";
import { PaperclipIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { InlineSection } from "#/components/shared/inline-section";
import { Button } from "#/components/ui/button";
import {
	getLessonResourcesOptions,
	useCreateResource,
} from "#/features/admin/courses/api-resources";
import { ResourceList } from "#/features/admin/courses/components/resource-list";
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
				<Button size="sm">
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
		<InlineSection
			title={
				<span className="flex items-center gap-1.5">
					<PaperclipIcon className="size-3.5" />
					Resources
				</span>
			}
			description="Manage this lesson's resources."
			action={actions}
			isLoading={isLoading}
			isEmpty={resources.length === 0}
			loadingText="Loading resources…"
			emptyText="No resources yet."
		>
			<ResourceList
				resources={resources}
				lessonId={lessonId}
				courseId={courseId}
				sectionId={sectionId}
			/>
		</InlineSection>
	);
}
