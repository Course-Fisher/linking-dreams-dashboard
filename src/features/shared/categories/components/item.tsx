import { Link } from "@tanstack/react-router";
import { EditIcon, TagIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { RichTextContent } from "#/components/tiptap";
import { Button } from "#/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { useDeleteCategory } from "#/features/shared/categories/mutations";
import type { ICategory } from "#/features/shared/categories/types";
import { CategoryPreviewDialog } from "./preview-dialog";

interface CategoryItemProps {
	item: ICategory;
	/** Where the "Edit" action navigates to — omit to hide edit/delete actions
	 * entirely (instructors can only list/create categories). */
	editTo?: string;
}

export function CategoryItem({ item, editTo }: CategoryItemProps) {
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);

	const deleteMutation = useDeleteCategory(() => setIsDeleteOpen(false));

	return (
		<>
			<Item variant="muted">
				<ItemMedia variant="image">
					{item.thumbnail ? (
						<img
							src={item.thumbnail}
							alt={item.title}
							className="object-cover w-full h-full"
						/>
					) : (
						<TagIcon className="size-5 text-muted-foreground" />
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
					</ItemTitle>
					{item.description && (
						<RichTextContent
							html={item.description}
							className="line-clamp-1 text-sm text-muted-foreground"
						/>
					)}
				</ItemContent>
				{editTo && (
					<ItemActions>
						<Button variant="ghost" size="icon-sm" asChild>
							<Link to={editTo}>
								<EditIcon className="h-4 w-4" />
							</Link>
						</Button>
						<Button
							variant="ghost"
							size="icon-sm"
							className="text-destructive"
							onClick={() => setIsDeleteOpen(true)}
						>
							<TrashIcon className="h-4 w-4" />
						</Button>
					</ItemActions>
				)}
			</Item>

			{isDeleteOpen && (
				<DeleteDialog
					isOpen={isDeleteOpen}
					onOpenChange={setIsDeleteOpen}
					isPending={deleteMutation.isPending}
					title="Delete this category?"
					description="Courses using this category will keep their existing assignment but the category will no longer be selectable."
					onConfirm={() => deleteMutation.mutate(String(item.id))}
				/>
			)}

			<CategoryPreviewDialog
				item={item}
				open={isPreviewOpen}
				onOpenChange={setIsPreviewOpen}
			/>
		</>
	);
}
