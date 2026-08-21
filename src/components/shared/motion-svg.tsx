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



export function stagger(step = 0.12, delay = 0.1) {
	return {
		hidden: {},
		shown: {
			transition: { staggerChildren: step, delayChildren: delay },
		},
	};
}

const spring: Transition = { type: "spring", stiffness: 120, damping: 16 };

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

export const popIn: Variants = {
	hidden: { scale: 0, opacity: 0 },
	shown: { scale: 1, opacity: 1, transition: spring },
};

export const riseIn: Variants = {
	hidden: { opacity: 0, y: 14 },
	shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};


type PathProps = React.ComponentProps<typeof motion.path>;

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
	amount?: number;
	duration?: number;
	delay?: number;
	children: ReactNode;
};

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
	min?: number;
	children: ReactNode;
};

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
