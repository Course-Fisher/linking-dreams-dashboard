import { useQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { CreateDialogV2 } from "#/components/shared/dialog/create-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { ItemGroup } from "#/components/ui/item";
import { CategoriesEmptyArt } from "#/features/shared/categories/components/category-illustrations";
import { getCategoriesOptions } from "#/features/shared/categories/queries";
import { CategoryForm } from "../components/form";
import { CategoryItem } from "../components/item";

interface CategoriesListProps {
	/** Instructors can only list/create categories, not edit or delete them. */
	readOnly?: boolean;
}

export function CategoriesList({ readOnly }: CategoriesListProps = {}) {
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const { data: categories, isLoading } = useQuery(getCategoriesOptions());

	return (
		<>
			<div className="py-4">
				<Card>
					<CardHeader>
						<CardTitle>Categories</CardTitle>
						<CardDescription>
							{readOnly
								? "Categories courses can be organized under"
								: "Manage the categories courses can be organized under"}
						</CardDescription>
						<CardAction>
							<Button onClick={() => setIsCreateOpen(true)}>
								<PlusIcon /> Create
							</Button>
						</CardAction>
					</CardHeader>
					<CardContent>
						{isLoading ? (
							<LoadingState />
						) : !categories || categories.length === 0 ? (
							<EmptyState
								art={<CategoriesEmptyArt />}
								title="No categories yet"
								description="Create your first category to start organizing courses."
								action={
									<Button onClick={() => setIsCreateOpen(true)}>
										<PlusIcon /> Create Category
									</Button>
								}
							/>
						) : (
							<ItemGroup>
								{categories.map((category) => (
									<CategoryItem
										key={category.id}
										item={category}
										readOnly={readOnly}
									/>
								))}
							</ItemGroup>
						)}
					</CardContent>
				</Card>
			</div>

			{isCreateOpen && (
				<CreateDialogV2
					title="New Category"
					description="Add a new course category"
					isOpen={isCreateOpen}
					onOpenChange={setIsCreateOpen}
				>
					<CategoryForm onSuccess={() => setIsCreateOpen(false)} />
				</CreateDialogV2>
			)}
		</>
	);
}
