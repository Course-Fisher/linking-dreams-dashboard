import { Link } from "@tanstack/react-router";
import { AuthBrandGraphic } from "#/components/auth/auth-brand-graphic";
import { cn } from "#/lib/utils";

const STATS = [
	{ value: "180+", label: "Instructors" },
	{ value: "12k+", label: "Students enrolled" },
	{ value: "2.4Cr+", label: "Paid to educators" },
];

// Editorial display font for headlines only — kept off the global
// font stack via an arbitrary Tailwind property instead of a
// dedicated CSS class, since the rest of the app uses Public Sans.
const DISPLAY_FONT = "[font-family:'Fraunces',ui-serif,Georgia,serif]";

const GRAIN_BG =
	"bg-[url('data:image/svg+xml,%3Csvg_xmlns=%27http://www.w3.org/2000/svg%27_width=%27160%27_height=%27160%27%3E%3Cfilter_id=%27n%27%3E%3CfeTurbulence_type=%27fractalNoise%27_baseFrequency=%270.85%27_numOctaves=%272%27_stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect_width=%27100%25%27_height=%27100%25%27_filter=%27url(%23n)%27_opacity=%270.5%27/%3E%3C/svg%3E')]";

export function AuthBrandPanel() {
	return (
		<div className="relative hidden overflow-hidden border-[#4fb8b2] bg-[#0f2b30] text-[#f3faf5] lg:flex lg:w-[42%] lg:flex-col lg:justify-between lg:border-r-2 lg:p-12">
			{/* ambient editorial graphic */}
			<AuthBrandGraphic className="absolute inset-y-0 right-0 h-full w-[92%] opacity-90" />

			<div
				className={cn(
					GRAIN_BG,
					"pointer-events-none absolute inset-0 opacity-5 mix-blend-overlay",
				)}
			/>

			<Link to="/" className="relative z-10 inline-flex flex-col gap-1.5">
				<span className="text-sm font-semibold tracking-[0.04em]">
					Linking Dreams
				</span>
				<span className="h-px w-10 bg-[#4fb8b2]" />
			</Link>

			<div className="relative z-10 max-w-md">
				<span
					className={cn(
						DISPLAY_FONT,
						"block text-[5.5rem] leading-none text-[#4fb8b2] opacity-15",
					)}
					aria-hidden
				>
					&ldquo;
				</span>
				<span className="-mt-10 block text-xs font-semibold tracking-[0.24em] text-[#f3faf5]/55 uppercase">
					Instructor access
				</span>
				<h1
					className={cn(
						DISPLAY_FONT,
						"mt-4 text-[2.6rem] leading-[1.08] font-medium tracking-[-0.01em]",
					)}
				>
					Teach what you
					<br />
					love. Get paid
					<br />
					for it.
				</h1>
				<p
					className={cn(
						DISPLAY_FONT,
						"mt-6 text-base leading-relaxed text-[#f3faf5]/70 italic",
					)}
				>
					&ldquo;The platform paid for itself within my first cohort.&rdquo;
				</p>
				<p className="mt-2 text-xs tracking-wide text-[#f3faf5]/45">
					— Instructor, Web Development Bootcamp
				</p>
			</div>

			<div className="relative z-10 flex items-end gap-6">
				{STATS.map((stat, i) => (
					<div
						key={stat.label}
						className={i > 0 ? "border-l border-[#f3faf5]/20 pl-6" : undefined}
					>
						<div className={cn(DISPLAY_FONT, "text-2xl font-medium")}>
							{stat.value}
						</div>
						<div className="mt-1 text-[0.65rem] tracking-[0.1em] text-[#f3faf5]/50 uppercase">
							{stat.label}
						</div>
					</div>
				))}
			</div>
		</div>
	);
}

export function AuthFormPanel({ children }: { children: React.ReactNode }) {
	return (
		<div className="flex min-h-svh flex-1 flex-col bg-background">
			<div className="flex items-center gap-2 p-6 lg:hidden">
				<span className="text-sm font-semibold tracking-[0.04em]">
					Linking Dreams
				</span>
			</div>
			<div className="flex flex-1 items-center justify-center px-6 py-10">
				<div className="w-full max-w-sm">{children}</div>
			</div>
		</div>
	);
}

export function AuthSplitLayout({ children }: { children: React.ReactNode }) {
	return (
		<div className="flex min-h-svh">
			<AuthBrandPanel />
			<AuthFormPanel>{children}</AuthFormPanel>
		</div>
	);
}

export function AuthFormHeader({
	kicker,
	title,
	description,
}: {
	kicker: string;
	title: React.ReactNode;
	description: string;
}) {
	return (
		<div className="mb-8">
			<span className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
				{kicker}
			</span>
			<h2
				className={cn(
					DISPLAY_FONT,
					"mt-2 text-[1.85rem] leading-tight font-medium text-foreground",
				)}
			>
				{title}
			</h2>
			<p className="mt-2 text-sm text-muted-foreground">{description}</p>
		</div>
	);
}
