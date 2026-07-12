import type { UseMutationResult } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { SquarePenIcon, Trash2Icon } from "lucide-react";
import { type ReactNode, useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { ImagePlaceholderArt } from "#/components/shared/empty-state-art";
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

// ponytail: unknown generics avoid coupling to each feature's specific return shape
type DeleteMutation = Pick<
	UseMutationResult<unknown, unknown, string, unknown>,
	"mutate" | "isPending"
>;

function CourseItem({
	item,
	editRoute,
	onDeleteClick,
	renderPreview,
}: {
	item: ICourse;
	editRoute: EditRoute;
	onDeleteClick: (id: string) => void;
	renderPreview: (
		course: ICourse,
		open: boolean,
		onOpenChange: (open: boolean) => void,
	) => ReactNode;
}) {
	const navigate = useNavigate();
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);
	const description = (item.description ?? "").replace(/<[^>]*>/g, "").trim();

	return (
		<Item variant={item.isPublished ? "primary" : "muted"}>
			<ItemMedia variant="image">
				{item.thumbnail ? (
					<img src={item.thumbnail} alt={item.title} />
				) : (
					<ImagePlaceholderArt className="w-full" />
				)}
			</ItemMedia>
			<ItemContent>
				<ItemTitle>
					<button
						type="button"
						className="text-left hover:underline"
						onClick={() => setIsPreviewOpen(true)}
					>
						{item.title}
					</button>
					{renderPreview(item, isPreviewOpen, setIsPreviewOpen)}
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
					{item.isPublished
						? "Published"
						: item.status === "pending"
							? "Pending review"
							: "Draft"}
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
	editRoute: EditRoute;
	deleteMutation: DeleteMutation;
	/** Renders the role-specific `CoursePreviewDialog` for a course row. */
	renderPreview: (
		course: ICourse,
		open: boolean,
		onOpenChange: (open: boolean) => void,
	) => ReactNode;
};

/** Renders the course items + delete dialog. Caller handles loading/empty
 * (see admin/instructor `CoursesView`), so this assumes `courses` is non-empty. */
export function CourseList({
	courses,
	editRoute,
	deleteMutation,
	renderPreview,
}: CourseListProps) {
	const [deletingId, setDeletingId] = useState<string | null>(null);

	return (
		<>
			<ItemGroup>
				{courses.map((course) => (
					<CourseItem
						key={course.id}
						item={course}
						editRoute={editRoute}
						onDeleteClick={setDeletingId}
						renderPreview={renderPreview}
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
