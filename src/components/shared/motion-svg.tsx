import {
	motion,
	type MotionStyle,
	type Transition,
	useMotionValue,
	useReducedMotion,
	useSpring,
	type Variants,
} from "motion/react";
import { type ReactNode, useEffect } from "react";

/**
 * Motion-powered SVG illustration primitives.
 *
 * The app's baseline illustration language is hand-drawn line-art animated with
 * CSS keyframes (see `empty-state-art.tsx`). This module layers on the things
 * CSS can't do cleanly: orchestrated *draw-on* entrances (`pathLength`),
 * spring-based *pointer parallax* for depth, and stagger-sequenced reveals —
 * all built on `motion` (framer-motion).
 *
 * House rules, matching the rest of the illustration system:
 *  - Everything is decorative; callers keep the SVG `aria-hidden`.
 *  - Motion is gentle and fully disabled under `prefers-reduced-motion`
 *    (via `useReducedMotion`), rendering the finished frame instead.
 *  - Colors come from the wrapper's `text-*` / stroke tokens, so pieces adapt
 *    to light/dark like the rest of the app.
 */

// ---------------------------------------------------------------------------
// Orchestration variants
// ---------------------------------------------------------------------------

/**
 * Parent container variants: reveals children in sequence. Drop onto the root
 * `<motion.svg variants={stagger()} initial="hidden" animate="shown">` and give
 * each child one of the child variants below.
 */
export function stagger(step = 0.12, delay = 0.1) {
	return {
		hidden: {},
		shown: {
			transition: { staggerChildren: step, delayChildren: delay },
		},
	};
}

const spring: Transition = { type: "spring", stiffness: 120, damping: 16 };

/** Child variant: draw a stroked path from 0 → full length, fading in. */
export const drawIn: Variants = {
	hidden: { pathLength: 0, opacity: 0 },
	shown: {
		pathLength: 1,
		opacity: 1,
		transition: {
			pathLength: { duration: 1.1, ease: "easeInOut" },
			opacity: { duration: 0.3 },
		},
	},
};

/** Child variant: pop a filled shape in with a soft spring. */
export const popIn: Variants = {
	hidden: { scale: 0, opacity: 0 },
	shown: { scale: 1, opacity: 1, transition: spring },
};

/** Child variant: fade + drift up into place. */
export const riseIn: Variants = {
	hidden: { opacity: 0, y: 14 },
	shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

// ---------------------------------------------------------------------------
// Components
// ---------------------------------------------------------------------------

type PathProps = React.ComponentProps<typeof motion.path>;

/**
 * A stroked path that draws itself on mount. When `variants` isn't threaded
 * through a parent stagger, it self-animates; either way it honours reduced
 * motion by snapping to the finished path.
 */
export function DrawPath({ ...props }: PathProps) {
	const reduce = useReducedMotion();
	if (reduce) return <motion.path {...props} />;
	return (
		<motion.path
			variants={drawIn}
			initial="hidden"
			animate="shown"
			{...props}
		/>
	);
}

type FloatyProps = React.ComponentProps<typeof motion.g> & {
	/** Vertical travel in user units. */
	amount?: number;
	/** Seconds for one up-down cycle. */
	duration?: number;
	/** Phase offset so sibling elements don't bob in lockstep. */
	delay?: number;
	children: ReactNode;
};

/** A group that gently bobs up and down forever (paused under reduced motion). */
export function Floaty({
	amount = 6,
	duration = 6,
	delay = 0,
	children,
	...props
}: FloatyProps) {
	const reduce = useReducedMotion();
	return (
		<motion.g
			animate={reduce ? undefined : { y: [0, -amount, 0] }}
			transition={
				reduce
					? undefined
					: { duration, delay, repeat: Infinity, ease: "easeInOut" }
			}
			{...props}
		>
			{children}
		</motion.g>
	);
}

type PulseProps = React.ComponentProps<typeof motion.g> & {
	duration?: number;
	delay?: number;
	/** Opacity floor of the breathing cycle. */
	min?: number;
	children: ReactNode;
};

/** A group that breathes — scaling + fading in a slow loop. */
export function Breathe({
	duration = 3,
	delay = 0,
	min = 0.5,
	children,
	...props
}: PulseProps) {
	const reduce = useReducedMotion();
	return (
		<motion.g
			animate={reduce ? undefined : { scale: [1, 1.12, 1], opacity: [min, 1, min] }}
			transition={
				reduce
					? undefined
					: { duration, delay, repeat: Infinity, ease: "easeInOut" }
			}
			style={{ transformBox: "fill-box", transformOrigin: "center" }}
			{...props}
		>
			{children}
		</motion.g>
	);
}

// ---------------------------------------------------------------------------
// Pointer parallax
// ---------------------------------------------------------------------------

/**
 * Springed pointer parallax tracked against the viewport centre. Returns a
 * `{ x, y }` `MotionStyle` in roughly `[-strength, strength]`; spread it onto a
 * `<motion.g style>` — layer several groups at different strengths to fake
 * depth. No-ops (holds at zero) under reduced motion or on the server.
 */
export function usePointerParallax(strength = 12): MotionStyle {
	const reduce = useReducedMotion();
	const rawX = useMotionValue(0);
	const rawY = useMotionValue(0);
	const x = useSpring(rawX, { stiffness: 60, damping: 18, mass: 0.6 });
	const y = useSpring(rawY, { stiffness: 60, damping: 18, mass: 0.6 });

	useEffect(() => {
		if (reduce || typeof window === "undefined") return;
		const onMove = (e: PointerEvent) => {
			const nx = (e.clientX / window.innerWidth - 0.5) * 2;
			const ny = (e.clientY / window.innerHeight - 0.5) * 2;
			rawX.set(nx * strength);
			rawY.set(ny * strength);
		};
		window.addEventListener("pointermove", onMove, { passive: true });
		return () => window.removeEventListener("pointermove", onMove);
	}, [reduce, strength, rawX, rawY]);

	return { x, y } as MotionStyle;
}
