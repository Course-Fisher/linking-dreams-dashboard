"use client";

import { useQuery } from "@tanstack/react-query";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { Skeleton } from "#/components/ui/skeleton";
import { useCreateSectionResource } from "#/features/instructor/courses/mutations";
import { getSectionResourcesOptions } from "#/features/instructor/courses/queries";
import { ResourceForm } from "./resource-form";
import { SectionResourceList } from "./section-resource-list";

export function SectionResources({
	sectionId,
	courseId,
}: {
	sectionId: string;
	courseId: string;
}) {
	const { data, isLoading } = useQuery(getSectionResourcesOptions(sectionId));
	const resources = data?.data ?? [];

	if (isLoading) return <Skeleton className="h-12 w-full rounded-lg" />;
	if (resources.length === 0) return null;

	return (
		<SectionResourceList
			resources={resources}
			sectionId={sectionId}
			courseId={courseId}
		/>
	);
}

interface AddSectionResourceDialogProps {
	sectionId: string;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function AddSectionResourceDialog({
	sectionId,
	open,
	onOpenChange,
}: AddSectionResourceDialogProps) {
	const createMutation = useCreateSectionResource(sectionId, () =>
		onOpenChange(false),
	);

	return (
		<FormDialog
			title="Add Content"
			description="Text, image, video, PDF, link, or assignment for this section"
			open={open}
			onOpenChange={onOpenChange}
		>
			<ResourceForm
				onSubmit={(values) => createMutation.mutate(values)}
				isPending={createMutation.isPending}
				onCancel={() => onOpenChange(false)}
			/>
		</FormDialog>
	);
}
