import { useAppForm } from "#/components/form";
import { FieldGroup } from "#/components/ui/field";
import {
	announcementSchema,
	type ICreateAnnouncementPayload,
} from "#/features/shared/announcements/schema";
import type { IAnnouncement } from "#/features/shared/announcements/types";

interface AnnouncementFormProps {
	initialValues?: IAnnouncement;
	onSubmit: (values: ICreateAnnouncementPayload) => void;
	isPending: boolean;
}

export function AnnouncementForm({
	initialValues,
	onSubmit,
	isPending,
}: AnnouncementFormProps) {
	const isEdit = !!initialValues;

	const form = useAppForm({
		defaultValues: {
			title: initialValues?.title ?? "",
			content: initialValues?.content ?? "",
			isPublished: initialValues?.isPublished ?? true,
		},
		validators: { onSubmit: announcementSchema },
		onSubmit: async ({ value }) => {
			onSubmit(value);
		},
	});

	return (
		<div className="flex flex-col gap-6">
			<form
				id="announcement-form"
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<FieldGroup>
					<form.AppField name="title">
						{(field) => (
							<field.TextField
								label="Title"
								placeholder="Announcement title"
								autoFocus
							/>
						)}
					</form.AppField>

					<form.AppField name="content">
						{(field) => (
							<field.TextareaField
								label="Content"
								placeholder="Write your message here..."
								rows={6}
							/>
						)}
					</form.AppField>

					<form.AppField name="isPublished">
						{(field) => (
							<field.SwitchField
								title="Published"
								description="Draft or Published"
							/>
						)}
					</form.AppField>
				</FieldGroup>
			</form>

			<form.AppForm>
				<div className="flex justify-end gap-3">
					<form.SubmitButton formId="announcement-form" isPending={isPending}>
						{isEdit ? "Save" : "Create"}
					</form.SubmitButton>
				</div>
			</form.AppForm>
		</div>
	);
}
