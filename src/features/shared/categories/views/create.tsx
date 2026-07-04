import { useNavigate } from "@tanstack/react-router";
import { ListCard } from "#/components/shared/list-card";
import { CategoryForm } from "../components/form";

export function CategoryCreatePage({ backTo }: { backTo: string }) {
	const navigate = useNavigate();

	return (
		<ListCard
			title="Create Category"
			description="Add a new category courses can be organized under."
		>
			<CategoryForm onSuccess={() => navigate({ to: backTo })} />
		</ListCard>
	);
}
