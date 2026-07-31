import { useAppForm } from "#/components/form";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { WHOLE_COURSE_VALUE } from "#/features/shared/sections/constants";
import { useSectionOptions } from "#/features/shared/sections/hooks";
import {
	THREAD_TYPE_LABELS,
	THREAD_TYPES,
	type ThreadType,
} from "../constants";
import { useCreateThread } from "../mutations";
import { createThreadSchema } from "../schema";

export function ForumThreadForm({
	courseId,
	open,
	onOpenChange,
}: {
	courseId: string;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const { options: sectionOptions } = useSectionOptions(courseId);
	const create = useCreateThread(courseId, () => onOpenChange(false));

	const form = useAppForm({
		defaultValues: {
			title: "",
			body: "",
			type: "discussion" as ThreadType,
			sectionId: WHOLE_COURSE_VALUE,
		},
		validators: { onSubmit: createThreadSchema },
		onSubmit: ({ value }) =>
			create.mutateAsync({
				title: value.title,
				body: value.body,
				type: value.type,
				sectionId:
					value.sectionId === WHOLE_COURSE_VALUE ? undefined : value.sectionId,
			}),
	});

	return (
		<FormDialog
			title="New thread"
			description="Start a forum discussion for this course"
			open={open}
			onOpenChange={onOpenChange}
			contentClassName="sm:max-w-2xl"
		>
			<form
				className="flex flex-col gap-4"
				onSubmit={(e) => {
					e.preventDefault();
					form.handleSubmit();
				}}
			>
				<div>
					<h2 className="font-bold text-base">New thread</h2>
					<p className="text-muted-foreground text-sm">
						Everyone enrolled in this course can read and reply.
					</p>
				</div>

				<form.AppField name="title">
					{(field) => (
						<field.TextField
							label="Title"
							placeholder="What's the discussion about?"
							autoFocus
						/>
					)}
				</form.AppField>

				<div className="grid gap-4 sm:grid-cols-2">
					<form.AppField name="type">
						{(field) => (
							<field.SelectField
								label="Type"
								options={THREAD_TYPES.map((value) => ({
									value,
									label: THREAD_TYPE_LABELS[value],
								}))}
							/>
						)}
					</form.AppField>

					<form.AppField name="sectionId">
						{(field) => (
							<field.SelectField
								label="Scope"
								options={[
									{ value: WHOLE_COURSE_VALUE, label: "Whole course" },
									...sectionOptions,
								]}
							/>
						)}
					</form.AppField>
				</div>

				<form.AppField name="body">
					{(field) => (
						<field.TextareaField
							label="Message"
							placeholder="Write the first post…"
							rows={8}
						/>
					)}
				</form.AppField>

				<form.AppForm>
					<form.SubmitButton>Post thread</form.SubmitButton>
				</form.AppForm>
			</form>
		</FormDialog>
	);
}
