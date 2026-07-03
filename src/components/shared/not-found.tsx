import { Link } from "@tanstack/react-router";
import { NotFoundArt } from "#/components/shared/empty-state-art";
import { EmptyState } from "#/components/shared/empty-state";
import { Button } from "#/components/ui/button";

interface NotFoundViewProps {
	title?: string;
	description?: string;
	homeHref?: "/" | "/admin" | "/instructor";
	homeLabel?: string;
}

export function NotFoundView({
	title = "Page not found",
	description = "The page you're looking for doesn't exist or may have been moved.",
	homeHref = "/",
	homeLabel = "Go home",
}: NotFoundViewProps) {
	return (
		<div className="flex min-h-[60vh] flex-1 items-center justify-center p-4">
			<EmptyState
				art={<NotFoundArt />}
				title={title}
				description={description}
				action={
					<div className="flex gap-2">
						<Button variant="outline" onClick={() => window.history.back()}>
							Go back
						</Button>
						<Button asChild>
							<Link to={homeHref}>{homeLabel}</Link>
						</Button>
					</div>
				}
			/>
		</div>
	);
}
