import { useQuery } from "@tanstack/react-query";
import { ArrowDownIcon } from "lucide-react";
import { useState } from "react";
import { Label } from "#/components/ui/label";
import { RadioGroup, RadioGroupItem } from "#/components/ui/radio-group";
import {
	getScopeCategoryOptions,
	getScopeCourseOptions,
	getScopeInstructorOptions,
} from "../queries";
import {
	applyCategories,
	applyCourses,
	applyInstructors,
	EMPTY_SCOPE,
	isNarrowed,
} from "../scope-cascade";
import type { IRoleScope } from "../types";
import { ScopePicker } from "./scope-picker";

export { EMPTY_SCOPE, isNarrowed };

interface RoleScopeFieldProps {
	value: IRoleScope;
	restricted: boolean;
	onRestrictedChange: (restricted: boolean) => void;
	onChange: (scope: IRoleScope) => void;
}

export function RoleScopeField({
	value,
	restricted,
	onRestrictedChange,
	onChange,
}: RoleScopeFieldProps) {
	const [categorySearch, setCategorySearch] = useState("");
	const [instructorSearch, setInstructorSearch] = useState("");
	const [courseSearch, setCourseSearch] = useState("");

	const categories = useQuery({
		...getScopeCategoryOptions(categorySearch),
		enabled: restricted,
	});
	const instructors = useQuery({
		...getScopeInstructorOptions(instructorSearch, value.categoryIds),
		enabled: restricted,
	});
	const courses = useQuery({
		...getScopeCourseOptions(
			courseSearch,
			value.categoryIds,
			value.instructorIds,
		),
		enabled: restricted,
	});

	const setCategories = (categoryIds: number[]) =>
		onChange(applyCategories(value, categoryIds));
	const setInstructors = (instructorIds: string[]) =>
		onChange(applyInstructors(value, instructorIds));
	const setCourses = (courseIds: number[]) =>
		onChange(applyCourses(value, courseIds));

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
					<RadioGroupItem value="all" id="role-scope-all" />
					<Label htmlFor="role-scope-all" className="text-sm font-normal">
						All courses
					</Label>
				</div>
				<div className="flex items-center gap-2">
					<RadioGroupItem value="selected" id="role-scope-selected" />
					<Label htmlFor="role-scope-selected" className="text-sm font-normal">
						Selected only
					</Label>
				</div>
			</RadioGroup>

			{restricted ? (
				<div className="flex flex-col gap-3">
					<ScopePicker
						label="Categories"
						options={(categories.data?.data ?? []).map((category) => ({
							value: category.id,
							label: category.title,
						}))}
						value={value.categoryIds}
						onChange={setCategories}
						search={categorySearch}
						onSearchChange={setCategorySearch}
						emptyText="No categories"
						isLoading={categories.isFetching}
					/>

					<CascadeArrow />

					<ScopePicker
						label="Instructors"
						options={(instructors.data?.data ?? []).map((instructor) => ({
							value: instructor.id,
							label: instructor.name,
							hint: instructor.email,
						}))}
						value={value.instructorIds}
						onChange={setInstructors}
						search={instructorSearch}
						onSearchChange={setInstructorSearch}
						emptyText={
							value.categoryIds.length > 0
								? "No instructors teach in the selected categories"
								: "No instructors"
						}
						isLoading={instructors.isFetching}
					/>

					<CascadeArrow />

					<ScopePicker
						label="Courses"
						options={(courses.data?.data ?? []).map((course) => ({
							value: course.id,
							label: course.title,
						}))}
						value={value.courseIds}
						onChange={setCourses}
						search={courseSearch}
						onSearchChange={setCourseSearch}
						emptyText="No courses match the selection above"
						isLoading={courses.isFetching}
					/>

					<ScopeSummary
						scope={value}
						matched={courses.data?.data.length ?? 0}
						hasMore={!!courses.data?.hasMore}
						isSearching={courseSearch.trim().length > 0}
					/>
				</div>
			) : (
				<p className="text-sm text-muted-foreground">
					Reaches every course on the platform, and every enrolment,
					transaction, learner and figure that follows from them.
				</p>
			)}
		</div>
	);
}

function CascadeArrow() {
	return (
		<div className="flex items-center gap-2 pl-1 text-xs text-muted-foreground">
			<ArrowDownIcon className="size-3.5" aria-hidden />
			narrows
		</div>
	);
}

function ScopeSummary({
	scope,
	matched,
	hasMore,
	isSearching,
}: {
	scope: IRoleScope;
	matched: number;
	hasMore: boolean;
	isSearching: boolean;
}) {
	if (!isNarrowed(scope)) {
		return (
			<p className="text-sm text-muted-foreground">
				Nothing selected yet, this role would reach no courses at all.
			</p>
		);
	}

	const parts: string[] = [];
	if (scope.categoryIds.length > 0) {
		parts.push(`${scope.categoryIds.length} categories`);
	}
	if (scope.instructorIds.length > 0) {
		parts.push(`${scope.instructorIds.length} instructors`);
	}
	parts.push(
		scope.courseIds.length > 0
			? `${scope.courseIds.length} named courses`
			: isSearching
				? "all matching courses"
				: `${matched}${hasMore ? "+" : ""} courses`,
	);

	return (
		<p className="text-sm text-muted-foreground">
			<span className="font-medium text-foreground">{parts.join(" · ")}</span>:
			enrolments, transactions, learners and revenue all follow this.
		</p>
	);
}
