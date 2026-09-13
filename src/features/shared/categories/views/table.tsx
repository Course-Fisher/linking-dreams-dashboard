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
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { CategoriesEmptyArt } from "#/features/shared/categories/components/category-illustrations";
import { useDeleteCategory } from "#/features/shared/categories/mutations";
import {
	getAdminCategoriesPageOptions,
	getCategoriesOptions,
} from "#/features/shared/categories/queries";
import type { CategorySortField } from "#/features/shared/categories/services";
import type { ICategory } from "#/features/shared/categories/types";
import { usePersona } from "#/features/shared/organization/current-access-context";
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
		<Item variant="outline">
			<ItemMedia variant="image">
				{category.thumbnail ? (
					<img
						src={category.thumbnail}
						alt={category.title}
						className="h-full w-full object-cover"
					/>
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
						{category.title}
					</button>
				</ItemTitle>
				<ItemDescription>
					{category.parentTitle
						? `Subcategory of ${category.parentTitle} · `
						: ""}
					Created {formatDate(category.createdAt)}
				</ItemDescription>
				<CategoryPreviewDialog
					item={category}
					open={isPreviewOpen}
					onOpenChange={setIsPreviewOpen}
				/>
			</ItemContent>
			{(editTo || onDelete) && (
				<ItemActions>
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
				</ItemActions>
			)}
		</Item>
	);
}

interface CategoriesTableProps {
	createTo: string;
	editTo: (categoryId: string) => string;
}

const ALL_CATEGORIES = "all";

export function CategoriesTable({ createTo, editTo }: CategoriesTableProps) {
	const [search, setSearch] = useState("");
	const [parentFilter, setParentFilter] = useState(ALL_CATEGORIES);
	const [page, setPage] = useState(1);
	const [deletingId, setDeletingId] = useState<string | null>(null);
	const deleteMutation = useDeleteCategory(() => setDeletingId(null));
	const canCreate = useHasPermission("categories", "create");
	const persona = usePersona();
	const canUpdate = useHasPermission("categories", "update");
	const canDelete = useHasPermission("categories", "delete");

	const { data: allCategories } = useQuery(getCategoriesOptions());
	const topLevelCategories = (allCategories ?? []).filter(
		(c) => c.parentId === null,
	);

	const { data, isLoading, isFetching } = useQuery(
		getAdminCategoriesPageOptions(persona, {
			search: search || undefined,
			sortBy: "title" as CategorySortField,
			sortOrder: "asc",
			page,
			parentId:
				parentFilter === ALL_CATEGORIES ? undefined : Number(parentFilter),
		}),
	);

	const categories = data?.data ?? [];

	return (
		<>
			<ListCard
				title="Categories"
				description="Manage the categories courses can be organized under"
				action={
					canCreate && (
						<Button asChild>
							<Link to={createTo}>
								<PlusIcon /> Create
							</Link>
						</Button>
					)
				}
				isLoading={isLoading}
				isEmpty={
					!search &&
					parentFilter === ALL_CATEGORIES &&
					categories.length === 0 &&
					page === 1
				}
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
				<div className="mb-4 flex flex-col gap-2 sm:flex-row">
					<SearchInput
						placeholder="Search categories..."
						onSearch={(value) => {
							setSearch(value);
							setPage(1);
						}}
						className="w-full sm:w-64"
					/>
					<Select
						value={parentFilter}
						onValueChange={(value) => {
							setParentFilter(value);
							setPage(1);
						}}
					>
						<SelectTrigger className="w-full sm:w-56">
							<SelectValue placeholder="Subcategories of…" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value={ALL_CATEGORIES}>All categories</SelectItem>
							{topLevelCategories.map((category) => (
								<SelectItem key={category.id} value={String(category.id)}>
									Subcategories of {category.title}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>
				<ItemGroup>
					{categories.map((category) => (
						<CategoryCard
							key={category.id}
							category={category}
							editTo={canUpdate ? editTo : undefined}
							onDelete={canDelete ? setDeletingId : undefined}
						/>
					))}
				</ItemGroup>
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
					description={
						allCategories?.some((c) => c.parentId === Number(deletingId))
							? "This will also delete its subcategories. Courses using any of them will keep their existing assignment but the categories will no longer be selectable."
							: "Courses using this category will keep their existing assignment but the category will no longer be selectable."
					}
					onConfirm={() => {
						if (deletingId) deleteMutation.mutate(deletingId);
					}}
				/>
			)}
		</>
	);
}
