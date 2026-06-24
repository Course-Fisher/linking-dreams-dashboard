import { CheckIcon, XIcon } from "lucide-react";
import { cn } from "#/lib/utils";

export const PASSWORD_REQUIREMENTS = [
	{ label: "At least 8 characters", test: (v: string) => v.length >= 8 },
	{ label: "One uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
	{ label: "One lowercase letter", test: (v: string) => /[a-z]/.test(v) },
	{ label: "One number", test: (v: string) => /[0-9]/.test(v) },
];

export function isPasswordValid(value: string) {
	return PASSWORD_REQUIREMENTS.every((requirement) => requirement.test(value));
}

export function PasswordRequirements({ password }: { password: string }) {
	return (
		<ul className="mt-2 grid grid-cols-2 gap-1">
			{PASSWORD_REQUIREMENTS.map((requirement) => {
				const met = requirement.test(password);
				return (
					<li
						key={requirement.label}
						className={cn(
							"flex items-center gap-1.5 text-xs transition-colors",
							met ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground",
						)}
					>
						{met ? (
							<CheckIcon className="size-3 shrink-0" />
						) : (
							<XIcon className="size-3 shrink-0" />
						)}
						{requirement.label}
					</li>
				);
			})}
		</ul>
	);
}
