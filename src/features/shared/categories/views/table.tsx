import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { EditIcon, PlusIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ImagePlaceholderArt } from "#/components/shared/empty-state-art";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SearchInput } from "#/components/shared/search-input";
import { AspectRatio } from "#/components/ui/aspect-ratio";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardAction,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { CategoriesEmptyArt } from "#/features/shared/categories/components/category-illustrations";
import { useDeleteCategory } from "#/features/shared/categories/mutations";
import { getAdminCategoriesPageOptions } from "#/features/shared/categories/queries";
import type { CategorySortField } from "#/features/shared/categories/services";
import type { ICategory } from "#/features/shared/categories/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { formatDate } from "#/lib/date";
import { CategoryPreviewDialog } from "../components/preview-dialog";

function CategoryCard({
	category,
	editTo,
	onDelete,
}: {
	category: ICategory;
	editTo?: (categoryId: string) => string;
	onDelete?: (id: string) => void;
}) {
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);

	return (
		<Card className="overflow-hidden py-0">
			<AspectRatio
				ratio={16 / 9}
				className="flex items-center justify-center bg-muted"
			>
				{category.thumbnail ? (
					<img
						src={category.thumbnail}
						alt={category.title}
						className="h-full w-full object-cover"
					/>
				) : (
					<ImagePlaceholderArt className="w-16" />
				)}
			</AspectRatio>
			<CardHeader className="pb-(--card-spacing)">
				<CardTitle>
					<button
						type="button"
						className="text-left hover:underline"
						onClick={() => setIsPreviewOpen(true)}
					>
						{category.title}
					</button>
				</CardTitle>
				<CardDescription>
					Created {formatDate(category.createdAt)}
				</CardDescription>
				<CategoryPreviewDialog
					item={category}
					open={isPreviewOpen}
					onOpenChange={setIsPreviewOpen}
				/>
				{(editTo || onDelete) && (
					<CardAction className="flex items-center gap-1">
						{editTo && (
							<Tooltip>
								<TooltipTrigger asChild>
									<Button variant="ghost" size="icon-sm" asChild>
										<Link
											to={editTo(category.slug)}
											aria-label={`Edit ${category.title}`}
										>
											<EditIcon className="h-4 w-4" />
										</Link>
									</Button>
								</TooltipTrigger>
								<TooltipContent>Edit {category.title}</TooltipContent>
							</Tooltip>
						)}
						{onDelete && (
							<Tooltip>
								<TooltipTrigger asChild>
									<Button
										variant="ghost"
										size="icon-sm"
										className="text-destructive"
										aria-label={`Delete ${category.title}`}
										onClick={() => onDelete(String(category.id))}
									>
										<TrashIcon className="h-4 w-4" />
									</Button>
								</TooltipTrigger>
								<TooltipContent>Delete {category.title}</TooltipContent>
							</Tooltip>
						)}
					</CardAction>
				)}
			</CardHeader>
		</Card>
	);
}

interface CategoriesTableProps {
	createTo: string;
	editTo: (categoryId: string) => string;
}

export function CategoriesTable({ createTo, editTo }: CategoriesTableProps) {
	const [search, setSearch] = useState("");
	const [page, setPage] = useState(1);
	const [deletingId, setDeletingId] = useState<string | null>(null);
	const deleteMutation = useDeleteCategory(() => setDeletingId(null));
	const canCreate = useHasPermission("categories", "create");
	const canUpdate = useHasPermission("categories", "update");
	const canDelete = useHasPermission("categories", "delete");

	const { data, isLoading, isFetching } = useQuery(
		getAdminCategoriesPageOptions({
			search: search || undefined,
			sortBy: "title" as CategorySortField,
			sortOrder: "asc",
			page,
		}),
	);

	const categories = data?.data ?? [];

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
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{categories.map((category) => (
						<CategoryCard
							key={category.id}
							category={category}
							editTo={canUpdate ? editTo : undefined}
							onDelete={canDelete ? setDeletingId : undefined}
						/>
					))}
				</div>
				<div className="flex items-center justify-end gap-2 pt-4">
					<span className="mr-auto text-sm text-muted-foreground">
						Page {page}
					</span>
					<Button
						variant="outline"
						size="sm"
						onClick={() => setPage((p) => p - 1)}
						disabled={page <= 1 || isFetching}
					>
						Previous
					</Button>
					<Button
						variant="outline"
						size="sm"
						onClick={() => setPage((p) => p + 1)}
						disabled={!data?.hasMore || isFetching}
					>
						Next
					</Button>
				</div>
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
