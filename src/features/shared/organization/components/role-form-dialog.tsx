import { ShieldCheckIcon } from "lucide-react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { Checkbox } from "#/components/ui/checkbox";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import { FieldDescription, FieldLegend, FieldSet } from "#/components/ui/field";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import { cn } from "#/lib/utils";
import { ACTIONS, type IOrganizationRole } from "../types";
import {
	RoleIdentityArt,
	RolePermissionsArt,
} from "./organization-illustrations";

const roleSchema = z.object({
	name: z.string().min(1, "Role name is required"),
	permission: z.record(z.string(), z.array(z.string())),
});

type RoleFormValues = z.infer<typeof roleSchema>;

// Shared grid template so the action-column headers line up with the
// checkboxes in every resource row.
const PERMISSION_GRID =
	"grid grid-cols-[minmax(6rem,1fr)_repeat(4,3.75rem)] items-center gap-x-2";

interface RoleFormDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	/** The resources this organization can grant access to. */
	resources: string[];
	/** Existing role when editing; omit to create. */
	initialValues?: IOrganizationRole;
	onSubmit: (value: RoleFormValues) => void;
	isPending?: boolean;
}

export function RoleFormDialog({
	isOpen,
	onOpenChange,
	resources,
	initialValues,
	onSubmit,
	isPending,
}: RoleFormDialogProps) {
	const isEdit = !!initialValues;

	const form = useAppForm({
		defaultValues: {
			name: initialValues?.role ?? "",
			permission: initialValues?.permission ?? ({} as Record<string, string[]>),
		},
		validators: { onSubmit: roleSchema },
		onSubmit: async ({ value }) => {
			onSubmit(value);
		},
	});

	const steps: StepDef<RoleFormValues>[] = [
		{
			key: "identity",
			eyebrow: "Identity",
			title: "Name this role",
			description: isEdit
				? "The role's identifier — locked once created."
				: "A short, lowercase identifier for this role. It can't be changed later.",
			art: RoleIdentityArt,
			canAdvance: (v) => v.name.trim().length > 0,
			render: () => (
				<form.AppField name="name">
					{(field) => (
						<field.TextField
							label="Role name"
							placeholder="finance-admin"
							disabled={isEdit}
							autoFocus
						/>
					)}
				</form.AppField>
			),
		},
		{
			key: "permissions",
			eyebrow: "Access",
			title: "Choose permissions",
			description: "Pick which actions this role can perform on each resource.",
			art: RolePermissionsArt,
			canAdvance: () => true,
			fullWidth: true,
			render: () => (
				<form.AppField name="permission">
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
								resources.reduce((sum, r) => sum + (value[r] ?? []).length, 0),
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
															<div key={action} className="justify-self-center">
																<Checkbox
																	checked={current.includes(action)}
																	aria-label={`${action} ${resource}`}
																	onCheckedChange={(checked) =>
																		toggleCell(
																			resource,
																			action,
																			checked === true,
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
				</form.AppField>
			),
		},
	];

	return (
		<FormDialog
			title={isEdit ? "Edit role" : "New role"}
			description="Choose which actions this role can perform on each resource"
			open={isOpen}
			onOpenChange={onOpenChange}
		>
			<form.Subscribe selector={(s) => s.values}>
				{(values) => (
					<FormStepper<RoleFormValues>
						steps={steps}
						values={values}
						eyebrow={isEdit ? "Edit role" : "New role"}
						submitLabel={isEdit ? "Save changes" : "Create role"}
						pendingLabel={isEdit ? "Saving…" : "Creating…"}
						isPending={!!isPending}
						onComplete={() => form.handleSubmit()}
						onCancel={() => onOpenChange(false)}
					/>
				)}
			</form.Subscribe>
		</FormDialog>
	);
}
