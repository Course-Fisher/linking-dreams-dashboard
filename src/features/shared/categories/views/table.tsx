import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { ColumnDef, SortingState } from "@tanstack/react-table";
import { EditIcon, PlusIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SearchInput } from "#/components/shared/search-input";
import { DataTableColumnHeader } from "#/components/shared/table/column-header";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { RichTextContent } from "#/components/tiptap";
import { Button } from "#/components/ui/button";
import { CategoriesEmptyArt } from "#/features/shared/categories/components/category-illustrations";
import { useDeleteCategory } from "#/features/shared/categories/mutations";
import { getAdminCategoriesPageOptions } from "#/features/shared/categories/queries";
import type { CategorySortField } from "#/features/shared/categories/services";
import type { ICategory } from "#/features/shared/categories/types";
import { formatDate } from "#/lib/date";
import { CategoryPreviewDialog } from "../components/preview-dialog";

function CategoryTitleCell({ category }: { category: ICategory }) {
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);

	return (
		<div className="flex items-center gap-3">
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

// Sortable ids (title, createdAt) match the backend category sortBy keys.
function getCategoryColumns(manage?: {
	editTo: (categoryId: string) => string;
	onDelete: (id: string) => void;
}): ColumnDef<ICategory>[] {
	const columns: ColumnDef<ICategory>[] = [
		{
			accessorKey: "title",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Category" />
			),
			cell: ({ row }) => <CategoryTitleCell category={row.original} />,
		},
		{
			id: "description",
			header: "Description",
			enableSorting: false,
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
			accessorKey: "createdAt",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Created" />
			),
			cell: ({ row }) => formatDate(row.original.createdAt),
		},
	];

	// Edit/delete only for roles that can manage categories (admins). Instructors
	// can read and create but not update/delete, so they get no actions column.
	if (manage) {
		columns.push({
			id: "actions",
			header: () => <span className="sr-only">Actions</span>,
			enableSorting: false,
			cell: ({ row }) => (
				<div className="flex justify-end gap-1">
					<Button variant="ghost" size="icon-sm" asChild>
						<Link to={manage.editTo(row.original.slug)}>
							<EditIcon className="h-4 w-4" />
						</Link>
					</Button>
					<Button
						variant="ghost"
						size="icon-sm"
						className="text-destructive"
						aria-label={`Delete ${row.original.title}`}
						onClick={() => manage.onDelete(String(row.original.id))}
					>
						<TrashIcon className="h-4 w-4" />
					</Button>
				</div>
			),
		});
	}

	return columns;
}

interface CategoriesTableProps {
	/** Where the "Create" action navigates to. */
	createTo: string;
	/** Where a category's "Edit" action navigates to. Omit for read-only roles
	 * (instructors) — the edit/delete actions column is then hidden. */
	editTo?: (categoryId: string) => string;
}

export function CategoriesTable({ createTo, editTo }: CategoriesTableProps) {
	const [search, setSearch] = useState("");
	const [page, setPage] = useState(1);
	const [sorting, setSorting] = useState<SortingState>([
		{ id: "title", desc: false },
	]);
	const [deletingId, setDeletingId] = useState<string | null>(null);
	const deleteMutation = useDeleteCategory(() => setDeletingId(null));

	const sort = sorting[0];
	const { data, isLoading, isFetching } = useQuery(
		getAdminCategoriesPageOptions({
			search: search || undefined,
			sortBy: sort?.id as CategorySortField | undefined,
			sortOrder: sort ? (sort.desc ? "desc" : "asc") : undefined,
			page,
		}),
	);

	const categories = data?.data ?? [];
	const columns = getCategoryColumns(
		editTo ? { editTo, onDelete: setDeletingId } : undefined,
	);

	return (
		<>
			<ListCard
				title="Categories"
				description="Manage the categories courses can be organized under"
				action={
					<div className="flex flex-col gap-2 sm:flex-row sm:items-center">
						<SearchInput
							placeholder="Search categories..."
							onSearch={(value) => {
								setSearch(value);
								setPage(1);
							}}
							className="w-full sm:w-64"
						/>
						<Button asChild>
							<Link to={createTo}>
								<PlusIcon /> Create
							</Link>
						</Button>
					</div>
				}
				isLoading={isLoading}
				isEmpty={!search && categories.length === 0}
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
				<ServerDataTable
					columns={columns}
					data={categories}
					page={page}
					hasMore={data?.hasMore ?? false}
					onPageChange={setPage}
					isFetching={isFetching}
					sorting={sorting}
					onSortingChange={(updater) => {
						setSorting((prev) =>
							typeof updater === "function" ? updater(prev) : updater,
						);
						setPage(1);
					}}
				/>
			</ListCard>

			{editTo && (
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
			)}
		</>
	);
}
