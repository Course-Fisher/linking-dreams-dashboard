import { FocusIcon } from "lucide-react";
import { useOwnScope } from "../use-permission";

export function ScopeBanner() {
	const { scope, isScoped, isReady } = useOwnScope();
	if (!isReady || !isScoped || !scope) return null;

	const parts: string[] = [];
	if (scope.categoryIds.length > 0) {
		parts.push(
			`${scope.categoryIds.length} categor${
				scope.categoryIds.length === 1 ? "y" : "ies"
			}`,
		);
	}
	if (scope.instructorIds.length > 0) {
		parts.push(
			`${scope.instructorIds.length} instructor${
				scope.instructorIds.length === 1 ? "" : "s"
			}`,
		);
	}
	if (scope.courseIds.length > 0) {
		parts.push(
			`${scope.courseIds.length} course${
				scope.courseIds.length === 1 ? "" : "s"
			}`,
		);
	}

	return (
		<div className="flex items-start gap-2.5 rounded-lg border border-dashed bg-muted/40 px-3 py-2.5 text-sm">
			<FocusIcon
				className="mt-0.5 size-4 shrink-0 text-muted-foreground"
				aria-hidden
			/>
			<p className="text-muted-foreground">
				Showing your assigned scope
				{parts.length > 0 && (
					<>
						{", "}
						<span className="font-medium text-foreground">
							{parts.join(" · ")}
						</span>
					</>
				)}
				. Courses, enrolments, transactions, learners and revenue are all
				limited to it.
			</p>
		</div>
	);
}
