import { useQuery } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import type { ICategory } from "#/features/shared/categories/types";
import { labelFor, labelsFor } from "../onboarding-fields";
import { getOnboardingOptionsOptions } from "../queries";
import type { InstructorOnboardingFormSchema } from "../schema";
import type { DocumentType, IDocument } from "../types";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
	return (
		<div className="flex flex-col gap-1 border-b py-3 last:border-b-0">
			<span className="text-xs text-muted-foreground">{label}</span>
			<div className="text-sm text-foreground">{value}</div>
		</div>
	);
}

function Chips({ items }: { items: string[] }) {
	if (items.length === 0)
		return <span className="text-muted-foreground">-</span>;
	return (
		<div className="flex flex-wrap gap-1.5">
			{items.map((item) => (
				<Badge key={item} variant="secondary">
					{item}
				</Badge>
			))}
		</div>
	);
}

function EntrySummary({
	documents,
	documentType,
	emptyLabel,
}: {
	documents: IDocument[];
	documentType: DocumentType;
	emptyLabel: string;
}) {
	const entries = documents.filter((d) => d.documentType === documentType);
	if (entries.length === 0) {
		return <span className="text-muted-foreground">{emptyLabel}</span>;
	}
	return (
		<ul className="flex flex-col gap-0.5">
			{entries.map((entry) => (
				<li key={entry.id} className="truncate">
					{entry.name}
				</li>
			))}
		</ul>
	);
}

const yesNo = (value: boolean | null) =>
	value === null ? "-" : value ? "Yes" : "No";

export function ReviewSummary({
	values,
	categories,
	documents,
}: {
	values: InstructorOnboardingFormSchema;
	categories: ICategory[];
	documents: IDocument[];
}) {
	const { data: opts } = useQuery(getOnboardingOptionsOptions());
	const categoryNames = values.teachingCategoryIds
		.map((id) => categories.find((c) => String(c.id) === id)?.title)
		.filter((title): title is string => !!title);

	const fileCount = documents.reduce((sum, d) => sum + d.files.length, 0);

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
							? `${values.yearsOfExperience} ${values.yearsOfExperience === 1 ? "year" : "years"} of teaching experience`
							: "New to teaching"}
					</p>
				</div>
			</div>

			<Row
				label="About"
				value={<p className="whitespace-pre-wrap">{values.bio}</p>}
			/>

			<Row label="Current role" value={values.currentOccupation || "-"} />

			<Row
				label="Teaching categories"
				value={<Chips items={categoryNames} />}
			/>
			{values.customCategories.length > 0 && (
				<Row
					label="Suggested categories"
					value={<Chips items={values.customCategories} />}
				/>
			)}
			<Row label="Subjects" value={<Chips items={values.subjects} />} />
			<Row label="Skills" value={<Chips items={values.skills} />} />
			<Row
				label="Teaching levels"
				value={
					<Chips
						items={labelsFor(opts?.teachingLevels ?? [], values.teachingLevels)}
					/>
				}
			/>
			<Row
				label="Languages"
				value={
					<Chips
						items={labelsFor(
							opts?.teachingLanguages ?? [],
							values.teachingLanguages,
						)}
					/>
				}
			/>

			<Row
				label="Qualifications"
				value={
					<EntrySummary
						documents={documents}
						documentType="academics"
						emptyLabel="None added"
					/>
				}
			/>
			<Row
				label="Work history"
				value={
					<EntrySummary
						documents={documents}
						documentType="experience"
						emptyLabel="None added"
					/>
				}
			/>
			{values.certificationsSummary && (
				<Row label="Certifications" value={values.certificationsSummary} />
			)}
			{values.portfolioLinks && (
				<Row
					label="Portfolio"
					value={<p className="whitespace-pre-wrap">{values.portfolioLinks}</p>}
				/>
			)}
			<Row
				label="Taught before"
				value={
					values.hasTaughtBefore === true ? (
						<EntrySummary
							documents={documents}
							documentType="teaching"
							emptyLabel="Yes, no entries added"
						/>
					) : (
						yesNo(values.hasTaughtBefore)
					)
				}
			/>

			<Row label="Phone" value={values.phoneNumber} />
			<Row label="Location" value={values.location || "-"} />

			<Row
				label="Time commitment"
				value={
					values.timeCommitment
						? labelFor(opts?.timeCommitments ?? [], values.timeCommitment)
						: "-"
				}
			/>
			{values.revenueExpectation && (
				<Row label="Revenue expectation" value={values.revenueExpectation} />
			)}

			<Row
				label="Documents"
				value={
					fileCount > 0
						? `${fileCount} file${fileCount === 1 ? "" : "s"} uploaded`
						: "None, you can still be approved without them"
				}
			/>
		</div>
	);
}
