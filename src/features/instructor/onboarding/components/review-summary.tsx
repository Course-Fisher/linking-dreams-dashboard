import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import type { InstructorOnboardingFormSchema } from "../schema";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
	return (
		<div className="flex flex-col gap-1 border-b py-3 last:border-b-0">
			<span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
				{label}
			</span>
			<div className="text-sm text-foreground">{value}</div>
		</div>
	);
}

/**
 * Last look before the application leaves the applicant's hands — every value
 * a reviewer will see, so nothing is submitted sight-unseen.
 */
export function ReviewSummary({
	values,
	documentCount,
}: {
	values: InstructorOnboardingFormSchema;
	documentCount: number;
}) {
	return (
		<div className="flex flex-col">
			<div className="flex items-center gap-3 pb-4">
				<Avatar className="size-14">
					<AvatarImage src={values.profileImage} alt="" />
					<AvatarFallback>
						{values.headline.slice(0, 1).toUpperCase() || "?"}
					</AvatarFallback>
				</Avatar>
				<div className="min-w-0">
					<p className="truncate text-sm font-medium">{values.headline}</p>
					<p className="text-xs text-muted-foreground">
						{values.yearsOfExperience > 0
							? `${values.yearsOfExperience} ${values.yearsOfExperience === 1 ? "year" : "years"} of experience`
							: "New to teaching"}
					</p>
				</div>
			</div>

			<Row
				label="Bio"
				value={<p className="whitespace-pre-wrap">{values.bio}</p>}
			/>
			<Row
				label="Expertise"
				value={
					<div className="flex flex-wrap gap-1.5">
						{values.expertiseAreas.map((area) => (
							<Badge key={area} variant="secondary">
								{area}
							</Badge>
						))}
					</div>
				}
			/>
			<Row label="Phone" value={values.phoneNumber} />
			<Row label="Links" value={values.socialLinks || "—"} />
			<Row
				label="Documents"
				value={
					documentCount > 0
						? `${documentCount} uploaded`
						: "None — you can still be approved without them"
				}
			/>
		</div>
	);
}
