import { motion, useReducedMotion } from "motion/react";
import { Breathe, DrawPath } from "#/components/shared/motion-svg";
import { cn } from "#/lib/utils";

const BRAND = "#d22c83";
const CORAL = "#eb494d";

export function AuthBrandGraphic({ className }: { className?: string }) {
	const reduce = useReducedMotion();

	return (
		<div className={cn("pointer-events-none select-none", className)}>
			<motion.svg
				viewBox="0 0 420 320"
				fill="none"
				aria-hidden="true"
				className="absolute inset-0 h-full w-full"
			>
				<defs>
					<linearGradient id="auth-wake" x1="0" y1="1" x2="1" y2="0">
						<stop offset="0%" stopColor={BRAND} stopOpacity="0" />
						<stop offset="45%" stopColor={BRAND} stopOpacity="0.7" />
						<stop offset="100%" stopColor={CORAL} stopOpacity="0.9" />
					</linearGradient>
				</defs>

				<DrawPath
					d="M12,268 C90,272 132,244 168,214 C214,176 244,132 300,104 C336,86 366,78 404,74"
					stroke="url(#auth-wake)"
					strokeWidth="2.5"
					strokeLinecap="round"
					transition={{ pathLength: { duration: 1.4, ease: "easeInOut" } }}
				/>

				<Breathe duration={3.4} min={0.35}>
					<circle cx="46" cy="258" r="3" fill={BRAND} />
				</Breathe>
				<Breathe duration={2.8} delay={0.4} min={0.3}>
					<circle cx="72" cy="248" r="2" fill={BRAND} fillOpacity="0.8" />
				</Breathe>
				<Breathe duration={3.1} delay={0.8} min={0.3}>
					<circle cx="100" cy="234" r="2.5" fill={CORAL} fillOpacity="0.7" />
				</Breathe>
			</motion.svg>

			<motion.div
				initial={reduce ? undefined : { opacity: 0, y: 16 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.9, ease: "easeOut", delay: 0.15 }}
				className="absolute right-[-6%] bottom-[8%] w-[72%]"
			>
				<motion.img
					src="/favicon.svg"
					alt=""
					animate={reduce ? undefined : { y: [0, -6, 0] }}
					transition={
						reduce
							? undefined
							: { duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }
					}
					className="w-full drop-shadow-[0_18px_40px_rgba(210,44,131,0.35)]"
				/>
			</motion.div>
		</div>
	);
}
