import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldGroup,
	FieldLabel,
	FieldLegend,
	FieldSet,
	FieldTitle,
} from "#/components/ui/field";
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

interface LevelProps {
	value: IRoleScope;
	onChange: (scope: IRoleScope) => void;
}

export function ScopeCategoryStep({
	value,
	onChange,
	restricted,
	onRestrictedChange,
}: LevelProps & {
	restricted: boolean;
	onRestrictedChange: (restricted: boolean) => void;
}) {
	const [search, setSearch] = useState("");
	const categories = useQuery({
		...getScopeCategoryOptions(search),
		enabled: restricted,
	});

	return (
		<FieldGroup>
			<FieldSet>
				<FieldLegend variant="label">Reach</FieldLegend>
				<RadioGroup
					value={restricted ? "selected" : "all"}
					onValueChange={(next) => {
						const isSelected = next === "selected";
						onRestrictedChange(isSelected);
						if (!isSelected) onChange(EMPTY_SCOPE);
					}}
				>
					<FieldLabel htmlFor="role-scope-all">
						<Field orientation="horizontal">
							<FieldContent>
								<FieldTitle>All courses</FieldTitle>
								<FieldDescription>
									Every course on the platform, and every enrolment,
									transaction, learner and figure that follows from them.
								</FieldDescription>
							</FieldContent>
							<RadioGroupItem value="all" id="role-scope-all" />
						</Field>
					</FieldLabel>

					<FieldLabel htmlFor="role-scope-selected">
						<Field orientation="horizontal">
							<FieldContent>
								<FieldTitle>Selected only</FieldTitle>
								<FieldDescription>
									Narrow by category, then instructor, then course, one step at
									a time.
								</FieldDescription>
							</FieldContent>
							<RadioGroupItem value="selected" id="role-scope-selected" />
						</Field>
					</FieldLabel>
				</RadioGroup>
			</FieldSet>

			{restricted && (
				<Field>
					<ScopePicker
						label="Categories"
						options={(categories.data?.data ?? []).map((category) => ({
							value: category.id,
							label: category.title,
						}))}
						value={value.categoryIds}
						onChange={(categoryIds) =>
							onChange(applyCategories(value, categoryIds))
						}
						search={search}
						onSearchChange={setSearch}
						emptyText="No categories"
						isLoading={categories.isFetching}
					/>
					<FieldDescription>
						The next step lists the instructors who teach in these categories.
					</FieldDescription>
				</Field>
			)}
		</FieldGroup>
	);
}

export function ScopeInstructorStep({ value, onChange }: LevelProps) {
	const [search, setSearch] = useState("");
	const instructors = useQuery(
		getScopeInstructorOptions(search, value.categoryIds),
	);
	const options = instructors.data?.data ?? [];

	return (
		<Field>
			<ScopePicker
				label="Instructors"
				options={options.map((instructor) => ({
					value: instructor.id,
					label: instructor.name,
					hint: instructor.email,
				}))}
				value={value.instructorIds}
				onChange={(instructorIds) =>
					onChange(applyInstructors(value, instructorIds))
				}
				search={search}
				onSearchChange={setSearch}
				emptyText="No instructors teach in the selected categories"
				isLoading={instructors.isFetching}
			/>
			<FieldDescription>
				{value.instructorIds.length > 0
					? "The next step lists their courses in these categories."
					: `Leave this empty to cover all ${options.length} of them.`}
			</FieldDescription>
		</Field>
	);
}

export function ScopeCourseStep({ value, onChange }: LevelProps) {
	const [search, setSearch] = useState("");
	const courses = useQuery(
		getScopeCourseOptions(search, value.categoryIds, value.instructorIds),
	);
	const options = courses.data?.data ?? [];

	return (
		<Field>
			<ScopePicker
				label="Courses"
				options={options.map((course) => ({
					value: course.id,
					label: course.title,
				}))}
				value={value.courseIds}
				onChange={(courseIds) => onChange(applyCourses(value, courseIds))}
				search={search}
				onSearchChange={setSearch}
				emptyText="No courses match the selection above"
				isLoading={courses.isFetching}
			/>
			<FieldDescription>
				{value.courseIds.length > 0
					? `${value.courseIds.length} named, enrolments, transactions, learners and revenue all follow these.`
					: `Leave this empty to cover all ${options.length}${
							courses.data?.hasMore ? "+" : ""
						} matching courses.`}
			</FieldDescription>
		</Field>
	);
}
