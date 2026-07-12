import { cn } from "#/lib/utils";
import { ArtProps, baseClass } from "./empty-state-art";


export function ErrorArt({ className }: ArtProps) {
    return (
        <svg
            viewBox="0 0 200 150"
            fill="none"
            aria-hidden="true"
            className={cn(baseClass, className)}
        >
            <title>Something went wrong</title>
            {/* broken card */}
            <path
                d="M30 36a12 12 0 0112-12h52l-8 40 16 12-10 50H42a12 12 0 01-12-12z"
                className="fill-muted/40 stroke-muted-foreground/25"
                strokeWidth="2"
                strokeLinejoin="round" />
            <path
                d="M102 24h56a12 12 0 0112 12v78a12 12 0 01-12 12h-64l10-50-16-12z"
                className="fill-muted/40 stroke-muted-foreground/25"
                strokeWidth="2"
                strokeLinejoin="round" />
            <g
                className="stroke-muted-foreground/30"
                strokeWidth="3"
                strokeLinecap="round"
            >
                <line x1="48" y1="52" x2="72" y2="52" />
                <line x1="48" y1="72" x2="64" y2="72" />
                <line x1="118" y1="52" x2="152" y2="52" />
                <line x1="122" y1="72" x2="152" y2="72" />
            </g>
            {/* warning badge */}
            <g className="motion-safe:animate-[badge-bounce_1s_infinite] [animation-duration:2.6s]">
                <circle cx="100" cy="106" r="18" className="fill-primary" />
                <line
                    x1="100"
                    y1="97"
                    x2="100"
                    y2="109"
                    stroke="currentColor"
                    className="text-primary-foreground"
                    strokeWidth="3"
                    strokeLinecap="round" />
                <circle cx="100" cy="115" r="1.8" className="fill-primary-foreground" />
            </g>
        </svg>
    );
}
