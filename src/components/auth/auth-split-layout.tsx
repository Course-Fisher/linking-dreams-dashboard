import { Link } from "@tanstack/react-router";
import { BookOpenIcon, CheckIcon } from "lucide-react";

const FEATURES = [
	"Build courses with rich lessons, sections & resources",
	"Track enrollments and revenue as they happen",
	"Get paid directly for every student you teach",
];

export function AuthBrandStyles() {
	return (
		<style>{`
			@keyframes auth-orb-drift {
				0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
				50% { transform: translate3d(-3%, 4%, 0) scale(1.06); }
			}
			.auth-orb {
				animation: auth-orb-drift 14s ease-in-out infinite;
			}
			.auth-orb-delay {
				animation-delay: 3.5s;
			}
			.auth-display {
				font-family: "Fraunces", ui-serif, Georgia, serif;
			}
		`}</style>
	);
}

export function AuthBrandPanel() {
	return (
		<div className="relative hidden overflow-hidden lg:flex lg:w-[44%] lg:flex-col lg:justify-between lg:p-12 lg:text-(--foam)">
			<div
				className="absolute inset-0"
				style={{
					background:
						"linear-gradient(155deg, var(--sea-ink) 0%, var(--lagoon-deep) 58%, var(--palm) 100%)",
				}}
			/>
			<div
				className="auth-orb absolute -top-24 -left-20 h-80 w-80 rounded-full blur-3xl"
				style={{ background: "var(--hero-a)" }}
			/>
			<div
				className="auth-orb auth-orb-delay absolute -right-16 bottom-0 h-96 w-96 rounded-full blur-3xl"
				style={{ background: "var(--hero-b)" }}
			/>
			<div
				className="absolute inset-0 opacity-[0.08] mix-blend-overlay"
				style={{
					backgroundImage:
						"radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
					backgroundSize: "22px 22px",
				}}
			/>

			<Link
				to="/"
				className="relative z-10 flex items-center gap-2 text-(--foam)"
			>
				<div className="flex size-9 items-center justify-center rounded-lg bg-white/10 backdrop-blur-sm">
					<BookOpenIcon className="size-4.5" />
				</div>
				<span className="text-sm font-semibold tracking-wide">
					Linking Dreams
				</span>
			</Link>

			<div className="relative z-10 max-w-md">
				<span className="text-xs font-semibold tracking-[0.22em] text-(--foam)/70 uppercase">
					For Instructors
				</span>
				<h1 className="auth-display mt-4 text-4xl leading-[1.1] font-medium text-(--foam)">
					Teach what you love.
					<br />
					Reach who needs it.
				</h1>
				<p className="mt-5 text-sm leading-relaxed text-(--foam)/75">
					Nepal's leading platform for educators to build courses, grow a
					classroom, and earn from their craft.
				</p>
				<ul className="mt-8 space-y-3">
					{FEATURES.map((feature) => (
						<li
							key={feature}
							className="flex items-start gap-2.5 text-sm text-(--foam)/85"
						>
							<span className="mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full bg-white/15">
								<CheckIcon className="size-3" />
							</span>
							{feature}
						</li>
					))}
				</ul>
			</div>

			<p className="relative z-10 text-xs text-(--foam)/55">
				© {new Date().getFullYear()} Linking Dreams. All rights reserved.
			</p>
		</div>
	);
}

export function AuthFormPanel({ children }: { children: React.ReactNode }) {
	return (
		<div className="flex min-h-svh flex-1 flex-col bg-background">
			<div className="flex items-center gap-2 p-6 lg:hidden">
				<div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
					<BookOpenIcon className="size-4" />
				</div>
				<span className="text-sm font-semibold">Linking Dreams</span>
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
			<AuthBrandStyles />
			<AuthBrandPanel />
			<AuthFormPanel>{children}</AuthFormPanel>
		</div>
	);
}
