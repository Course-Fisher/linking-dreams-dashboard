"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { createPortal } from "react-dom";
import { Button } from "#/components/ui/button";
import { cn } from "#/lib/utils";
import { useTutorialStore } from "../store";
import { getTour } from "../tours";
import type { TourPlacement } from "../types";

const SPOTLIGHT_PADDING = 8;
const CARD_GAP = 14;
const VIEWPORT_MARGIN = 12;

const clamp = (v: number, min: number, max: number) =>
	Math.min(Math.max(v, min), max);

/** Find a `data-tour` target, retrying briefly in case it hasn't mounted yet
 * (e.g. dashboard content still loading when the step is reached). */
function useTargetRect(target: string | undefined, stepIndex: number) {
	const [rect, setRect] = useState<DOMRect | null>(null);

	// biome-ignore lint/correctness/useExhaustiveDependencies: stepIndex is an intentional re-run trigger — each step must re-locate + re-scroll to its target, even when two consecutive steps share the same target string.
	useEffect(() => {
		if (!target) {
			setRect(null);
			return;
		}

		let raf = 0;
		let tries = 0;
		let el: HTMLElement | null = null;

		const measure = () => {
			if (el) setRect(el.getBoundingClientRect());
		};

		const locate = () => {
			el = document.querySelector<HTMLElement>(`[data-tour="${target}"]`);
			if (el) {
				el.scrollIntoView({ block: "center", inline: "nearest" });
				raf = requestAnimationFrame(measure);
				return;
			}
			// Not in the DOM yet — retry for ~1.4s, then give up (centered fallback).
			if (tries++ < 12) {
				raf = window.setTimeout(locate, 120) as unknown as number;
			} else {
				setRect(null);
			}
		};

		locate();
		window.addEventListener("scroll", measure, true);
		window.addEventListener("resize", measure);
		return () => {
			cancelAnimationFrame(raf);
			clearTimeout(raf);
			window.removeEventListener("scroll", measure, true);
			window.removeEventListener("resize", measure);
		};
	}, [target, stepIndex]);

	return rect;
}

function cardPosition(
	rect: DOMRect,
	card: { width: number; height: number },
	placement: TourPlacement = "bottom",
) {
	let top: number;
	let left: number;
	switch (placement) {
		case "right":
			left = rect.right + CARD_GAP;
			top = rect.top + rect.height / 2 - card.height / 2;
			break;
		case "left":
			left = rect.left - CARD_GAP - card.width;
			top = rect.top + rect.height / 2 - card.height / 2;
			break;
		case "top":
			top = rect.top - CARD_GAP - card.height;
			left = rect.left + rect.width / 2 - card.width / 2;
			break;
		default:
			top = rect.bottom + CARD_GAP;
			left = rect.left + rect.width / 2 - card.width / 2;
	}
	return {
		top: clamp(
			top,
			VIEWPORT_MARGIN,
			window.innerHeight - card.height - VIEWPORT_MARGIN,
		),
		left: clamp(
			left,
			VIEWPORT_MARGIN,
			window.innerWidth - card.width - VIEWPORT_MARGIN,
		),
	};
}

/**
 * Guided-tour renderer. Watches the tutorial store for an active tour and, per
 * step, spotlights the matching `data-tour` element with a dimmed cut-out and
 * an anchored explainer card (Back / Next / Skip, progress dots, keyboard nav).
 * Targetless steps — or targets that never appear — render as a centered modal.
 * Portaled to `document.body`; renders nothing on the server or when idle.
 */
export function TourOverlay() {
	const reduce = useReducedMotion();
	const activeTour = useTutorialStore((s) => s.activeTour);
	const stepIndex = useTutorialStore((s) => s.stepIndex);
	const next = useTutorialStore((s) => s.next);
	const prev = useTutorialStore((s) => s.prev);
	const goTo = useTutorialStore((s) => s.goTo);
	const skip = useTutorialStore((s) => s.skip);
	const finish = useTutorialStore((s) => s.finish);

	const [mounted, setMounted] = useState(false);
	useEffect(() => setMounted(true), []);

	const tour = getTour(activeTour);
	const steps = tour?.steps;
	const step = steps?.[stepIndex];
	const isLast = !!steps && stepIndex >= steps.length - 1;

	const rect = useTargetRect(step?.target, stepIndex);

	const cardRef = useRef<HTMLDivElement>(null);
	const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

	// Recompute the card anchor once it (and the target) have measurable sizes.
	useLayoutEffect(() => {
		if (!rect || !cardRef.current) {
			setPos(null);
			return;
		}
		const c = cardRef.current.getBoundingClientRect();
		setPos(cardPosition(rect, c, step?.placement));
	}, [rect, step?.placement]);

	const handleNext = useCallback(() => {
		if (isLast) finish();
		else next();
	}, [isLast, finish, next]);

	// Guard against an out-of-range index (e.g. after replay/goTo).
	useEffect(() => {
		if (activeTour && steps && stepIndex >= steps.length) finish();
	}, [activeTour, steps, stepIndex, finish]);

	// Keyboard navigation while a tour is open.
	useEffect(() => {
		if (!activeTour) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") skip();
			else if (e.key === "ArrowRight") handleNext();
			else if (e.key === "ArrowLeft") prev();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [activeTour, skip, handleNext, prev]);

	if (!mounted || !activeTour || !step || !steps) return null;

	const spotlight = rect
		? {
				top: rect.top - SPOTLIGHT_PADDING,
				left: rect.left - SPOTLIGHT_PADDING,
				width: rect.width + SPOTLIGHT_PADDING * 2,
				height: rect.height + SPOTLIGHT_PADDING * 2,
			}
		: null;

	const card = (
		<motion.div
			ref={cardRef}
			role="dialog"
			aria-modal="true"
			aria-label={`${tour.id} tour: ${step.title}`}
			initial={reduce ? false : { opacity: 0, scale: 0.96 }}
			animate={{ opacity: 1, scale: 1 }}
			transition={{ duration: reduce ? 0 : 0.2 }}
			className={cn(
				"z-[103] w-[min(92vw,22rem)] rounded-xl border bg-card p-5 shadow-xl",
				spotlight ? "fixed" : "relative",
			)}
			style={
				spotlight
					? {
							top: pos?.top ?? -9999,
							left: pos?.left ?? -9999,
							visibility: pos ? "visible" : "hidden",
						}
					: undefined
			}
		>
			{step.eyebrow && (
				<p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
					{step.eyebrow}
				</p>
			)}
			<h2 className="text-base font-semibold tracking-tight">{step.title}</h2>
			<div className="mt-1.5 text-sm text-muted-foreground">{step.content}</div>

			<div className="mt-4 flex items-center justify-between gap-3">
				<div className="flex items-center gap-1.5">
					{steps.map((s, i) => (
						<button
							key={s.title}
							type="button"
							aria-label={`Go to step ${i + 1}`}
							onClick={() => goTo(i)}
							className={cn(
								"h-1.5 rounded-full transition-all",
								i === stepIndex
									? "w-5 bg-primary"
									: "w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/50",
							)}
						/>
					))}
				</div>
				<span className="text-xs tabular-nums text-muted-foreground">
					{stepIndex + 1} / {steps.length}
				</span>
			</div>

			<div className="mt-4 flex items-center justify-between gap-2">
				<Button variant="ghost" size="sm" onClick={skip}>
					Skip
				</Button>
				<div className="flex items-center gap-2">
					{stepIndex > 0 && (
						<Button variant="outline" size="sm" onClick={prev}>
							Back
						</Button>
					)}
					<Button size="sm" onClick={handleNext}>
						{isLast ? "Finish" : "Next"}
					</Button>
				</div>
			</div>
		</motion.div>
	);

	return createPortal(
		<AnimatePresence>
			<div className="fixed inset-0 z-[100]">
				{spotlight ? (
					<>
						{/* Cut-out spotlight: the huge box-shadow dims everything else. */}
						<motion.div
							aria-hidden="true"
							className="pointer-events-none fixed z-[102] rounded-lg ring-2 ring-primary/70"
							style={{ boxShadow: "0 0 0 9999px rgba(0,0,0,0.55)" }}
							initial={false}
							animate={spotlight}
							transition={
								reduce
									? { duration: 0 }
									: { type: "spring", stiffness: 260, damping: 30 }
							}
						/>
						{/* Transparent catcher blocks interaction with the app beneath. */}
						<div className="absolute inset-0 z-[101]" />
					</>
				) : (
					<div className="absolute inset-0 z-[101] grid place-items-center bg-black/55 p-4">
						{card}
					</div>
				)}
				{spotlight && card}
			</div>
		</AnimatePresence>,
		document.body,
	);
}
