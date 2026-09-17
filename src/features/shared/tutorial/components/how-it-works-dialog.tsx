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

type TutorialValues = Record<string, never>;

function Points({ lead, items }: { lead: string; items: string[] }) {
	return (
		<div className="flex flex-col gap-3">
			<p className="text-sm text-muted-foreground">{lead}</p>
			<ul className="flex flex-col gap-2">
				{items.map((item) => (
					<li key={item} className="flex items-start gap-2 text-sm">
						<CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
						<span className="text-muted-foreground">{item}</span>
					</li>
				))}
			</ul>
		</div>
	);
}

const steps: StepDef<TutorialValues>[] = [
	{
		key: "course",
		title: "Everything starts with a course",
		art: WorkingTitleArt,
		canAdvance: () => true,
		render: () => (
			<Points
				lead="The top-level container students browse and enroll in."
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
		title: "Sections organize the course",
		art: SectionDetailsArt,
		canAdvance: () => true,
		render: () => (
			<Points
				lead="Chapters that group related lessons together."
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
		title: "Lessons deliver the content",
		art: LessonBasicsArt,
		canAdvance: () => true,
		render: () => (
			<Points
				lead="Individual video, text, or mixed-media units."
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
		title: "Attach material to a lesson",
		art: ResourceArt,
		canAdvance: () => true,
		render: () => (
			<Points
				lead="Supporting files, links, and gradable assignments."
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
		title: "Test understanding with quizzes",
		art: QuizArt,
		canAdvance: () => true,
		render: () => (
			<Points
				lead="Question sets attached to a course to check progress."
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
		title: "Run live classes with attendance",
		art: ScheduleArt,
		canAdvance: () => true,
		render: () => (
			<Points
				lead="Scheduled sessions on top of the course, tracked per student."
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
