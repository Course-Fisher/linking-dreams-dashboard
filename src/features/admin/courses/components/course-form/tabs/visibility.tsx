import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { ListCard } from "#/components/shared/list-card";
import { FieldGroup } from "#/components/ui/field";
import { coursesKeys } from "#/features/admin/courses/constants";
import { useUpdateCourse } from "#/features/admin/courses/mutations";
import type {
	CourseLabelOverride,
	ICourse,
} from "#/features/admin/courses/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";

const AUTO_LABEL = "auto";

const LABEL_OPTIONS = [
	{ value: AUTO_LABEL, label: "Automatic (from sales and age)" },
	{ value: "best_seller", label: "Best Seller" },
	{ value: "hot_new", label: "Hot & New" },
	{ value: "value_for_money", label: "Value for money" },
	{ value: "none", label: "No label" },
];

const schema = z.object({
	totalSeats: z.number().int().min(1, "Seats must be at least 1").nullable(),
	isHiddenFromApp: z.boolean(),
	isFeatured: z.boolean(),
	isValueForMoney: z.boolean(),
	labelOverride: z.string(),
	includes: z.array(z.string()),
});

const FORM_ID = "course-visibility-form";

export function VisibilityTab({ course }: { course: ICourse }) {
	const queryClient = useQueryClient();
	const canUpdate = useHasPermission("courses", "update");
	const updateMutation = useUpdateCourse(() => {
		queryClient.invalidateQueries({ queryKey: coursesKeys.detail(course.id) });
	});

	const form = useAppForm({
		defaultValues: {
			totalSeats: course.totalSeats ?? null,
			isHiddenFromApp: course.isHiddenFromApp ?? false,
			isFeatured: course.isFeatured ?? false,
			isValueForMoney: course.isValueForMoney ?? false,
			labelOverride: course.labelOverride ?? AUTO_LABEL,
			includes: course.includes ?? [],
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			updateMutation.mutate({
				id: course.id,
				data: {
					totalSeats: value.totalSeats,
					isHiddenFromApp: value.isHiddenFromApp,
					isFeatured: value.isFeatured,
					isValueForMoney: value.isValueForMoney,
					labelOverride:
						value.labelOverride === AUTO_LABEL
							? null
							: (value.labelOverride as CourseLabelOverride),
					includes: value.includes.map((item) => item.trim()).filter(Boolean),
				},
			});
		},
	});

	return (
		<ListCard
			title="Visibility & merchandising"
			description="Control how this course appears in the app: seat limit, hiding, labels and the 'This course includes' list."
			footer={
				canUpdate && (
					<div className="flex w-full justify-end">
						<form.AppForm>
							<form.SubmitButton
								formId={FORM_ID}
								isPending={updateMutation.isPending}
							>
								Save
							</form.SubmitButton>
						</form.AppForm>
					</div>
				)
			}
		>
			<form
				id={FORM_ID}
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<fieldset disabled={!canUpdate} className="contents">
					<FieldGroup>
						<form.AppField name="totalSeats">
							{(field) => (
								<field.NumberField
									label="Total seats"
									min={1}
									placeholder="Unlimited"
									description="When enrolled students reach this number the course is hidden from the app automatically. Leave empty for no limit."
								/>
							)}
						</form.AppField>

						<form.AppField name="isHiddenFromApp">
							{(field) => (
								<field.SwitchField
									title="Hide from app"
									description="Hides the course from every list, search and rail in the app. Enrolled students keep access."
								/>
							)}
						</form.AppField>

						<form.AppField name="isFeatured">
							{(field) => (
								<field.SwitchField
									title="Featured"
									description="Eligible for the Featured courses rail."
								/>
							)}
						</form.AppField>

						<form.AppField name="isValueForMoney">
							{(field) => (
								<field.SwitchField
									title="Value for money"
									description="Adds the Value for money label."
								/>
							)}
						</form.AppField>

						<form.AppField name="labelOverride">
							{(field) => (
								<field.SelectField
									label="Label"
									options={LABEL_OPTIONS}
									description="Best Seller and Hot & New are computed automatically. Pick one here to override."
								/>
							)}
						</form.AppField>

						<form.AppField name="includes">
							{(field) => (
								<field.StringListField
									label="This course includes"
									placeholder="e.g. Mock tests and feedback"
									addLabel="Add item"
									description="Extra bullets shown after the automatic ones (video hours, live classes, resources, certificate)."
								/>
							)}
						</form.AppField>
					</FieldGroup>
				</fieldset>
			</form>
		</ListCard>
	);
}
