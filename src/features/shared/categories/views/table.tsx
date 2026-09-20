import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ChevronDownIcon, EditIcon, PlusIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ImagePlaceholderArt } from "#/components/shared/empty-state-art";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SearchInput } from "#/components/shared/search-input";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "#/components/ui/collapsible";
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
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { CategoriesEmptyArt } from "#/features/shared/categories/components/category-illustrations";
import { useDeleteCategory } from "#/features/shared/categories/mutations";
import { getCategoriesOptions } from "#/features/shared/categories/queries";
import type { ICategory } from "#/features/shared/categories/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { formatDate } from "#/lib/date";
import { CategoryPreviewDialog } from "../components/preview-dialog";

function CategoryCard({
	category,
	editTo,
	onDelete,
	childCount,
	collapsibleTrigger,
}: {
	category: ICategory;
	editTo?: (categoryId: string) => string;
	onDelete?: (id: string) => void;
	childCount?: number;
	collapsibleTrigger?: React.ReactNode;
}) {
	const [isPreviewOpen, setIsPreviewOpen] = useState(false);

	return (
		<Item variant="outline">
			{collapsibleTrigger}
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
					{!!childCount && (
						<Badge variant="secondary">
							{childCount} subcategor{childCount === 1 ? "y" : "ies"}
						</Badge>
					)}
				</ItemTitle>
				<ItemDescription>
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

export function CategoriesTable({ createTo, editTo }: CategoriesTableProps) {
	const [search, setSearch] = useState("");
	const [deletingId, setDeletingId] = useState<string | null>(null);
	const deleteMutation = useDeleteCategory(() => setDeletingId(null));
	const canCreate = useHasPermission("categories", "create");
	const canUpdate = useHasPermission("categories", "update");
	const canDelete = useHasPermission("categories", "delete");

	const { data: categories, isLoading } = useQuery(getCategoriesOptions());
	const allCategories = categories ?? [];

	const childrenByParent = new Map<number, ICategory[]>();
	for (const category of allCategories) {
		if (category.parentId === null) continue;
		const siblings = childrenByParent.get(category.parentId) ?? [];
		siblings.push(category);
		childrenByParent.set(category.parentId, siblings);
	}

	const query = search.trim().toLowerCase();
	const matchesSearch = (category: ICategory) =>
		!query ||
		category.title.toLowerCase().includes(query) ||
		!!category.description?.toLowerCase().includes(query);

	const topLevelCategories = allCategories
		.filter((category) => category.parentId === null)
		.filter((category) => {
			if (!query) return true;
			const children = childrenByParent.get(category.id) ?? [];
			return matchesSearch(category) || children.some(matchesSearch);
		});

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
				isEmpty={topLevelCategories.length === 0}
				loading={
					<LoadingState
						art={<CategoriesEmptyArt />}
						text="Loading categories…"
					/>
				}
				empty={
					<EmptyState
						art={<CategoriesEmptyArt />}
						title={
							query
								? "No categories match your search."
								: "No categories yet, create one to start organizing courses."
						}
					/>
				}
			>
				<div className="mb-4">
					<SearchInput
						placeholder="Search categories..."
						onSearch={setSearch}
						className="w-full sm:w-64"
					/>
				</div>
				<ItemGroup>
					{topLevelCategories.map((category) => {
						const children = childrenByParent.get(category.id) ?? [];
						const visibleChildren =
							query && !matchesSearch(category)
								? children.filter(matchesSearch)
								: children;
						const hasChildren = children.length > 0;

						if (!hasChildren) {
							return (
								<CategoryCard
									key={category.id}
									category={category}
									editTo={canUpdate ? editTo : undefined}
									onDelete={canDelete ? setDeletingId : undefined}
								/>
							);
						}

						return (
							<Collapsible
								key={category.id}
								defaultOpen={!!query}
								className="flex flex-col gap-2"
							>
								<CategoryCard
									category={category}
									editTo={canUpdate ? editTo : undefined}
									onDelete={canDelete ? setDeletingId : undefined}
									childCount={children.length}
									collapsibleTrigger={
										<CollapsibleTrigger asChild>
											<Button
												variant="ghost"
												size="icon-sm"
												className="group/collapsible-trigger shrink-0"
												aria-label={`Toggle ${category.title} subcategories`}
											>
												<ChevronDownIcon className="h-4 w-4 transition-transform group-aria-expanded/collapsible-trigger:rotate-180" />
											</Button>
										</CollapsibleTrigger>
									}
								/>
								<CollapsibleContent>
									{visibleChildren.length > 0 && (
										<ItemGroup className="ml-6 w-auto border-l pl-4">
											{visibleChildren.map((child) => (
												<CategoryCard
													key={child.id}
													category={child}
													editTo={canUpdate ? editTo : undefined}
													onDelete={canDelete ? setDeletingId : undefined}
												/>
											))}
										</ItemGroup>
									)}
								</CollapsibleContent>
							</Collapsible>
						);
					})}
				</ItemGroup>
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
						allCategories.some((c) => c.parentId === Number(deletingId))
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
