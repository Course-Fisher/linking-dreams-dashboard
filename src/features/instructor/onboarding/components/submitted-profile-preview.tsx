import { useQuery } from "@tanstack/react-query";
import { DownloadIcon, FileTextIcon, UserIcon } from "lucide-react";
import { Separator } from "#/components/ui/separator";
import type { IInstructorProfile } from "#/features/instructor/onboarding/types";
import { labelFor, labelsFor } from "../onboarding-fields";
import { getOnboardingOptionsOptions } from "../queries";
import { CATEGORY_MAP, parseQuals, qualLabel } from "./qualifications";

function stripHtml(html: string) {
	return html.replace(/<[^>]*>/g, "").trim();
}

function PreviewRow({ label, value }: { label: string; value: string }) {
	return (
		<p className="text-sm">
			<span className="text-muted-foreground">{label}: </span>
			{value}
		</p>
	);
}

export function SubmittedProfilePreview({
	profile,
}: {
	profile: IInstructorProfile;
}) {
	const { data: opts } = useQuery(getOnboardingOptionsOptions());
	const quals = parseQuals(profile.qualifications);
	const bioText = profile.bio ? stripHtml(profile.bio) : "";
	const documents = profile.documentGroups ?? [];

	return (
		<div className="flex flex-col gap-5 text-left">
			<div className="flex items-center gap-4">
				{profile.profileImage ? (
					<img
						src={profile.profileImage}
						alt="Profile"
						className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-border"
					/>
				) : (
					<div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-muted">
						<UserIcon className="size-6 text-muted-foreground" />
					</div>
				)}
				<div>
					<p className="font-medium text-sm">{profile.phoneNumber || "-"}</p>
					<p className="text-xs text-muted-foreground mt-0.5">
						{profile.profileImage ? "Profile photo uploaded" : "No photo added"}
					</p>
				</div>
			</div>

			<Separator />

			<div className="flex flex-col gap-1.5">
				<p className="font-heading text-sm font-bold tracking-tight">Bio</p>
				{bioText ? (
					<p className="text-sm leading-relaxed line-clamp-5">{bioText}</p>
				) : (
					<p className="text-sm text-muted-foreground">No bio added</p>
				)}
			</div>

			{(profile.yearsOfExperience ||
				profile.expertiseAreas ||
				quals.length > 0) && (
				<>
					<Separator />

					<div className="flex flex-col gap-2">
						<p className="font-heading text-sm font-bold tracking-tight">
							Credentials
						</p>
						{!!profile.yearsOfExperience && profile.yearsOfExperience > 0 && (
							<p className="text-sm">
								{profile.yearsOfExperience} year
								{profile.yearsOfExperience !== 1 ? "s" : ""} of experience
							</p>
						)}
						{profile.expertiseAreas && (
							<p className="text-xs text-muted-foreground">
								{profile.expertiseAreas}
							</p>
						)}
						{quals.length > 0 && (
							<div className="flex flex-col gap-1.5 pt-1">
								{quals.map((entry) => {
									const def = CATEGORY_MAP[entry.category];
									const Icon = def.icon;
									return (
										<div
											key={entry.id}
											className="flex flex-wrap items-start gap-x-2 gap-y-0.5 text-sm"
										>
											<Icon className="size-3.5 mt-0.5 shrink-0 text-muted-foreground" />
											<span className="text-xs text-muted-foreground shrink-0 capitalize">
												{def.label}
											</span>
											<span className="min-w-0 break-words">
												{qualLabel(entry)}
											</span>
										</div>
									);
								})}
							</div>
						)}
					</div>
				</>
			)}

			{(profile.subjects ||
				(profile.teachingLevels?.length ?? 0) > 0 ||
				(profile.teachingLanguages?.length ?? 0) > 0 ||
				profile.timeCommitment) && (
				<>
					<Separator />

					<div className="flex flex-col gap-2">
						<p className="font-heading text-sm font-bold tracking-tight">
							Teaching
						</p>
						{profile.subjects && (
							<PreviewRow label="Subjects" value={profile.subjects} />
						)}
						{(profile.teachingLevels?.length ?? 0) > 0 && (
							<PreviewRow
								label="Levels"
								value={labelsFor(
									opts?.teachingLevels ?? [],
									profile.teachingLevels ?? [],
								).join(", ")}
							/>
						)}
						{(profile.teachingLanguages?.length ?? 0) > 0 && (
							<PreviewRow
								label="Languages"
								value={labelsFor(
									opts?.teachingLanguages ?? [],
									profile.teachingLanguages ?? [],
								).join(", ")}
							/>
						)}
						{profile.timeCommitment && (
							<PreviewRow
								label="Time commitment"
								value={labelFor(
									opts?.timeCommitments ?? [],
									profile.timeCommitment,
								)}
							/>
						)}
					</div>
				</>
			)}

			<Separator />

			<div className="flex flex-col gap-2">
				<div className="flex items-center justify-between">
					<p className="font-heading text-sm font-bold tracking-tight">
						Documents
					</p>
					{documents.length > 0 && (
						<span className="text-xs text-muted-foreground tabular-nums">
							{documents.length} file{documents.length !== 1 ? "s" : ""}
						</span>
					)}
				</div>
				{documents.length === 0 ? (
					<div className="flex items-center gap-2 rounded-lg border border-dashed bg-muted/20 px-3 py-4 text-sm text-muted-foreground">
						<FileTextIcon className="size-4 shrink-0" />
						No documents added
					</div>
				) : (
					<div className="grid gap-2 sm:grid-cols-2">
						{documents.map((doc) => {
							const file = doc.files?.[0];
							const ext = doc.name.includes(".")
								? (doc.name.split(".").pop() ?? "").toUpperCase()
								: file?.url?.split(".").pop()?.toUpperCase() || "FILE";
							return (
								<a
									key={doc.id}
									href={file?.downloadUrl || file?.url}
									target="_blank"
									rel="noopener noreferrer"
									className="group flex items-center gap-3 rounded-lg border bg-muted/20 p-2.5 transition-colors hover:border-primary/40 hover:bg-muted/40"
								>
									<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
										<FileTextIcon className="size-4" />
									</div>
									<div className="min-w-0 flex-1">
										<p className="truncate text-sm font-medium leading-snug">
											{doc.name}
										</p>
										<p className="text-xs text-muted-foreground">{ext}</p>
									</div>
									<DownloadIcon className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
								</a>
							);
						})}
					</div>
				)}
			</div>
		</div>
	);
}
