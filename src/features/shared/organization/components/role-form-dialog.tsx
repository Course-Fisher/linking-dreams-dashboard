import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheckIcon } from "lucide-react";
import { z } from "zod";
import { CreateDialogV2 } from "#/components/shared/dialog/create-dialog";
import { Button } from "#/components/ui/button";
import { Checkbox } from "#/components/ui/checkbox";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
	FieldLegend,
	FieldSet,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { Spinner } from "#/components/ui/spinner";
import { cn } from "#/lib/utils";
import { organizationKeys } from "../constants";
import { useCreateRole, useUpdateRole } from "../mutations";
import { getCurrentOrganizationOptions } from "../queries";
import { ACTIONS, type IOrganizationRole } from "../types";

const roleSchema = z.object({
	name: z.string().min(1, "Role name is required"),
	permission: z.record(z.string(), z.array(z.string())),
});

// Shared grid template so the action-column headers line up with the
// checkboxes in every resource row.
const PERMISSION_GRID =
	"grid grid-cols-[minmax(6rem,1fr)_repeat(4,3.75rem)] items-center gap-x-2";

interface RoleFormDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	initialValues?: IOrganizationRole;
}

export function RoleFormDialog({
	isOpen,
	onOpenChange,
	initialValues,
}: RoleFormDialogProps) {
	const queryClient = useQueryClient();
	const isEdit = !!initialValues;
	const { data: organization } = useQuery(getCurrentOrganizationOptions());
	const resources = organization?.resources ?? [];

	const createConfig = useCreateRole();
	const updateConfig = useUpdateRole();

	const mutation = useMutation({
		mutationFn: isEdit
			? (values: { name: string; permission: Record<string, string[]> }) =>
					updateConfig.mutationFn({
						roleId: initialValues.id,
						payload: { permission: values.permission },
					})
			: createConfig.mutationFn,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: organizationKeys.roles() });
			onOpenChange(false);
		},
	});

	const form = useForm({
		defaultValues: {
			name: initialValues?.role ?? "",
			permission: initialValues?.permission ?? ({} as Record<string, string[]>),
		},
		validators: { onSubmit: roleSchema },
		onSubmit: async ({ value }) => {
			mutation.mutate(value);
		},
	});

	return (
		<CreateDialogV2
			title={isEdit ? "Edit role" : "New role"}
			description="Choose which actions this role can perform on each resource"
			isOpen={isOpen}
			onOpenChange={onOpenChange}
		>
			<form
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
				className="flex flex-col gap-6"
			>
				<FieldGroup>
					<form.Field name="name">
						{(field) => {
							const isInvalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field data-invalid={isInvalid}>
									<FieldLabel htmlFor={field.name}>Role name</FieldLabel>
									<Input
										id={field.name}
										name={field.name}
										value={field.state.value}
										disabled={isEdit}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										placeholder="finance-admin"
										aria-invalid={isInvalid}
									/>
									{isInvalid ? (
										<FieldError errors={field.state.meta.errors} />
									) : (
										!isEdit && (
											<FieldDescription>
												A short, lowercase identifier — it can't be changed
												later.
											</FieldDescription>
										)
									)}
								</Field>
							);
						}}
					</form.Field>

					<form.Field name="permission">
						{(field) => {
							const value = field.state.value;
							const commit = (next: Record<string, string[]>) =>
								field.handleChange(next);

							// Tri-state helper: false (none) | true (all) | "indeterminate".
							const triState = (selected: number, total: number) =>
								selected === 0
									? false
									: selected === total
										? true
										: ("indeterminate" as const);

							const toggleCell = (
								resource: string,
								action: string,
								checked: boolean,
							) => {
								const current = value[resource] ?? [];
								commit({
									...value,
									[resource]: checked
										? [...current, action]
										: current.filter((a) => a !== action),
								});
							};

							// A whole resource row.
							const rowState = (resource: string) =>
								triState((value[resource] ?? []).length, ACTIONS.length);
							const toggleRow = (resource: string, checked: boolean) =>
								commit({ ...value, [resource]: checked ? [...ACTIONS] : [] });

							// A whole action column, across every resource.
							const columnState = (action: string) =>
								triState(
									resources.filter((r) => (value[r] ?? []).includes(action))
										.length,
									resources.length,
								);
							const toggleColumn = (action: string, checked: boolean) => {
								const next = { ...value };
								for (const r of resources) {
									const current = next[r] ?? [];
									next[r] = checked
										? Array.from(new Set([...current, action]))
										: current.filter((a) => a !== action);
								}
								commit(next);
							};

							// Every cell in the matrix.
							const allState = () =>
								triState(
									resources.reduce(
										(sum, r) => sum + (value[r] ?? []).length,
										0,
									),
									resources.length * ACTIONS.length,
								);
							const toggleAll = (checked: boolean) =>
								commit(
									Object.fromEntries(
										resources.map((r) => [r, checked ? [...ACTIONS] : []]),
									),
								);

							return (
								<FieldSet>
									<FieldLegend variant="label">Permissions</FieldLegend>
									<FieldDescription>
										Choose which actions this role can perform on each resource.
									</FieldDescription>

									{resources.length === 0 ? (
										<Empty className="rounded-lg border border-dashed py-8">
											<EmptyHeader>
												<EmptyMedia variant="icon">
													<ShieldCheckIcon />
												</EmptyMedia>
												<EmptyTitle>No resources</EmptyTitle>
												<EmptyDescription>
													This organization has no resources to grant access to
													yet.
												</EmptyDescription>
											</EmptyHeader>
										</Empty>
									) : (
										<div className="overflow-hidden rounded-lg border">
											<div
												className={cn(
													PERMISSION_GRID,
													"border-b bg-muted/40 px-3 py-2",
												)}
											>
												<span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
													<Checkbox
														checked={allState()}
														aria-label="Select all permissions"
														onCheckedChange={(v) => toggleAll(v === true)}
													/>
													Resource
												</span>
												{ACTIONS.map((action) => (
													<div
														key={action}
														className="flex flex-col items-center gap-1.5 justify-self-center"
													>
														<span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
															{action}
														</span>
														<Checkbox
															checked={columnState(action)}
															aria-label={`Select ${action} for all resources`}
															onCheckedChange={(v) =>
																toggleColumn(action, v === true)
															}
														/>
													</div>
												))}
											</div>

											<div className="divide-y">
												{resources.map((resource, index) => {
													const current = value[resource] ?? [];
													return (
														<div
															key={resource}
															className={cn(
																PERMISSION_GRID,
																"fade-in slide-in-from-bottom-1 animate-in px-3 py-2.5 transition-colors hover:bg-muted/40",
															)}
															style={{ animationDelay: `${index * 40}ms` }}
														>
															<span className="flex items-center gap-2 text-sm font-medium capitalize">
																<Checkbox
																	checked={rowState(resource)}
																	aria-label={`Select all ${resource} permissions`}
																	onCheckedChange={(v) =>
																		toggleRow(resource, v === true)
																	}
																/>
																{resource}
															</span>
															{ACTIONS.map((action) => (
																<div
																	key={action}
																	className="justify-self-center"
																>
																	<Checkbox
																		checked={current.includes(action)}
																		aria-label={`${action} ${resource}`}
																		onCheckedChange={(value) =>
																			toggleCell(
																				resource,
																				action,
																				value === true,
																			)
																		}
																	/>
																</div>
															))}
														</div>
													);
												})}
											</div>
										</div>
									)}
								</FieldSet>
							);
						}}
					</form.Field>
				</FieldGroup>

				<form.Subscribe
					selector={(state) => [state.isSubmitting, state.canSubmit]}
				>
					{([isSubmitting, canSubmit]) => (
						<div className="flex justify-end gap-3">
							<Button
								type="submit"
								disabled={isSubmitting || mutation.isPending || !canSubmit}
							>
								{(isSubmitting || mutation.isPending) && <Spinner />}
								{isEdit ? "Save" : "Create"}
							</Button>
						</div>
					)}
				</form.Subscribe>
			</form>
		</CreateDialogV2>
	);
}
