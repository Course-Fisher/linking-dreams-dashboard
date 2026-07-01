import { EditIcon, TagIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EditDialog } from "#/components/shared/dialog/edit-dialog";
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
import { CategoryForm } from "./form";

interface CategoryItemProps {
	item: ICategory;
	/** Hides edit/delete actions — for roles that can only create categories. */
	readOnly?: boolean;
}

export function CategoryItem({ item, readOnly }: CategoryItemProps) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);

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
					<ItemTitle>{item.title}</ItemTitle>
					{item.description && (
						<RichTextContent
							html={item.description}
							className="line-clamp-1 text-sm text-muted-foreground"
						/>
					)}
				</ItemContent>
				{!readOnly && (
					<ItemActions>
						<Button
							variant="ghost"
							size="icon-sm"
							onClick={() => setIsEditOpen(true)}
						>
							<EditIcon className="h-4 w-4" />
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

			{isEditOpen && (
				<EditDialog
					title="Edit Category"
					description="Update category details"
					isOpen={isEditOpen}
					onOpenChange={setIsEditOpen}
				>
					<CategoryForm
						initialValues={item}
						onSuccess={() => setIsEditOpen(false)}
					/>
				</EditDialog>
			)}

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
		</>
	);
}
