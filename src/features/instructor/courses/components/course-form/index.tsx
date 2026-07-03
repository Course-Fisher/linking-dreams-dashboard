import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ReactNode, useCallback, useState } from "react";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import { coursesKeys } from "#/features/instructor/courses/constants";
import { useCreateCourse } from "#/features/instructor/courses/mutations";
import { getCategoriesOptions } from "#/features/shared/categories/queries";
import {
	DescribeArt,
	TeachTopicArt,
	WorkingTitleArt,
} from "./create-illustrations";

const schema = z.object({
	title: z.string().min(1, "Title is required"),
	description: z.string(),
	categoryId: z.union([z.number(), z.undefined()]),
});

type FormValues = z.infer<typeof schema>;
type StepKey = "category" | "title" | "description";

interface StepDef {
	key: StepKey;
	eyebrow: string;
	title: string;
	description: string;
	art: (props: { className?: string }) => ReactNode;
	/** Whether the user may advance from this step given the current values. */
	canAdvance: (values: FormValues) => boolean;
}

const STEPS: StepDef[] = [
	{
		key: "category",
		eyebrow: "Category",
		title: "What will you teach?",
		description:
			"Pick the area your course belongs to so the right learners can find it. You can change this later.",
		art: TeachTopicArt,
		canAdvance: () => true,
	},
	{
		key: "title",
		eyebrow: "Working title",
		title: "Give your course a title",
		description:
			"A clear, benefit-led title works best. Don't overthink it — you can refine it any time before publishing.",
		art: WorkingTitleArt,
		canAdvance: (v) => v.title.trim().length > 0,
	},
	{
		key: "description",
		eyebrow: "Description",
		title: "Describe what learners get",
		description:
			"Outline the outcomes and who it's for. This is optional now — the builder lets you flesh it out with media, curriculum and pricing.",
		art: DescribeArt,
		canAdvance: () => true,
	},
];

const slide = {
	enter: (d: number) => ({ opacity: 0, x: d * 36 }),
	center: { opacity: 1, x: 0 },
	exit: (d: number) => ({ opacity: 0, x: d * -36 }),
};
const transition = { type: "spring" as const, stiffness: 260, damping: 28 };

export function CourseForm({ onSuccess }: { onSuccess?: () => void }) {
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const reduce = useReducedMotion();
	const { data: categories } = useQuery(getCategoriesOptions());

	const [{ index, direction }, setStep] = useState({ index: 0, direction: 1 });
	const isFirst = index === 0;
	const isLast = index === STEPS.length - 1;
	const current = STEPS[index];

	const createMutation = useCreateCourse((created) => {
		queryClient.invalidateQueries({ queryKey: coursesKeys.lists() });
		navigate({
			to: "/instructor/courses/$courseId/edit",
			params: { courseId: created.id },
		});
		onSuccess?.();
	});

	const form = useAppForm({
		defaultValues: {
			title: "",
			description: "",
			categoryId: undefined as number | undefined,
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			createMutation.mutate({
				title: value.title,
				description: value.description,
				categoryId: value.categoryId ?? null,
				level: "beginner",
				thumbnail: null,
				promotionalVideo: null,
				isFree: false,
				price: 0,
				discountedPrice: 0,
				isPublished: false,
			});
		},
	});

	const goNext = useCallback(() => {
		if (!current.canAdvance(form.state.values)) return;
		if (isLast) {
			form.handleSubmit();
			return;
		}
		setStep((s) => ({ index: s.index + 1, direction: 1 }));
	}, [current, form, isLast]);

	const goPrev = useCallback(() => {
		setStep((s) => ({ index: Math.max(0, s.index - 1), direction: -1 }));
	}, []);

	// Enter advances on single-line steps (native form submit); the rich-text
	// description step keeps Enter for new lines.
	const onSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (current.key === "description") return;
		goNext();
	};

	const dir = reduce ? 0 : direction;
	const Art = current.art;

	return (
		<div className="flex min-h-[540px] flex-1 flex-col overflow-hidden rounded-xl border bg-card shadow-sm">
			{/* progress header */}
			<div className="flex flex-col gap-3 border-b bg-muted/30 px-5 py-4 sm:px-8">
				<div className="flex items-center justify-between">
					<span className="text-xs font-semibold uppercase tracking-widest text-primary">
						New course
					</span>
					<span className="text-xs tabular-nums text-muted-foreground">
						Step {index + 1} of {STEPS.length}
					</span>
				</div>
				<div className="flex items-center gap-2">
					{STEPS.map((step, i) => {
						const filled = i <= index;
						const active = i === index;
						return (
							<div
								key={step.key}
								className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
							>
								<motion.div
									className="absolute inset-y-0 left-0 rounded-full bg-primary"
									initial={false}
									animate={{ width: filled ? "100%" : "0%" }}
									transition={{ duration: reduce ? 0 : 0.5, ease: "easeInOut" }}
									style={{ opacity: active ? 1 : filled ? 0.85 : 0 }}
								/>
							</div>
						);
					})}
				</div>
			</div>

			<div className="grid min-h-0 flex-1 lg:grid-cols-2">
				{/* illustration pane */}
				<div className="relative hidden items-center justify-center overflow-hidden bg-gradient-to-br from-primary/5 via-transparent to-primary/10 p-8 lg:flex">
					<AnimatePresence mode="wait" custom={dir}>
						<motion.div
							key={current.key}
							custom={dir}
							variants={slide}
							initial="enter"
							animate="center"
							exit="exit"
							transition={transition}
							className="flex w-full items-center justify-center"
						>
							<Art />
						</motion.div>
					</AnimatePresence>
				</div>

				{/* form pane */}
				<form
					className="flex min-h-0 flex-col justify-between p-6 sm:p-8"
					onSubmit={onSubmit}
				>
					<AnimatePresence mode="wait" custom={dir}>
						<motion.div
							key={current.key}
							custom={dir}
							variants={slide}
							initial="enter"
							animate="center"
							exit="exit"
							transition={transition}
							className="flex flex-1 flex-col"
						>
							{/* art on small screens */}
							<div className="mb-4 flex justify-center lg:hidden">
								<Art className="max-w-[180px]" />
							</div>

							<span className="text-xs font-semibold uppercase tracking-widest text-primary">
								{current.eyebrow}
							</span>
							<h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
								{current.title}
							</h2>
							<p className="mt-2 text-sm leading-relaxed text-muted-foreground">
								{current.description}
							</p>

							<div className="mt-6">
								{current.key === "category" && (
									<form.AppField name="categoryId">
										{(field) => (
											<field.CategoryField
												label="Category"
												categories={categories}
											/>
										)}
									</form.AppField>
								)}
								{current.key === "title" && (
									<form.AppField name="title">
										{(field) => (
											<field.TextField
												label="Course title"
												placeholder="e.g. The Complete Guide to Modern React"
												autoFocus
											/>
										)}
									</form.AppField>
								)}
								{current.key === "description" && (
									<form.AppField name="description">
										{(field) => (
											<field.RichTextField label="Course description" />
										)}
									</form.AppField>
								)}
							</div>
						</motion.div>
					</AnimatePresence>

					{/* nav */}
					<div className="mt-8 flex items-center justify-between gap-3">
						<Button
							type="button"
							variant="ghost"
							onClick={
								isFirst ? () => navigate({ to: "/instructor/courses" }) : goPrev
							}
							disabled={createMutation.isPending}
						>
							{isFirst ? (
								"Cancel"
							) : (
								<>
									<ArrowLeftIcon className="size-4" />
									Back
								</>
							)}
						</Button>

						<form.Subscribe selector={(s) => s.values}>
							{(values) => {
								const canAdvance = current.canAdvance(values as FormValues);
								return (
									<Button
										type="button"
										onClick={goNext}
										disabled={!canAdvance || createMutation.isPending}
										className="min-w-32"
									>
										{createMutation.isPending ? (
											<>
												<Spinner />
												Creating…
											</>
										) : isLast ? (
											<>
												<CheckIcon className="size-4" />
												Create course
											</>
										) : (
											<>
												Continue
												<ArrowRightIcon className="size-4" />
											</>
										)}
									</Button>
								);
							}}
						</form.Subscribe>
					</div>
				</form>
			</div>
		</div>
	);
}
