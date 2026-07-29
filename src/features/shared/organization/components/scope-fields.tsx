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

export const isNarrowed = (scope?: IResourceScope) =>
	!!scope &&
	(scope.categoryIds.length > 0 ||
		scope.courseIds.length > 0 ||
		scope.instructorIds.length > 0);

export interface ScopeOptionSources {
	categories: { value: number; label: string }[];
	courses: { value: number; label: string; hint?: string }[];
	instructors: { value: string; label: string; hint?: string }[];
	isLoading?: boolean;
}

interface ResourceScopeFieldProps {
	resource: string;
	value: IResourceScope;
	restricted: boolean;
	onRestrictedChange: (restricted: boolean) => void;
	onChange: (scope: IResourceScope) => void;
	options: ScopeOptionSources;
}

export function ResourceScopeField({
	resource,
	value,
	restricted,
	onRestrictedChange,
	onChange,
	options,
}: ResourceScopeFieldProps) {
	const patch = (next: Partial<IResourceScope>) =>
		onChange({ ...value, ...next });

	return (
		<div className="flex flex-col gap-3">
			<RadioGroup
				className="flex gap-4"
				value={restricted ? "selected" : "all"}
				onValueChange={(next) => {
					const isSelected = next === "selected";
					onRestrictedChange(isSelected);
					if (!isSelected) onChange(EMPTY_SCOPE);
				}}
			>
				<div className="flex items-center gap-2">
					<RadioGroupItem value="all" id={`${resource}-all`} />
					<Label htmlFor={`${resource}-all`} className="text-sm font-normal">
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

			{restricted ? (
				<div className="grid gap-4 sm:grid-cols-3">
					<ScopePicker
						label="Categories"
						options={options.categories}
						value={value.categoryIds}
						onChange={(categoryIds) => patch({ categoryIds })}
						emptyText="No categories"
						isLoading={options.isLoading}
					/>
					<ScopePicker
						label="Courses"
						options={options.courses}
						value={value.courseIds}
						onChange={(courseIds) => patch({ courseIds })}
						emptyText="No courses"
						isLoading={options.isLoading}
					/>
					<ScopePicker
						label="Instructors"
						options={options.instructors}
						value={value.instructorIds}
						onChange={(instructorIds) => patch({ instructorIds })}
						emptyText="No instructors"
						isLoading={options.isLoading}
					/>
				</div>
			) : (
				<p className="text-sm text-muted-foreground">
					Reaches everything. Pick “Selected only” to narrow by category, course
					or instructor, the three add up rather than narrowing each other.
				</p>
			)}
		</div>
	);
}
