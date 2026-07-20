import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { EditIcon, PlusIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { CreateDialogV2 } from "#/components/shared/dialog/create-dialog";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { EditDialog } from "#/components/shared/dialog/edit-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SearchInput } from "#/components/shared/search-input";
import { SelectFilter } from "#/components/shared/select-filter";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { stripHtml } from "#/components/tiptap";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { FaqEmptyArt } from "#/features/admin/faqs/components/faq-illustrations";
import { FaqForm } from "#/features/admin/faqs/components/form";
import { useDeleteFaq } from "#/features/admin/faqs/mutations";
import {
	getFaqCategoriesOptions,
	getFaqsOptions,
} from "#/features/admin/faqs/queries";
import type { IFaq } from "#/features/admin/faqs/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";

const ALL = "all";

const STATUS_ITEMS = [
	{ value: ALL, label: "All statuses" },
	{ value: "published", label: "Published" },
	{ value: "draft", label: "Draft" },
];

function getFaqColumns(actions?: {
	onEdit: (faq: IFaq) => void;
	onDelete: (faq: IFaq) => void;
}): ColumnDef<IFaq>[] {
	const columns: ColumnDef<IFaq>[] = [
		{
			accessorKey: "question",
			header: () => "Question",
			cell: ({ row }) => (
				<div className="flex max-w-lg flex-col gap-0.5">
					<span className="font-medium">{row.original.question}</span>
					<span className="line-clamp-1 text-muted-foreground text-sm">
						{stripHtml(row.original.answer)}
					</span>
				</div>
			),
		},
		{
			accessorKey: "category",
			header: () => "Category",
			cell: ({ row }) =>
				row.original.category ? (
					<Badge variant="secondary">{row.original.category}</Badge>
				) : (
					<span className="text-muted-foreground">-</span>
				),
		},
		{
			accessorKey: "order",
			header: () => "Order",
			cell: ({ row }) => (
				<span className="tabular-nums">{row.original.order}</span>
			),
		},
		{
			accessorKey: "isPublished",
			header: () => "Status",
			cell: ({ row }) => (
				<Badge variant={row.original.isPublished ? "default" : "secondary"}>
					{row.original.isPublished ? "Published" : "Draft"}
				</Badge>
			),
		},
	];

	if (actions) {
		columns.push({
			id: "actions",
			header: () => <span className="sr-only">Actions</span>,
			cell: ({ row }) => (
				<div className="flex justify-end gap-1">
					<Button
						variant="ghost"
						size="icon-sm"
						aria-label={`Edit ${row.original.question}`}
						onClick={() => actions.onEdit(row.original)}
					>
						<EditIcon className="size-4" />
					</Button>
					<Button
						variant="ghost"
						size="icon-sm"
						className="text-destructive"
						aria-label={`Delete ${row.original.question}`}
						onClick={() => actions.onDelete(row.original)}
					>
						<TrashIcon className="size-4" />
					</Button>
				</div>
			),
		});
	}

	return columns;
}

export function FaqsView() {
	const [search, setSearch] = useState("");
	const [category, setCategory] = useState(ALL);
	const [status, setStatus] = useState(ALL);
	const [page, setPage] = useState(1);

	const [isCreateOpen, setIsCreateOpen] = useState(false);
	const [editing, setEditing] = useState<IFaq | null>(null);
	const [deleting, setDeleting] = useState<IFaq | null>(null);

	const canCreate = useHasPermission("faqs", "create");
	const canUpdate = useHasPermission("faqs", "update");
	const canDelete = useHasPermission("faqs", "delete");

	const deleteMutation = useDeleteFaq(() => setDeleting(null));

	const { data, isLoading, isFetching } = useQuery(
		getFaqsOptions({
			search: search || undefined,
			category: category === ALL ? undefined : category,
			isPublished: status === ALL ? undefined : status === "published",
			page,
		}),
	);
	const { data: categories } = useQuery(getFaqCategoriesOptions());

	const faqs = data?.data ?? [];
	const isFiltered = !!search || category !== ALL || status !== ALL;

	const columns = getFaqColumns(
		canUpdate || canDelete
			? { onEdit: setEditing, onDelete: setDeleting }
			: undefined,
	);

	const resetTo = <T,>(setter: (value: T) => void) => {
		return (value: T) => {
			setter(value);
			setPage(1);
		};
	};

	return (
		<>
			<ListCard
				title="FAQs"
				description="Questions and answers shown on the public help page"
				action={
					<div className="flex flex-col gap-2 sm:flex-row sm:items-center">
						<SearchInput
							placeholder="Search FAQs..."
							onSearch={resetTo(setSearch)}
							className="w-full sm:w-56"
						/>
						<SelectFilter
							value={category}
							onValueChange={resetTo(setCategory)}
							className="w-full sm:w-44"
							items={[
								{ value: ALL, label: "All categories" },
								...(categories ?? []).map((item) => ({
									value: item,
									label: item,
								})),
							]}
						/>
						<SelectFilter
							value={status}
							onValueChange={resetTo(setStatus)}
							className="w-full sm:w-40"
							items={STATUS_ITEMS}
						/>
						{canCreate && (
							<Button onClick={() => setIsCreateOpen(true)}>
								<PlusIcon /> Create
							</Button>
						)}
					</div>
				}
				isLoading={isLoading}
				isEmpty={!isFiltered && faqs.length === 0}
				loading={<LoadingState art={<FaqEmptyArt />} text="Loading FAQs…" />}
				empty={
					<EmptyState
						art={<FaqEmptyArt />}
						title="No FAQs yet, add your first question to start building the help page."
					/>
				}
			>
				<ServerDataTable
					columns={columns}
					data={faqs}
					page={page}
					hasMore={data?.hasMore ?? false}
					onPageChange={setPage}
					isFetching={isFetching}
				/>
			</ListCard>

			{isCreateOpen && (
				<CreateDialogV2
					title="New FAQ"
					description="Add a question to the public help page"
					isOpen={isCreateOpen}
					onOpenChange={setIsCreateOpen}
				>
					<FaqForm onSuccess={() => setIsCreateOpen(false)} />
				</CreateDialogV2>
			)}

			{editing && (
				<EditDialog
					title="Edit FAQ"
					description="Update this question and answer"
					isOpen={!!editing}
					onOpenChange={(open) => {
						if (!open) setEditing(null);
					}}
				>
					<FaqForm
						initialValues={editing}
						onSuccess={() => setEditing(null)}
					/>
				</EditDialog>
			)}

			{deleting && (
				<DeleteDialog
					isOpen={!!deleting}
					onOpenChange={(open) => {
						if (!open) setDeleting(null);
					}}
					isPending={deleteMutation.isPending}
					title="Delete this FAQ?"
					description={`"${deleting.question}" will be removed from the help page. This cannot be undone.`}
					onConfirm={() => deleteMutation.mutate(deleting.id)}
				/>
			)}
		</>
	);
}
