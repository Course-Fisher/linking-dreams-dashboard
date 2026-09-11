import { useQuery } from "@tanstack/react-query";
import { DownloadIcon } from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import {
	labelFor,
	labelsFor,
} from "#/features/instructor/onboarding/onboarding-fields";
import { getOnboardingOptionsOptions } from "#/features/instructor/onboarding/queries";
import type { ICategory } from "#/features/shared/categories/types";
import type {
	IAdminInstructorDocument,
	IAdminInstructorProfile,
} from "../types";
import { KycReview } from "./kyc-review";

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
							<div className="mt-2 flex flex-wrap gap-2">
								{entry.files?.map((file, index) => (
									<Button key={file.id} size="sm" variant="outline" asChild>
										<a
											href={file.downloadUrl ?? file.url}
											target="_blank"
											rel="noopener noreferrer"
										>
											<DownloadIcon />
											{file.name || `File ${index + 1}`}
										</a>
									</Button>
								))}
							</div>
						)}
					</li>
				);
			})}
		</ul>
	);
}

export function ApplicationReview({
	profile,
	categories,
}: {
	profile: IAdminInstructorProfile;
	categories: ICategory[];
}) {
	const { data: opts } = useQuery(getOnboardingOptionsOptions());
	const documents = profile.documentGroups ?? [];

	const categoryNames = (profile.teachingCategoryIds ?? [])
		.map((id) => categories.find((c) => c.id === id)?.title)
		.filter((title): title is string => !!title);

	const customCategories = (profile.customCategories ?? "")
		.split(",")
		.map((c) => c.trim())
		.filter(Boolean);

	return (
		<div className="flex flex-col gap-4">
			<Card>
				<CardHeader>
					<CardTitle>About you</CardTitle>
				</CardHeader>
				<CardContent>
					{profile.bio && (
						<Row
							label="Bio"
							value={<p className="whitespace-pre-line">{profile.bio}</p>}
						/>
					)}
					<Row label="Phone" value={profile.phoneNumber || "-"} />
					<Row label="Location" value={profile.location || "-"} />
					<Row label="Current role" value={profile.currentOccupation || "-"} />
					<Row
						label="Teaching experience"
						value={
							profile.yearsOfExperience != null
								? `${profile.yearsOfExperience} ${profile.yearsOfExperience === 1 ? "year" : "years"}`
								: "-"
						}
					/>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>What they'll teach</CardTitle>
				</CardHeader>
				<CardContent>
					<Row
						label="Specialization"
						value={
							categoryNames.length > 0 ? <Chips items={categoryNames} /> : "-"
						}
					/>
					{customCategories.length > 0 && (
						<Row
							label="Requested categories (not yet on the platform)"
							value={<Chips items={customCategories} />}
						/>
					)}
					<Row
						label="Teaching levels"
						value={
							<Chips
								items={labelsFor(
									opts?.teachingLevels ?? [],
									profile.teachingLevels ?? [],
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
									profile.teachingLanguages ?? [],
								)}
							/>
						}
					/>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Their background</CardTitle>
				</CardHeader>
				<CardContent>
					<Row
						label="Qualifications"
						value={<Entries documents={documents} documentType="academics" />}
					/>
					<Row
						label="Certifications"
						value={
							<Entries documents={documents} documentType="certificates" />
						}
					/>
				</CardContent>
			</Card>

			<KycReview
				legalName={profile.legalName ?? null}
				dateOfBirth={profile.dateOfBirth ?? null}
				identityDocument={
					documents.find((d) => d.documentType === "personal") ?? null
				}
				addressLine={profile.addressLine ?? null}
				city={profile.city ?? null}
				state={profile.state ?? null}
				postalCode={profile.postalCode ?? null}
				country={profile.country ?? null}
				kycStatus={profile.kycStatus ?? "unsubmitted"}
			/>

			<Card>
				<CardHeader>
					<CardTitle>Time and expectations</CardTitle>
				</CardHeader>
				<CardContent>
					<Row
						label="Time commitment"
						value={
							profile.timeCommitment
								? labelFor(opts?.timeCommitments ?? [], profile.timeCommitment)
								: "-"
						}
					/>
					<Row
						label="Revenue expectation"
						value={profile.revenueExpectation || "-"}
					/>
					<Row
						label="Reference number"
						value={profile.referenceNumber || "-"}
					/>
				</CardContent>
			</Card>
		</div>
	);
}
