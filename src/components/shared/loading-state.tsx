import type { ReactNode } from "react";

interface LoadingStateProps {
	art?: ReactNode;
	text?: string;
}

export function SwimmingFish({ className }: { className?: string }) {
	return (
		<div className={className} style={{ lineHeight: 0 }}>
			<svg width="0" height="0" aria-hidden="true" className="absolute">
				<title>swim filter</title>
				<filter id="cf-swim">
					<feTurbulence
						type="fractalNoise"
						baseFrequency="0.012 0.03"
						numOctaves="2"
						seed="7"
						result="noise"
					>
						<animate
							attributeName="baseFrequency"
							dur="4s"
							values="0.012 0.03; 0.02 0.045; 0.012 0.03"
							repeatCount="indefinite"
						/>
					</feTurbulence>
					<feDisplacementMap
						in="SourceGraphic"
						in2="noise"
						scale="6"
						xChannelSelector="R"
						yChannelSelector="G"
					/>
				</filter>
			</svg>
			<img
				src="/favicon.svg"
				alt="Loading"
				className="size-14 origin-right object-contain motion-safe:animate-[fish-swim_3s_ease-in-out_infinite] motion-safe:[filter:url(#cf-swim)]"
			/>
		</div>
	);
}

export function LoadingState({ art }: LoadingStateProps) {
	return (
		<div className="flex min-h-50 w-full flex-1 flex-col items-center justify-center">
			{art ?? <SwimmingFish />}
		</div>
	);
}
