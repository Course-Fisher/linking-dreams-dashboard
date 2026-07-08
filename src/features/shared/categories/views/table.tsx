import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { EditIcon, PlusIcon, TagIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { DataTable } from "#/components/shared/table/data-table";
import { RichTextContent } from "#/components/tiptap";
import { Button } from "#/components/ui/button";
import { CategoriesEmptyArt } from "#/features/shared/categories/components/category-illustrations";
import { useDeleteCategory } from "#/features/shared/categories/mutations";
import { getCategoriesOptions } from "#/features/shared/categories/queries";
import type { ICategory } from "#/features/shared/categories/types";
import { CategoryPreviewDialog } from "../components/preview-dialog";

function CategoryTitleCell({ category }: { category: ICategory }) {
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);

	return (
		<div className="flex items-center gap-3">
			{category.thumbnail ? (
				<img
					src={category.thumbnail}
					alt={category.title}
					className="size-10 shrink-0 rounded-md object-cover"
				/>
			) : (
				<div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted">
					<TagIcon className="size-4 text-muted-foreground" />
				</div>
			)}
			<button
				type="button"
				className="font-medium text-left hover:underline"
				onClick={() => setIsPreviewOpen(true)}
			>
				{category.title}
			</button>
			<CategoryPreviewDialog
				item={category}
				open={isPreviewOpen}
				onOpenChange={setIsPreviewOpen}
			/>
		</div>
	);
}

function getCategoryColumns(
	editTo: (categoryId: string) => string,
	onDelete: (id: string) => void,
): ColumnDef<ICategory>[] {
	return [
		{
			accessorKey: "title",
			header: "Category",
			cell: ({ row }) => <CategoryTitleCell category={row.original} />,
		},
		{
			id: "description",
			header: "Description",
			cell: ({ row }) =>
				row.original.description ? (
					<RichTextContent
						html={row.original.description}
						className="line-clamp-1 max-w-md text-sm text-muted-foreground"
					/>
				) : (
					"—"
				),
		},
		{
			id: "createdAt",
			header: "Created",
			cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
		},
		{
			id: "actions",
			header: () => <span className="sr-only">Actions</span>,
			cell: ({ row }) => (
				<div className="flex justify-end gap-1">
					<Button variant="ghost" size="icon-sm" asChild>
						<Link to={editTo(String(row.original.id))}>
							<EditIcon className="h-4 w-4" />
						</Link>
					</Button>
					<Button
						variant="ghost"
						size="icon-sm"
						className="text-destructive"
						aria-label={`Delete ${row.original.title}`}
						onClick={() => onDelete(String(row.original.id))}
					>
						<TrashIcon className="h-4 w-4" />
					</Button>
				</div>
			),
		},
	];
}

interface CategoriesTableProps {
	/** Where the "Create" action navigates to. */
	createTo: string;
	/** Where a category's "Edit" action navigates to. */
	editTo: (categoryId: string) => string;
}

export function CategoriesTable({ createTo, editTo }: CategoriesTableProps) {
	const { data: categories, isLoading } = useQuery(getCategoriesOptions());
	const [deletingId, setDeletingId] = useState<string | null>(null);
	const deleteMutation = useDeleteCategory(() => setDeletingId(null));

	const columns = getCategoryColumns(editTo, setDeletingId);

	return (
		<>
			<ListCard
				title="Categories"
				description="Manage the categories courses can be organized under"
				action={
					<Button asChild>
						<Link to={createTo}>
							<PlusIcon /> Create
						</Link>
					</Button>
				}
				isLoading={isLoading}
				isEmpty={!categories || categories.length === 0}
				loading={
					<LoadingState
						art={<CategoriesEmptyArt />}
						text="Loading categories…"
					/>
				}
				empty={
					<EmptyState
						art={<CategoriesEmptyArt />}
						title="No categories yet — create one to start organizing courses."
					/>
				}
			>
				<DataTable
					columns={columns}
					data={categories ?? []}
					searchKey="title"
					searchPlaceholder="Search categories..."
				/>
			</ListCard>

			<DeleteDialog
				isOpen={!!deletingId}
				onOpenChange={(open) => {
					if (!open) setDeletingId(null);
				}}
				isPending={deleteMutation.isPending}
				title="Delete this category?"
				description="Courses using this category will keep their existing assignment but the category will no longer be selectable."
				onConfirm={() => {
					if (deletingId) deleteMutation.mutate(deletingId);
				}}
			/>
		</>
	);
}
