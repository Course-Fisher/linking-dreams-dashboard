"use client";

import { useQuery } from "@tanstack/react-query";
import { ClipboardListIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { AssignmentSubmissionsDialog } from "#/features/instructor/courses/components/assignment-submissions-dialog";
import { ResourceForm } from "#/features/instructor/courses/components/resource-form";
import {
	useCreateResource,
	useCreateSectionResource,
} from "#/features/instructor/courses/mutations";
import {
	getResourcesOptions,
	getSectionResourcesOptions,
} from "#/features/instructor/courses/queries";
import type { IResource } from "#/features/instructor/courses/types";
import { AssignmentsEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { ResourcePreviewDialog } from "#/features/shared/courses/components/resource-preview-dialog";
import { SectionFilter } from "#/features/shared/sections/components/section-filter";
import {
	ALL_SECTIONS_VALUE,
	toSectionFilterParam,
} from "#/features/shared/sections/constants";
import { formatDateTime } from "#/lib/date";

function AssignmentRow({ resource }: { resource: IResource }) {
	const [isOpen, setIsOpen] = useState(false);
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);
	const dueAt = resource.metadata?.dueAt as string | undefined;

	return (
		<>
			<div className="flex items-center gap-3 rounded-lg border bg-card px-3 py-2.5">
				<div className="flex min-w-0 flex-1 flex-col gap-0.5">
					<button
						type="button"
						className="truncate text-left text-sm font-medium hover:underline"
						onClick={() => setIsPreviewOpen(true)}
					>
						{resource.title}
					</button>
					{dueAt && (
						<span className="text-xs text-muted-foreground">
							Due {formatDateTime(dueAt)}
						</span>
					)}
				</div>
				{resource.metadata?.maxScore ? (
					<Badge variant="outline" className="shrink-0">
						/{String(resource.metadata.maxScore)}
					</Badge>
				) : null}
				<Button size="sm" variant="outline" onClick={() => setIsOpen(true)}>
					Submissions
				</Button>
			</div>

			{isOpen && (
				<AssignmentSubmissionsDialog
					resourceId={resource.id}
					title={resource.title}
					isOpen={isOpen}
					onOpenChange={setIsOpen}
				/>
			)}

			<ResourcePreviewDialog
				item={resource}
				open={isPreviewOpen}
				onOpenChange={setIsPreviewOpen}
			/>
		</>
	);
}

export function CourseAssignmentsTab({
	courseId,
	sectionId,
}: {
	courseId: string;
	/** Pin to a single section's assignments — e.g. from its detail view.
	 * Hides the section filter and defaults new assignments to this section. */
	sectionId?: string;
}) {
	const [isOpen, setIsOpen] = useState(false);
	const [sectionFilter, setSectionFilter] = useState(
		sectionId ?? ALL_SECTIONS_VALUE,
	);
	const courseQuery = useQuery({
		...getResourcesOptions(courseId, {
			type: "assignment",
			sectionId: toSectionFilterParam(sectionFilter),
		}),
		enabled: !sectionId,
	});
	const sectionQuery = useQuery({
		...getSectionResourcesOptions(sectionId ?? "", { type: "assignment" }),
		enabled: !!sectionId,
	});
	const { data, isLoading } = sectionId ? sectionQuery : courseQuery;

	const onCreated = () => setIsOpen(false);
	const courseCreate = useCreateResource(courseId, onCreated);
	const sectionCreate = useCreateSectionResource(sectionId ?? "", onCreated);
	const createMutation = sectionId ? sectionCreate : courseCreate;
	const assignments = data?.data ?? [];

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
				title="Add assignment"
				description="Add an assignment for students to submit work against."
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
					sectionScoped={!!sectionId}
					sectionId={sectionId}
					defaultType="assignment"
					onSubmit={(values) => createMutation.mutate(values)}
					isPending={createMutation.isPending}
					onCancel={() => setIsOpen(false)}
				/>
			</FormDialog>
		</div>
	);

	return (
		<ListCard
			fill
			icon={<ClipboardListIcon className="size-5" />}
			title="Assignments"
			description="Assignments across all sections."
			action={actions}
			isLoading={isLoading}
			isEmpty={assignments.length === 0}
			loading={
				<LoadingState
					art={<AssignmentsEmptyArt />}
					text="Loading assignments…"
				/>
			}
			empty={
				<EmptyState art={<AssignmentsEmptyArt />} title="No assignments yet" />
			}
		>
			<div className="flex flex-col gap-2">
				{assignments.map((resource) => (
					<AssignmentRow key={resource.id} resource={resource} />
				))}
			</div>
		</ListCard>
	);
}
