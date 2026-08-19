import { CircleAlertIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ReactNode, useState } from "react";
import { Alert, AlertDescription } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import { cn } from "#/lib/utils";

export interface StepDef<TValues> {
  key: string;
  eyebrow: string;
  title: string;
  description: string;
  art: (props: { className?: string }) => ReactNode;
  canAdvance: (values: TValues) => boolean;
  blockedReason?: (values: TValues) => string | null;
  render: (helpers: { goToStep: (key: string) => void }) => ReactNode;
  multiline?: boolean;
  fullWidth?: boolean;
}

interface FormStepperProps<TValues> {
  steps: StepDef<TValues>[];
  values: TValues;
  eyebrow: string;
  submitLabel: string;
  submitIcon?: ReactNode;
  pendingLabel?: string;
  isPending: boolean;
  onComplete: () => void;
  onCancel: () => void;
  cancelLabel?: string;
  className?: string;
  initialIndex?: number;
  onStepComplete?: (completedIndex: number) => void;
}

const slide = {
  enter: (d: number) => ({ opacity: 0, x: d * 36 }),
  center: { opacity: 1, x: 0 },
  exit: (d: number) => ({ opacity: 0, x: d * -36 }),
};
const transition = { type: "spring" as const, stiffness: 260, damping: 28 };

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
  const startIndex = Math.min(Math.max(initialIndex, 0), steps.length - 1);
  const [{ index: rawIndex, direction }, setStep] = useState({
    index: startIndex,
    direction: 1,
  });
  const index = Math.min(rawIndex, steps.length - 1);
  const [layoutIndex, setLayoutIndex] = useState(startIndex);

  const isFirst = index === 0;
  const isLast = index === steps.length - 1;
  const current = steps[index];
  const canAdvance = current.canAdvance(values);
  const blockedReason = canAdvance
    ? null
    : (current.blockedReason?.(values) ?? null);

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

  let reachable = 0;
  for (let i = 0; i < steps.length - 1; i++) {
    if (!steps[i].canAdvance(values)) break;
    reachable = i + 1;
  }
  const goTo = (i: number) => {
    if (i === index || (i > index && i > reachable)) return;
    setStep({ index: i, direction: i > index ? 1 : -1 });
  };

  const goToStep = (key: string) => {
    const i = steps.findIndex((step) => step.key === key);
    if (i !== -1) goTo(i);
  };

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
        "-m-4 flex h-140 flex-col overflow-hidden rounded-xl",
        className,
      )}
    >
      <div className="sticky top-0 z-10 flex flex-col">
        <div className="flex flex-col gap-3 border-b bg-muted/30 px-5 py-4 sm:px-8">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">{eyebrow}</span>
            <span className="text-xs tabular-nums text-muted-foreground">
              Step {index + 1} of {steps.length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {steps.map((step, i) => {
              const filled = i <= index;
              const active = i === index;
              const canJump = i <= index || i <= reachable;
              return (
                <button
                  key={step.key}
                  type="button"
                  disabled={!canJump}
                  onClick={() => goTo(i)}
                  aria-label={`Go to step ${i + 1}: ${step.title}`}
                  aria-current={active ? "step" : undefined}
                  className="relative flex-1 touch-manipulation rounded-full py-2.5 enabled:cursor-pointer disabled:cursor-not-allowed"
                >
                  <span className="relative block h-1.5 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      className="absolute inset-y-0 left-0 rounded-full bg-primary"
                      initial={false}
                      animate={{ width: filled ? "100%" : "0%" }}
                      transition={{
                        duration: reduce ? 0 : 0.5,
                        ease: "easeInOut",
                      }}
                      style={{ opacity: active ? 1 : filled ? 0.85 : 0 }}
                    />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {blockedReason && (
          <div className="border-b bg-warning-soft px-5 py-3 sm:px-8">
            <Alert variant="warning" className="border-none bg-transparent p-0">
              <CircleAlertIcon />
              <AlertDescription>{blockedReason}</AlertDescription>
            </Alert>
          </div>
        )}
      </div>

      <div
        className={cn("grid min-h-0 flex-1", !isFullWidth && "lg:grid-cols-2")}
      >
        {!isFullWidth && (
          <div className="relative hidden items-center justify-center overflow-hidden border-l bg-muted/30 p-8 lg:flex">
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

        <form
          className="flex min-h-0 flex-col justify-between"
          onSubmit={onSubmit}
        >
          <div className="flex-1 overflow-x-hidden overflow-y-auto p-4 pb-0 sm:p-8 sm:pb-0">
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
                className="flex flex-col"
              >
                {current.eyebrow && (
                  <span className="text-xs text-muted-foreground">
                    {current.eyebrow}
                  </span>
                )}
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
                  {current.title}
                </h2>
                {current.description && (
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {current.description}
                  </p>
                )}

                <div className="mt-6 flex flex-col gap-4">
                  {current.render({ goToStep })}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="sticky bottom-0 z-10 flex items-center justify-between gap-3 border-t bg-background px-4 py-3 sm:px-8">
            <Button
              type="button"
              variant="ghost"
              onClick={isFirst ? onCancel : goPrev}
              disabled={isPending}
              className="h-10 px-4 sm:h-9"
            >
              {isFirst ? cancelLabel : "Back"}
            </Button>

            <Button
              type="button"
              onClick={goNext}
              disabled={!canAdvance || isPending}
              className="h-10 min-w-32 px-4 sm:h-9"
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
