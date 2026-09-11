import { useQuery } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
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
	const categoryNames = [
		...values.teachingCategoryIds
			.map((id) => categories.find((c) => String(c.id) === id)?.title)
			.filter((title): title is string => !!title),
		...values.customCategories.map((c) => c.trim()).filter(Boolean),
	];

	return (
		<div className="flex flex-col gap-4">
			<Card>
				<CardHeader>
					<CardTitle>About you</CardTitle>
				</CardHeader>
				<CardContent>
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
					<Row label="Phone" value={values.phoneNumber} />
					<Row label="Location" value={values.location || "-"} />
					<Row label="Current role" value={values.currentOccupation || "-"} />
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>What you'll teach</CardTitle>
				</CardHeader>
				<CardContent>
					<Row label="Specialization" value={<Chips items={categoryNames} />} />
					<Row
						label="Teaching levels"
						value={
							<Chips
								items={labelsFor(
									opts?.teachingLevels ?? [],
									values.teachingLevels,
								)}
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
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Your background</CardTitle>
				</CardHeader>
				<CardContent>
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
						label="Certifications"
						value={
							<EntrySummary
								documents={documents}
								documentType="certificates"
								emptyLabel="None added"
							/>
						}
					/>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Time and expectations</CardTitle>
				</CardHeader>
				<CardContent>
					<Row
						label="Time commitment"
						value={
							values.timeCommitment
								? labelFor(opts?.timeCommitments ?? [], values.timeCommitment)
								: "-"
						}
					/>
					<Row
						label="Revenue expectation"
						value={values.revenueExpectation || "-"}
					/>
				</CardContent>
			</Card>
		</div>
	);
}
