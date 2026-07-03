import type { UseMutationResult } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { SquarePenIcon, Trash2Icon } from "lucide-react";
import type React from "react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { featureGlyphs } from "#/components/shared/empty-state-art";
import { LoadingState } from "#/components/shared/loading-state";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import type { ICourse } from "#/features/shared/courses/types";

type EditRoute =
	| "/instructor/courses/$courseId/edit"
	| "/admin/courses/$courseId/edit";

// Title links to the read-only details page; the edit button goes to the editor.
const DETAILS_ROUTE = {
	"/instructor/courses/$courseId/edit": "/instructor/courses/$courseId",
	"/admin/courses/$courseId/edit": "/admin/courses/$courseId",
} as const;

// ponytail: unknown generics avoid coupling to each feature's specific return shape
type DeleteMutation = Pick<
	UseMutationResult<unknown, unknown, string, unknown>,
	"mutate" | "isPending"
>;

function CourseItem({
	item,
	editRoute,
	onDeleteClick,
}: {
	item: ICourse;
	editRoute: EditRoute;
	onDeleteClick: (id: string) => void;
}) {
	const navigate = useNavigate();
	const description = (item.description ?? "").replace(/<[^>]*>/g, "").trim();

	return (
		<Item variant={item.isPublished ? "primary" : "muted"}>
			<ItemMedia variant="image">
				<img src={item.thumbnail || "/logo192.png"} alt={item.title} />
			</ItemMedia>
			<ItemContent>
				<ItemTitle>
					<Link
						to={DETAILS_ROUTE[editRoute]}
						params={{ courseId: item.id }}
						className="hover:underline"
					>
						{item.title}
					</Link>
					{item.sectionsCount !== undefined && (
						<Badge variant="outline" className="ml-2">
							{item.sectionsCount}{" "}
							{item.sectionsCount === 1 ? "section" : "sections"}
						</Badge>
					)}
				</ItemTitle>
				{description && <ItemDescription>{description}</ItemDescription>}
			</ItemContent>
			<ItemActions>
				<Badge variant={item.isPublished ? "default" : "secondary"}>
					{item.isPublished ? "Published" : "Draft"}
				</Badge>
				<Button
					variant="ghost"
					size="icon"
					aria-label={`Edit ${item.title}`}
					onClick={() =>
						navigate({ to: editRoute, params: { courseId: item.id } })
					}
				>
					<SquarePenIcon />
				</Button>
				<Button
					variant="destructive"
					size="icon"
					aria-label={`Delete ${item.title}`}
					onClick={() => onDeleteClick(item.id)}
				>
					<Trash2Icon />
				</Button>
			</ItemActions>
		</Item>
	);
}

type CourseListProps = {
	courses: ICourse[];
	isLoading: boolean;
	editRoute: EditRoute;
	deleteMutation: DeleteMutation;
	emptyDescription?: string;
	emptyAction?: React.ReactNode;
};

export function CourseList({
	courses,
	isLoading,
	editRoute,
	deleteMutation,
	emptyDescription = "No courses found.",
	emptyAction,
}: CourseListProps) {
	const [deletingId, setDeletingId] = useState<string | null>(null);

	if (isLoading) {
		return (
			<LoadingState
				className="min-h-[200px]"
				glyph={featureGlyphs.course}
				label="Loading courses"
			/>
		);
	}

	if (courses.length === 0) {
		return (
			<EmptyState
				title="No courses yet"
				description={emptyDescription}
				action={emptyAction}
			/>
		);
	}

	return (
		<>
			<ItemGroup>
				{courses.map((course) => (
					<CourseItem
						key={course.id}
						item={course}
						editRoute={editRoute}
						onDeleteClick={setDeletingId}
					/>
				))}
			</ItemGroup>

			<DeleteDialog
				isOpen={!!deletingId}
				onOpenChange={(open) => {
					if (!open) setDeletingId(null);
				}}
				isPending={deleteMutation.isPending}
				onConfirm={() => {
					if (deletingId) {
						deleteMutation.mutate(deletingId, {
							onSuccess: () => setDeletingId(null),
						});
					}
				}}
			/>
		</>
	);
}
