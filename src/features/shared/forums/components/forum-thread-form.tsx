import { useAppForm } from "#/components/form";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import {
	ChatArt,
	DiscussionArt,
} from "#/features/shared/courses/components/stepper/illustrations";
import { WHOLE_COURSE_VALUE } from "#/features/shared/sections/constants";
import { useSectionOptions } from "#/features/shared/sections/hooks";
import {
	THREAD_TYPE_LABELS,
	THREAD_TYPES,
	type ThreadType,
} from "../constants";
import { useCreateThread } from "../mutations";
import { createThreadSchema } from "../schema";

type ThreadFormValues = {
	title: string;
	body: string;
	type: string;
	sectionId: string;
};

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
				type: value.type as ThreadType,
				sectionId:
					value.sectionId === WHOLE_COURSE_VALUE ? undefined : value.sectionId,
			}),
	});

	const steps: StepDef<ThreadFormValues>[] = [
		{
			key: "details",
			eyebrow: "New thread",
			title: "Start a discussion",
			description: "Give your thread a clear title and set its type and scope.",
			art: DiscussionArt,
			canAdvance: (v) => v.title.trim().length > 0,
			render: () => (
				<>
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
				</>
			),
		},
		{
			key: "body",
			eyebrow: "",
			title: "Write your post",
			description:
				"Share the details, ask a question, start a conversation, or share an update.",
			art: ChatArt,
			canAdvance: (v) => v.body.trim().length > 0,
			multiline: true,
			render: () => (
				<form.AppField name="body">
					{(field) => (
						<field.TextareaField
							label="Message"
							placeholder="Write the first post…"
							rows={8}
						/>
					)}
				</form.AppField>
			),
		},
	];

	return (
		<FormDialog
			title="New thread"
			description="Start a forum discussion for this course"
			open={open}
			onOpenChange={onOpenChange}
		>
			<form.Subscribe selector={(s) => s.values}>
				{(values) => (
					<FormStepper<ThreadFormValues>
						steps={steps}
						values={values}
						eyebrow="Forums"
						submitLabel="Post thread"
						pendingLabel="Posting…"
						isPending={create.isPending}
						onComplete={() => form.handleSubmit()}
						onCancel={() => onOpenChange(false)}
					/>
				)}
			</form.Subscribe>
		</FormDialog>
	);
}
