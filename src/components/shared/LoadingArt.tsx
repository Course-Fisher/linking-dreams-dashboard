import { cn } from "#/lib/utils";
import { ArtProps, baseClass } from "./empty-state-art";


export function LoadingArt({ className }: ArtProps) {
    return (
        <svg
            viewBox="0 0 200 150"
            fill="none"
            aria-hidden="true"
            className={cn(baseClass, className)}
        >
            <title>Loading</title>
            <rect
                x="30"
                y="24"
                width="140"
                height="102"
                rx="12"
                className="fill-muted/40 stroke-muted-foreground/25"
                strokeWidth="2" />
            <g
                className="stroke-muted-foreground/30"
                strokeWidth="3"
                strokeLinecap="round"
            >
                <line
                    x1="50"
                    y1="52"
                    x2="130"
                    y2="52"
                    className="motion-safe:animate-pulse [animation-duration:1.6s]" />
                <line
                    x1="50"
                    y1="72"
                    x2="150"
                    y2="72"
                    className="motion-safe:animate-pulse [animation-delay:0.2s] animation-duration-[1.6s]" />
                <line
                    x1="50"
                    y1="92"
                    x2="110"
                    y2="92"
                    className="motion-safe:animate-pulse [animation-delay:0.4s] [animation-duration:1.6s]" />
            </g>
            {/* spinning loader ring */}
            <g className="origin-[150px_112px] motion-safe:animate-spin [animation-duration:1.2s]">
                <circle
                    cx="150"
                    cy="112"
                    r="14"
                    className="stroke-muted-foreground/20"
                    strokeWidth="3" />
                <path
                    d="M150 98a14 14 0 0114 14"
                    className="stroke-primary"
                    strokeWidth="3"
                    strokeLinecap="round" />
            </g>
        </svg>
    );
}
