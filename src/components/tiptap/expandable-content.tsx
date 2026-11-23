"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { Button } from "#/components/ui/button";
import { cn } from "#/lib/utils";
import { RichTextContent, stripHtml } from "./content";

const LONG_TEXT_LENGTH = 240;
const LONG_BLOCK_COUNT = 4;

export function isLongRichText(html: string | null | undefined): boolean {
	if (!html) return false;
	const blocks = html.match(/<(p|li|h[1-6])[\s>]/gi)?.length ?? 0;
	return stripHtml(html).length > LONG_TEXT_LENGTH || blocks > LONG_BLOCK_COUNT;
}

interface ExpandableRichTextProps {
	html: string | null | undefined;
	className?: string;
}

export function ExpandableRichText({
	html,
	className,
}: ExpandableRichTextProps) {
	const id = useId();
	const ref = useRef<HTMLDivElement>(null);
	const [expanded, setExpanded] = useState(false);
	const [overflowing, setOverflowing] = useState(() => isLongRichText(html));

	useLayoutEffect(() => {
		const node = ref.current;
		if (!node || expanded) return;

		const measure = () =>
			setOverflowing(
				node.scrollHeight > node.clientHeight + 1 || isLongRichText(html),
			);
		measure();

		if (typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver(measure);
		observer.observe(node);
		return () => observer.disconnect();
	}, [html, expanded]);

	if (!html) return null;

	return (
		<div className="flex flex-col items-start gap-1">
			<div
				id={id}
				ref={ref}
				className={cn(
					"w-full overflow-hidden",
					expanded
						? "max-h-[40vh] overflow-y-auto"
						: "max-h-24 [mask-image:linear-gradient(to_bottom,black_65%,transparent)]",
					!overflowing && "[mask-image:none]",
				)}
			>
				<RichTextContent html={html} className={className} />
			</div>
			{overflowing && (
				<Button
					type="button"
					variant="link"
					size="sm"
					className="h-auto p-0"
					aria-expanded={expanded}
					aria-controls={id}
					onClick={() => setExpanded((value) => !value)}
				>
					{expanded ? "Show less" : "Show more"}
				</Button>
			)}
		</div>
	);
}
