import { useState } from "react";
import { FieldLegend, FieldSet } from "#/components/ui/field";
import { Label } from "#/components/ui/label";
import { RadioGroup, RadioGroupItem } from "#/components/ui/radio-group";
import type { IResourceScope } from "../types";
import { ScopePicker } from "./scope-picker";

export const SCOPED_RESOURCES = [
	"courses",
	"enrollments",
	"transactions",
	"reviews",
] as const;
export type ScopedResource = (typeof SCOPED_RESOURCES)[number];

export const EMPTY_SCOPE: IResourceScope = {
	categoryIds: [],
	courseIds: [],
	instructorIds: [],
};

export interface ScopeOptionSources {
	categories: { value: number; label: string }[];
	courses: { value: number; label: string; hint?: string }[];
	instructors: { value: string; label: string; hint?: string }[];
	isLoading?: boolean;
}

const isNarrowed = (scope?: IResourceScope) =>
	!!scope &&
	(scope.categoryIds.length > 0 ||
		scope.courseIds.length > 0 ||
		scope.instructorIds.length > 0);

interface ScopeFieldsProps {
	initialScopes?: Record<string, IResourceScope>;
	onChange: (scopes: Record<string, IResourceScope>) => void;
	options: ScopeOptionSources;
	legend?: string;
}

export function ScopeFields({
	initialScopes,
	onChange,
	options,
	legend = "Course access",
}: ScopeFieldsProps) {
	const [scopes, setScopes] = useState<Record<string, IResourceScope>>(() =>
		Object.fromEntries(
			SCOPED_RESOURCES.map((resource) => [
				resource,
				initialScopes?.[resource] ?? EMPTY_SCOPE,
			]),
		),
	);
	const [restricted, setRestricted] = useState<Record<string, boolean>>(() =>
		Object.fromEntries(
			SCOPED_RESOURCES.map((resource) => [
				resource,
				isNarrowed(initialScopes?.[resource]),
			]),
		),
	);

	const emit = (
		nextScopes: Record<string, IResourceScope>,
		nextRestricted: Record<string, boolean>,
	) =>
		onChange(
			Object.fromEntries(
				SCOPED_RESOURCES.map((resource) => [
					resource,
					nextRestricted[resource]
						? (nextScopes[resource] ?? EMPTY_SCOPE)
						: EMPTY_SCOPE,
				]),
			),
		);

	const patchScope = (
		resource: ScopedResource,
		patch: Partial<IResourceScope>,
	) => {
		const next = {
			...scopes,
			[resource]: { ...(scopes[resource] ?? EMPTY_SCOPE), ...patch },
		};
		setScopes(next);
		emit(next, restricted);
	};

	const setMode = (resource: ScopedResource, isSelected: boolean) => {
		const nextRestricted = { ...restricted, [resource]: isSelected };
		const nextScopes = isSelected
			? scopes
			: { ...scopes, [resource]: EMPTY_SCOPE };
		setRestricted(nextRestricted);
		setScopes(nextScopes);
		emit(nextScopes, nextRestricted);
	};

	return (
		<FieldSet>
			<FieldLegend variant="label">{legend}</FieldLegend>
			<div className="flex flex-col gap-5">
				{SCOPED_RESOURCES.map((resource) => (
					<div key={resource} className="rounded-lg border p-3">
						<Label className="text-sm font-medium capitalize">{resource}</Label>

						<RadioGroup
							className="mt-2 flex gap-4"
							value={restricted[resource] ? "selected" : "all"}
							onValueChange={(next) => setMode(resource, next === "selected")}
						>
							<div className="flex items-center gap-2">
								<RadioGroupItem value="all" id={`${resource}-all`} />
								<Label
									htmlFor={`${resource}-all`}
									className="text-sm font-normal"
								>
									All
								</Label>
							</div>
							<div className="flex items-center gap-2">
								<RadioGroupItem value="selected" id={`${resource}-selected`} />
								<Label
									htmlFor={`${resource}-selected`}
									className="text-sm font-normal"
								>
									Selected only
								</Label>
							</div>
						</RadioGroup>

						{restricted[resource] ? (
							<div className="mt-3 grid gap-4 sm:grid-cols-3">
								<ScopePicker
									label="Categories"
									options={options.categories}
									value={scopes[resource]?.categoryIds ?? []}
									onChange={(categoryIds) =>
										patchScope(resource, { categoryIds })
									}
									emptyText="No categories"
									isLoading={options.isLoading}
								/>
								<ScopePicker
									label="Courses"
									options={options.courses}
									value={scopes[resource]?.courseIds ?? []}
									onChange={(courseIds) => patchScope(resource, { courseIds })}
									emptyText="No courses"
									isLoading={options.isLoading}
								/>
								<ScopePicker
									label="Instructors"
									options={options.instructors}
									value={scopes[resource]?.instructorIds ?? []}
									onChange={(instructorIds) =>
										patchScope(resource, { instructorIds })
									}
									emptyText="No instructors"
									isLoading={options.isLoading}
								/>
							</div>
						) : (
							<p className="mt-2 text-xs text-muted-foreground">
								Reaches everything. Pick “Selected only” to narrow by category,
								course or instructor, the three add up rather than narrowing
								each other.
							</p>
						)}
					</div>
				))}
			</div>
		</FieldSet>
	);
}
