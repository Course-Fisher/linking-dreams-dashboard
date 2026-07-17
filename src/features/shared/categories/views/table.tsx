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
import { Button } from "#/components/ui/button";
import { CategoriesEmptyArt } from "#/features/shared/categories/components/category-illustrations";
import { useDeleteCategory } from "#/features/shared/categories/mutations";
import { getAdminCategoriesPageOptions } from "#/features/shared/categories/queries";
import type { CategorySortField } from "#/features/shared/categories/services";
import type { ICategory } from "#/features/shared/categories/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";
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

function getCategoryColumns(manage?: {
	editTo?: (categoryId: string) => string;
	onDelete?: (id: string) => void;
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
			accessorKey: "createdAt",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Created" />
			),
			cell: ({ row }) => formatDate(row.original.createdAt),
		},
	];

	if (manage?.editTo || manage?.onDelete) {
		columns.push({
			id: "actions",
			header: () => <span className="sr-only">Actions</span>,
			enableSorting: false,
			cell: ({ row }) => (
				<div className="flex justify-end gap-1">
					{manage.editTo && (
						<Button variant="ghost" size="icon-sm" asChild>
							<Link to={manage.editTo(row.original.slug)}>
								<EditIcon className="h-4 w-4" />
							</Link>
						</Button>
					)}
					{manage.onDelete && (
						<Button
							variant="ghost"
							size="icon-sm"
							className="text-destructive"
							aria-label={`Delete ${row.original.title}`}
							onClick={() => manage.onDelete?.(String(row.original.id))}
						>
							<TrashIcon className="h-4 w-4" />
						</Button>
					)}
				</div>
			),
		});
	}

	return columns;
}

interface CategoriesTableProps {
	createTo: string;
	editTo: (categoryId: string) => string;
}

export function CategoriesTable({ createTo, editTo }: CategoriesTableProps) {
	const [search, setSearch] = useState("");
	const [page, setPage] = useState(1);
	const [sorting, setSorting] = useState<SortingState>([
		{ id: "title", desc: false },
	]);
	const [deletingId, setDeletingId] = useState<string | null>(null);
	const deleteMutation = useDeleteCategory(() => setDeletingId(null));
	const canCreate = useHasPermission("categories", "create");
	const canUpdate = useHasPermission("categories", "update");
	const canDelete = useHasPermission("categories", "delete");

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
	const columns = getCategoryColumns({
		editTo: canUpdate ? editTo : undefined,
		onDelete: canDelete ? setDeletingId : undefined,
	});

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
						{canCreate && (
							<Button asChild>
								<Link to={createTo}>
									<PlusIcon /> Create
								</Link>
							</Button>
						)}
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
						title="No categories yet, create one to start organizing courses."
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

			{canDelete && (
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
