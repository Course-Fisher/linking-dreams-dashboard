import { Badge } from "#/components/ui/badge";
import {
	GENDERS,
	labelFor,
	labelsFor,
	TEACHING_LANGUAGES,
	TEACHING_LEVELS,
	TIME_COMMITMENTS,
	TIME_SLOTS,
} from "#/features/instructor/onboarding/onboarding-fields";
import { parseCommaList } from "#/features/instructor/onboarding/utils";
import type { ICategory } from "#/features/shared/categories/types";
import type {
	IAdminInstructorDocument,
	IAdminInstructorProfile,
} from "../types";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
	return (
		<div className="flex flex-col gap-1 border-b py-2.5 last:border-b-0">
			<span className="text-xs text-muted-foreground">{label}</span>
			<div className="text-sm">{value}</div>
		</div>
	);
}

function Chips({ items }: { items: string[] }) {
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

function Group({
	title,
	children,
}: {
	title: string;
	children: React.ReactNode;
}) {
	return (
		<div className="flex flex-col gap-1">
			<h3 className="font-heading text-sm font-bold tracking-tight">{title}</h3>
			<div className="flex flex-col">{children}</div>
		</div>
	);
}

function Entries({
	documents,
	documentType,
}: {
	documents: IAdminInstructorDocument[];
	documentType: string;
}) {
	const entries = documents.filter((d) => d.documentType === documentType);
	if (entries.length === 0) {
		return <span className="text-muted-foreground">None provided</span>;
	}
	return (
		<ul className="flex flex-col gap-2">
			{entries.map((entry) => {
				const metadata = (entry.metadata ?? {}) as Record<string, unknown>;
				const detail = Object.entries(metadata)
					.filter(([, v]) => v !== null && v !== undefined && v !== "")
					.map(([, v]) => String(v))
					.join(" · ");
				return (
					<li key={entry.id} className="rounded-md border px-3 py-2">
						<p className="text-sm font-medium">{entry.name}</p>
						{detail && (
							<p className="text-xs text-muted-foreground">{detail}</p>
						)}
						{(entry.files?.length ?? 0) > 0 && (
							<p className="mt-1 text-xs text-muted-foreground">
								{entry.files?.length} file
								{entry.files?.length === 1 ? "" : "s"} attached
							</p>
						)}
					</li>
				);
			})}
		</ul>
	);
}

const yesNo = (value: boolean | null | undefined) =>
	value === null || value === undefined ? "-" : value ? "Yes" : "No";

export function ApplicationReview({
	profile,
	categories,
}: {
	profile: IAdminInstructorProfile;
	categories: ICategory[];
}) {
	const documents = profile.documentGroups ?? [];

	const categoryNames = (profile.teachingCategoryIds ?? [])
		.map((id) => categories.find((c) => c.id === id)?.title)
		.filter((title): title is string => !!title);
	const customCategories = parseCommaList(profile.customCategories);
	const subjects = parseCommaList(profile.subjects);
	const skills = parseCommaList(profile.skills);

	return (
		<div className="flex flex-col gap-5">
			<Group title="Professional">
				<Row
					label="Current role"
					value={
						[profile.jobTitle, profile.currentOrganization]
							.filter(Boolean)
							.join(" · ") ||
						profile.currentOccupation ||
						"-"
					}
				/>
				<Row
					label="Industry experience"
					value={
						profile.yearsOfIndustryExperience != null
							? `${profile.yearsOfIndustryExperience} yrs`
							: "-"
					}
				/>
				{profile.gender && (
					<Row label="Gender" value={labelFor(GENDERS, profile.gender)} />
				)}
				<Row label="LinkedIn" value={profile.linkedinUrl || "-"} />
				<Row label="Website" value={profile.websiteUrl || "-"} />
			</Group>

			<Group title="Teaching">
				<Row
					label="Categories"
					value={
						categoryNames.length > 0 ? (
							<Chips items={categoryNames} />
						) : (
							<span className="text-muted-foreground">-</span>
						)
					}
				/>
				{customCategories.length > 0 && (
					<Row
						label="Suggested categories"
						value={<Chips items={customCategories} />}
					/>
				)}
				<Row
					label="Subjects"
					value={
						subjects.length > 0 ? (
							<Chips items={subjects} />
						) : (
							<span className="text-muted-foreground">-</span>
						)
					}
				/>
				{skills.length > 0 && (
					<Row label="Skills" value={<Chips items={skills} />} />
				)}
				<Row
					label="Levels"
					value={
						<Chips
							items={labelsFor(TEACHING_LEVELS, profile.teachingLevels ?? [])}
						/>
					}
				/>
				<Row
					label="Languages"
					value={
						<Chips
							items={labelsFor(
								TEACHING_LANGUAGES,
								profile.teachingLanguages ?? [],
							)}
						/>
					}
				/>
			</Group>

			<Group title="Education">
				<Row
					label="Qualifications"
					value={<Entries documents={documents} documentType="academics" />}
				/>
				{profile.certificationsSummary && (
					<Row
						label="Other certifications"
						value={profile.certificationsSummary}
					/>
				)}
				{profile.portfolioLinks && (
					<Row
						label="Portfolio links"
						value={
							<p className="whitespace-pre-line">{profile.portfolioLinks}</p>
						}
					/>
				)}
			</Group>

			<Group title="Experience">
				<Row
					label="Work history"
					value={<Entries documents={documents} documentType="experience" />}
				/>
				<Row
					label="Taught before"
					value={
						profile.hasTaughtBefore ? (
							<Entries documents={documents} documentType="teaching" />
						) : (
							yesNo(profile.hasTaughtBefore)
						)
					}
				/>
			</Group>

			<Group title="Availability & expectations">
				<Row
					label="Time commitment"
					value={
						profile.timeCommitment
							? labelFor(TIME_COMMITMENTS, profile.timeCommitment)
							: "-"
					}
				/>
				{(profile.preferredTimeSlots?.length ?? 0) > 0 && (
					<Row
						label="Preferred times"
						value={
							<Chips
								items={labelsFor(TIME_SLOTS, profile.preferredTimeSlots ?? [])}
							/>
						}
					/>
				)}
				<Row
					label="Technical readiness"
					value={`Computer: ${yesNo(profile.hasComputer)} · Internet: ${yesNo(profile.hasStableInternet)}`}
				/>
				<Row
					label="Revenue expectation"
					value={profile.revenueExpectation || "-"}
				/>
				{profile.referenceNumber && (
					<Row label="Reference number" value={profile.referenceNumber} />
				)}
				{profile.additionalComments && (
					<Row
						label="Additional comments"
						value={
							<p className="whitespace-pre-line">
								{profile.additionalComments}
							</p>
						}
					/>
				)}
			</Group>
		</div>
	);
}
