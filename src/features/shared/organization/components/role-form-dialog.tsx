import { ShieldCheckIcon } from "lucide-react";
import { useState } from "react";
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
import {
	actionColumns,
	actionsFor,
} from "#/features/shared/organization/menus";
import { cn } from "#/lib/utils";
import type { IOrganizationRole, IResourceScope } from "../types";
import {
	RoleIdentityArt,
	RolePermissionsArt,
} from "./organization-illustrations";
import { ScopeFields, type ScopeOptionSources } from "./scope-fields";

const roleSchema = z.object({
	name: z.string().min(1, "Role name is required"),
	permission: z.record(z.string(), z.array(z.string())),
});

type RoleFormValues = z.infer<typeof roleSchema>;

const PERMISSION_GRID = "grid items-center gap-x-2";
const gridStyle = (columnCount: number) => ({
	gridTemplateColumns: `minmax(6rem,1fr) repeat(${columnCount}, 3.75rem)`,
});

interface RoleFormDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	resources: string[];
	initialValues?: IOrganizationRole;
	scopeOptions: ScopeOptionSources;
	onSubmit: (
		value: RoleFormValues & { scopes: Record<string, IResourceScope> },
	) => void;
	isPending?: boolean;
}

export function RoleFormDialog({
	isOpen,
	onOpenChange,
	resources,
	initialValues,
	scopeOptions,
	onSubmit,
	isPending,
}: RoleFormDialogProps) {
	const isEdit = !!initialValues;
	const [scopes, setScopes] = useState<Record<string, IResourceScope>>(
		() => initialValues?.scopes ?? {},
	);
	const columns = actionColumns(resources);

	const form = useAppForm({
		defaultValues: {
			name: initialValues?.role ?? "",
			permission: initialValues?.permission ?? ({} as Record<string, string[]>),
		},
		validators: { onSubmit: roleSchema },
		onSubmit: async ({ value }) => {
			onSubmit({ ...value, scopes });
		},
	});

	const steps: StepDef<RoleFormValues>[] = [
		{
			key: "identity",
			eyebrow: "Identity",
			title: "Name this role",
			description: isEdit
				? "The role's identifier, locked once created."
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
			render: () => (
				<form.AppField name="permission">
					{(field) => {
						const value = field.state.value;
						const commit = (next: Record<string, string[]>) =>
							field.handleChange(next);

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

						const selectedCount = (resource: string) =>
							actionsFor(resource).filter((a) =>
								(value[resource] ?? []).includes(a),
							).length;

						const rowState = (resource: string) =>
							triState(selectedCount(resource), actionsFor(resource).length);
						const toggleRow = (resource: string, checked: boolean) =>
							commit({
								...value,
								[resource]: checked ? [...actionsFor(resource)] : [],
							});

						const supporting = (action: string) =>
							resources.filter((r) => actionsFor(r).includes(action));
						const columnState = (action: string) => {
							const applicable = supporting(action);
							return triState(
								applicable.filter((r) => (value[r] ?? []).includes(action))
									.length,
								applicable.length,
							);
						};
						const toggleColumn = (action: string, checked: boolean) => {
							const next = { ...value };
							for (const r of supporting(action)) {
								const current = next[r] ?? [];
								next[r] = checked
									? Array.from(new Set([...current, action]))
									: current.filter((a) => a !== action);
							}
							commit(next);
						};

						const allState = () =>
							triState(
								resources.reduce((sum, r) => sum + selectedCount(r), 0),
								resources.reduce((sum, r) => sum + actionsFor(r).length, 0),
							);
						const toggleAll = (checked: boolean) =>
							commit(
								Object.fromEntries(
									resources.map((r) => [r, checked ? [...actionsFor(r)] : []]),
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
											style={gridStyle(columns.length)}
										>
											<span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
												<Checkbox
													checked={allState()}
													aria-label="Select all permissions"
													onCheckedChange={(v) => toggleAll(v === true)}
												/>
												Resource
											</span>
											{columns.map((action) => (
												<div
													key={action}
													className="flex flex-col items-center gap-1.5 justify-self-center"
												>
													<span className="text-xs capitalize text-muted-foreground">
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
														style={{
															...gridStyle(columns.length),
															animationDelay: `${index * 40}ms`,
														}}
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
														{columns.map((action) => (
															<div key={action} className="justify-self-center">
																{actionsFor(resource).includes(action) ? (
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
																) : null}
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
		{
			key: "scope",
			eyebrow: "Scope",
			title: "Narrow to specific courses",
			description:
				"Which courses these permissions apply to. Leave a module on All unless this role should only cover part of the catalogue.",
			art: RolePermissionsArt,
			canAdvance: () => true,
			render: () => (
				<ScopeFields
					initialScopes={initialValues?.scopes}
					onChange={setScopes}
					options={scopeOptions}
					legend="Course access"
				/>
			),
		},
	];

	return (
		<FormDialog
			title={isEdit ? "Edit" : "Create"}
			description="Choose what this role can do, and which courses it applies to"
			open={isOpen}
			onOpenChange={onOpenChange}
		>
			<form.Subscribe selector={(s) => s.values}>
				{(values) => (
					<FormStepper<RoleFormValues>
						steps={steps}
						values={values}
						eyebrow={isEdit ? "Edit" : "Create"}
						submitLabel={isEdit ? "Save" : "Create"}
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
