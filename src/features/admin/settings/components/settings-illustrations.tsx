import { cn } from "#/lib/utils";

/**
 * Animated SVG loading illustration for the app-settings page — a slowly
 * spinning gear with floating toggle/slider accents, replacing a plain
 * skeleton. Decorative (`aria-hidden`), motion runs through `motion-safe`.
 */
export function SettingsLoadingArt({ className }: { className?: string }) {
	return (
		<svg
			viewBox="0 0 160 140"
			fill="none"
			aria-hidden="true"
			className={cn("h-auto w-36", className)}
		>
			<title>Loading settings</title>
			<circle cx="80" cy="70" r="56" className="fill-primary/8" />
			<circle
				cx="80"
				cy="70"
				r="56"
				className="stroke-primary/20 motion-safe:animate-[onboard-spin_18s_linear_infinite] origin-center"
				strokeWidth="1.5"
				strokeDasharray="3 9"
			/>

			{/* gear */}
			<g
				className="motion-safe:animate-[onboard-spin_6s_linear_infinite] origin-center text-primary"
				style={{ transformOrigin: "80px 70px" }}
			>
				<path
					d="M80 40v8m0 44v8m30-30h-8M48 70h-8m43.4-21.4l-5.6 5.6m-15.6 15.6l-5.6 5.6m42.4 0l-5.6-5.6M64.6 64.6l-5.6-5.6"
					className="stroke-current"
					strokeWidth="5"
					strokeLinecap="round"
				/>
				<circle
					cx="80"
					cy="70"
					r="16"
					className="fill-card stroke-current"
					strokeWidth="4"
				/>
				<circle cx="80" cy="70" r="6" className="fill-current" />
			</g>

			{/* floating toggle chip */}
			<g className="motion-safe:animate-[onboard-float_3.4s_ease-in-out_infinite]">
				<rect
					x="24"
					y="24"
					width="26"
					height="14"
					rx="7"
					className="fill-emerald-500"
				/>
				<circle cx="43" cy="31" r="5" className="fill-white" />
			</g>

			{/* floating slider chip */}
			<g className="motion-safe:animate-[onboard-float_4s_ease-in-out_infinite] [animation-delay:0.5s]">
				<line
					x1="112"
					y1="102"
					x2="140"
					y2="102"
					className="stroke-muted-foreground/25"
					strokeWidth="4"
					strokeLinecap="round"
				/>
				<circle cx="128" cy="102" r="5" className="fill-primary" />
			</g>

			{/* sparkles */}
			<g className="fill-primary">
				<path
					d="M34 100l1.6 3.8 3.8 1.6-3.8 1.6-1.6 3.8-1.6-3.8-3.8-1.6 3.8-1.6z"
					className="motion-safe:animate-[onboard-rise_2.6s_ease-in-out_infinite]"
				/>
				<path
					d="M132 40l1.4 3 3 1.4-3 1.4-1.4 3-1.4-3-3-1.4 3-1.4z"
					className="motion-safe:animate-[onboard-rise_3.1s_ease-in-out_infinite] [animation-delay:0.8s]"
				/>
			</g>
		</svg>
	);
}
