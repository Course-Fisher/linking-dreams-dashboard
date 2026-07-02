"use client";

import { useQuery } from "@tanstack/react-query";
import { PaperclipIcon } from "lucide-react";
import { useState } from "react";
import { AsyncListContent } from "#/components/shared/async-list-content";
import { CreateDialog } from "#/components/shared/dialog/create-dialog";
import { TabCard } from "#/components/shared/tab-card";
import { CardContent } from "#/components/ui/card";
import { ResourceForm } from "#/features/instructor/courses/components/resource-form";
import { ResourceList } from "#/features/instructor/courses/components/resource-list";
import { useCreateResource } from "#/features/instructor/courses/mutations";
import { getResourcesOptions } from "#/features/instructor/courses/queries";
import { ResourcesEmptyArt } from "#/features/shared/courses/components/course-illustrations";

export function CourseResourcesTab({ courseId }: { courseId: string }) {
	const [isOpen, setIsOpen] = useState(false);
	const { data, isLoading } = useQuery(getResourcesOptions(courseId));
	const createMutation = useCreateResource(courseId, () => setIsOpen(false));

	const resources = data?.data ?? [];

	const createDialog = (
		<CreateDialog
			title="Create Resource"
			description="Attach a downloadable file or an external link for students."
			isOpen={isOpen}
			onOpenChange={setIsOpen}
		>
			<ResourceForm
				onSubmit={(values) => createMutation.mutate(values)}
				isPending={createMutation.isPending}
			/>
		</CreateDialog>
	);

	return (
		<TabCard
			icon={<PaperclipIcon className="size-5" />}
			title="Resources"
			description="Supplementary files and links. Drag to reorder."
			action={createDialog}
		>
			<CardContent className="flex min-h-0 flex-1 flex-col overflow-y-auto pt-5">
				<AsyncListContent
					isLoading={isLoading}
					isEmpty={resources.length === 0}
					emptyArt={<ResourcesEmptyArt />}
					emptyTitle="No resources yet"
					emptyDescription="Share slides, worksheets, or helpful links to support your lessons."
					emptyAction={createDialog}
				>
					<ResourceList resources={resources} courseId={courseId} />
				</AsyncListContent>
			</CardContent>
		</TabCard>
	);
}
