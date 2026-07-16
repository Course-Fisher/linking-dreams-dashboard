import { CheckIcon } from "lucide-react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { WorkingTitleArt } from "#/features/instructor/courses/components/course-form/create-illustrations";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import {
	LessonBasicsArt,
	QuizArt,
	ResourceArt,
	ScheduleArt,
	SectionDetailsArt,
} from "#/features/shared/courses/components/stepper/illustrations";
import { useTutorialPreferenceStore } from "../preference-store";

/** No form values — every step is always advanceable. */
type TutorialValues = Record<string, never>;

function Points({ items }: { items: string[] }) {
	return (
		<ul className="flex flex-col gap-2">
			{items.map((item) => (
				<li key={item} className="flex items-start gap-2 text-sm">
					<CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
					<span className="text-muted-foreground">{item}</span>
				</li>
			))}
		</ul>
	);
}

const steps: StepDef<TutorialValues>[] = [
	{
		key: "course",
		eyebrow: "1. Course",
		title: "Everything starts with a course",
		description: "The top-level container students browse and enroll in.",
		art: WorkingTitleArt,
		canAdvance: () => true,
		render: () => (
			<Points
				items={[
					"Holds the title, description, price, and category",
					"Must be published before students can enroll",
					"Contains one or more sections",
				]}
			/>
		),
	},
	{
		key: "sections",
		eyebrow: "2. Sections",
		title: "Sections organize the course",
		description: "Chapters that group related lessons together.",
		art: SectionDetailsArt,
		canAdvance: () => true,
		render: () => (
			<Points
				items={[
					'Ordered chapters inside a course, e.g. "Getting Started"',
					"Can be reordered by dragging in the course editor",
					"Each section contains one or more lessons",
				]}
			/>
		),
	},
	{
		key: "lessons",
		eyebrow: "3. Lessons",
		title: "Lessons deliver the content",
		description: "Individual video, text, or mixed-media units.",
		art: LessonBasicsArt,
		canAdvance: () => true,
		render: () => (
			<Points
				items={[
					"Lives inside a section, played in order by students",
					"Supports video, rich text, or both",
					"Can be marked free to preview before enrolling",
				]}
			/>
		),
	},
	{
		key: "resources",
		eyebrow: "4. Resources & assignments",
		title: "Attach material to a lesson",
		description: "Supporting files, links, and gradable assignments.",
		art: ResourceArt,
		canAdvance: () => true,
		render: () => (
			<Points
				items={[
					"Links, text, images, video, or PDFs attached to a lesson",
					'The "Assignment" type adds a due date and max score',
					"Students submit work; instructors grade it from the course",
				]}
			/>
		),
	},
	{
		key: "quizzes",
		eyebrow: "5. Quizzes",
		title: "Test understanding with quizzes",
		description: "Question sets attached to a course to check progress.",
		art: QuizArt,
		canAdvance: () => true,
		render: () => (
			<Points
				items={[
					"Built from multiple-choice or short-answer questions",
					"Attempts and scores are tracked per student",
					"Great for checkpoints between sections",
				]}
			/>
		),
	},
	{
		key: "attendance",
		eyebrow: "6. Live classes",
		title: "Run live classes with attendance",
		description:
			"Scheduled sessions on top of the course, tracked per student.",
		art: ScheduleArt,
		canAdvance: () => true,
		render: () => (
			<Points
				items={[
					"A session has a title, date/time, duration, and meeting link",
					"Students see upcoming sessions on the course page and join via the link",
					"Mark each student present or absent afterward to track attendance",
				]}
			/>
		),
	},
];

export function HowItWorksDialog({
	open,
	onOpenChange,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const markHowItWorksSeen = useTutorialPreferenceStore(
		(s) => s.markHowItWorksSeen,
	);

	const close = () => {
		markHowItWorksSeen();
		onOpenChange(false);
	};

	return (
		<FormDialog
			title="How the course flow works"
			description="A quick tour of courses, sections, lessons, resources, quizzes, and live classes."
			open={open}
			onOpenChange={onOpenChange}
		>
			<FormStepper<TutorialValues>
				steps={steps}
				values={{} as TutorialValues}
				eyebrow="How it works"
				submitLabel="Got it"
				isPending={false}
				onComplete={close}
				onCancel={close}
			/>
		</FormDialog>
	);
}
