"use client";

import { useQuery } from "@tanstack/react-query";
import { PaperclipIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import { ResourceForm } from "#/features/instructor/courses/components/resource-form";
import { ResourceList } from "#/features/instructor/courses/components/resource-list";
import { useCreateResource } from "#/features/instructor/courses/mutations";
import { getResourcesOptions } from "#/features/instructor/courses/queries";
import { ResourcesEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { SectionFilter } from "#/features/shared/sections/components/section-filter";
import {
	ALL_SECTIONS_VALUE,
	toSectionFilterParam,
} from "#/features/shared/sections/constants";

export function CourseResourcesTab({
	courseId,
	sectionId,
}: {
	courseId: string;
	/** Pin to a single section's resources — e.g. from its detail view. Hides
	 * the section filter and defaults new resources to this section. */
	sectionId?: string;
}) {
	const [isOpen, setIsOpen] = useState(false);
	const [sectionFilter, setSectionFilter] = useState(
		sectionId ?? ALL_SECTIONS_VALUE,
	);
	const { data, isLoading } = useQuery(
		getResourcesOptions(courseId, {
			sectionId: toSectionFilterParam(sectionFilter),
		}),
	);
	const createMutation = useCreateResource(courseId, () => setIsOpen(false));

	const resources = data?.data ?? [];

	const actions = (
		<div className="flex items-center gap-2">
			{!sectionId && (
				<SectionFilter
					courseId={courseId}
					value={sectionFilter}
					onValueChange={setSectionFilter}
				/>
			)}
			<FormDialog
				title="Create"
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
					defaultSectionId={sectionId}
					onSubmit={(values) => createMutation.mutate(values)}
					isPending={createMutation.isPending}
					onCancel={() => setIsOpen(false)}
				/>
			</FormDialog>
		</div>
	);

	return (
		<ListCard
			fill={!sectionId}
			icon={<PaperclipIcon className="size-5" />}
			title="Resources"
			description="Supplementary files and links. Drag to reorder."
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
			<ResourceList resources={resources} courseId={courseId} />
		</ListCard>
	);
}
