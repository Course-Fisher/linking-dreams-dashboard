import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import {
	CategoriesEmptyArt,
	CategoryNotFoundArt,
} from "#/features/shared/categories/components/category-illustrations";
import { getCategoryOptions } from "#/features/shared/categories/queries";
import { CategoryForm } from "../components/form";

export function CategoryEditPage({
	categoryId,
	backTo,
}: {
	categoryId: string;
	backTo: string;
}) {
	const navigate = useNavigate();
	const { data: category, isLoading } = useQuery(
		getCategoryOptions(categoryId),
	);

	return (
		<ListCard
			title="Edit Category"
			description="Update category details."
			isLoading={isLoading}
			isEmpty={!isLoading && !category}
			loading={
				<LoadingState art={<CategoriesEmptyArt />} text="Loading category…" />
			}
			empty={
				<EmptyState
					art={<CategoryNotFoundArt />}
					title="Category not found"
					action={
						<Button asChild>
							<Link to={backTo}>Back to categories</Link>
						</Button>
					}
				/>
			}
		>
			{category && (
				<CategoryForm
					initialValues={category}
					onSuccess={() => navigate({ to: backTo })}
				/>
			)}
		</ListCard>
	);
}
