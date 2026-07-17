import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ReactNode, useState } from "react";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import { cn } from "#/lib/utils";

/**
 * One screen of a {@link FormStepper}. `render` returns the fields for the step;
 * `canAdvance` gates the Continue/Submit button given the live form values.
 */
export interface StepDef<TValues> {
	key: string;
	eyebrow: string;
	title: string;
	description: string;
	art: (props: { className?: string }) => ReactNode;
	/** Whether the user may advance from this step given the current values. */
	canAdvance: (values: TValues) => boolean;
	/** Fields for this step. */
	render: () => ReactNode;
	/**
	 * Keep Enter for newlines instead of advancing (rich-text/textarea steps).
	 * Defaults to `false` — Enter submits the native form and advances.
	 */
	multiline?: boolean;
	/**
	 * Drop the side illustration and let the form pane take the full row —
	 * for rich-text/description steps that need the room. The dialog's own
	 * size never changes between steps (that's fixed in `FormStepper`), only
	 * this step's internal layout.
	 */
	fullWidth?: boolean;
}

interface FormStepperProps<TValues> {
	steps: StepDef<TValues>[];
	/** Live form values, so per-step `canAdvance` can react to input. */
	values: TValues;
	/** Small caps label in the progress header ("Create" / "Edit"). */
	eyebrow: string;
	/** Label of the final submit button ("Create" / "Save"). */
	submitLabel: string;
	submitIcon?: ReactNode;
	/** Copy shown on the submit button while the mutation is running. */
	pendingLabel?: string;
	isPending: boolean;
	/** Submit the form (usually `form.handleSubmit`). */
	onComplete: () => void;
	/** Close/cancel from the first step's back button. */
	onCancel: () => void;
	/** Label of the first step's back button. Defaults to "Cancel". */
	cancelLabel?: string;
	/**
	 * Container chrome. Defaults to the fixed-height dialog shell the section /
	 * lesson forms need; a full-page host overrides the sizing here.
	 */
	className?: string;
	/** Step to open on — for resuming a part-finished flow. */
	initialIndex?: number;
	/**
	 * Fired with the index of the step just completed, as the user advances off
	 * it. For autosaving progress; advancing does not wait on it.
	 */
	onStepComplete?: (completedIndex: number) => void;
}

const slide = {
	enter: (d: number) => ({ opacity: 0, x: d * 36 }),
	center: { opacity: 1, x: 0 },
	exit: (d: number) => ({ opacity: 0, x: d * -36 }),
};
const transition = { type: "spring" as const, stiffness: 260, damping: 28 };

/**
 * Generic multi-step wizard chrome shared by the section and lesson forms —
 * a two-pane, illustrated, progress-tracked stepper modelled on the course
 * creation wizard. It owns the step index, slide animation and navigation; the
 * concrete form supplies the steps (fields + per-step art + gating).
 */
export function FormStepper<TValues>({
	steps,
	values,
	eyebrow,
	submitLabel,
	submitIcon,
	pendingLabel = "Saving…",
	isPending,
	onComplete,
	onCancel,
	cancelLabel = "Cancel",
	className,
	initialIndex = 0,
	onStepComplete,
}: FormStepperProps<TValues>) {
	const reduce = useReducedMotion();
	// Clamped: a persisted step from a longer/older flow must not index past the
	// end of `steps` and blow up on `steps[index]`.
	const startIndex = Math.min(Math.max(initialIndex, 0), steps.length - 1);
	const [{ index, direction }, setStep] = useState({
		index: startIndex,
		direction: 1,
	});
	// Lags `index` until the exiting step's animation finishes, so the grid
	// doesn't switch column layout while the previous step's content is
	// still sliding out (which briefly showed the wrong step's fields in the
	// new layout).
	const [layoutIndex, setLayoutIndex] = useState(startIndex);

	const isFirst = index === 0;
	const isLast = index === steps.length - 1;
	const current = steps[index];
	const canAdvance = current.canAdvance(values);

	const goNext = () => {
		if (!current.canAdvance(values)) return;
		if (isLast) {
			onComplete();
			return;
		}
		onStepComplete?.(index);
		setStep((s) => ({ index: s.index + 1, direction: 1 }));
	};

	const goPrev = () => {
		setStep((s) => ({ index: Math.max(0, s.index - 1), direction: -1 }));
	};

	// Enter advances on single-line steps (native submit); multiline steps keep
	// Enter for newlines.
	const onSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (current.multiline) return;
		goNext();
	};

	const dir = reduce ? 0 : direction;
	const Art = current.art;
	const isFullWidth = !!steps[layoutIndex].fullWidth;

	return (
		<div
			className={cn(
				"-m-4 flex h-[560px] flex-col overflow-hidden rounded-xl",
				className,
			)}
		>
			{/* progress header */}
			<div className="flex flex-col gap-3 border-b bg-muted/30 px-5 py-4 sm:px-8">
				<div className="flex items-center justify-between">
					<span className="text-xs font-semibold uppercase tracking-widest text-primary">
						{eyebrow}
					</span>
					<span className="text-xs tabular-nums text-muted-foreground">
						Step {index + 1} of {steps.length}
					</span>
				</div>
				<div className="flex items-center gap-2">
					{steps.map((step, i) => {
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

			<div
				className={cn("grid min-h-0 flex-1", !isFullWidth && "lg:grid-cols-2")}
			>
				{/* illustration pane */}
				{!isFullWidth && (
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
				)}

				{/* form pane */}
				<form
					className="flex min-h-0 flex-col justify-between p-6 sm:p-8"
					onSubmit={onSubmit}
				>
					<AnimatePresence
						mode="wait"
						custom={dir}
						onExitComplete={() => setLayoutIndex(index)}
					>
						<motion.div
							key={current.key}
							custom={dir}
							variants={slide}
							initial="enter"
							animate="center"
							exit="exit"
							transition={transition}
							className="flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto"
						>
							{/* art on small screens */}
							<div className="mb-4 flex justify-center lg:hidden">
								<Art className="max-w-[160px]" />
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

							<div className="mt-6 flex flex-col gap-4">{current.render()}</div>
						</motion.div>
					</AnimatePresence>

					{/* nav */}
					<div className="mt-8 flex items-center justify-between gap-3">
						<Button
							type="button"
							variant="ghost"
							onClick={isFirst ? onCancel : goPrev}
							disabled={isPending}
						>
							{isFirst ? cancelLabel : "Back"}
						</Button>

						<Button
							type="button"
							onClick={goNext}
							disabled={!canAdvance || isPending}
							className="min-w-32"
						>
							{isPending ? (
								<>
									<Spinner />
									{pendingLabel}
								</>
							) : isLast ? (
								<>
									{submitIcon}
									{submitLabel}
								</>
							) : (
								"Continue"
							)}
						</Button>
					</div>
				</form>
			</div>
		</div>
	);
}
