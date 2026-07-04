import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import { ItemGroup } from "#/components/ui/item";
import { CategoriesEmptyArt } from "#/features/shared/categories/components/category-illustrations";
import { getCategoriesOptions } from "#/features/shared/categories/queries";
import { CategoryItem } from "../components/item";

interface CategoriesListProps {
	/** Where the "Create" action navigates to (differs by role). */
	createTo: string;
	/** Where a category's "Edit" action navigates to — omit to hide editing
	 * (instructors can only list/create categories, not edit or delete them). */
	editTo?: (categoryId: string) => string;
	readOnly?: boolean;
}

export function CategoriesList({
	createTo,
	editTo,
	readOnly,
}: CategoriesListProps) {
	const { data: categories, isLoading } = useQuery(getCategoriesOptions());

	return (
		<ListCard
			title="Categories"
			description={
				readOnly
					? "Categories courses can be organized under"
					: "Manage the categories courses can be organized under"
			}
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
				<LoadingState art={<CategoriesEmptyArt />} text="Loading categories…" />
			}
			empty={
				<EmptyState
					art={<CategoriesEmptyArt />}
					title="No categories yet — create one to start organizing courses."
				/>
			}
		>
			<ItemGroup>
				{categories?.map((category) => (
					<CategoryItem
						key={category.id}
						item={category}
						editTo={editTo?.(String(category.id))}
					/>
				))}
			</ItemGroup>
		</ListCard>
	);
}
