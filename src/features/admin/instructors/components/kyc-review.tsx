import { Badge } from "#/components/ui/badge";
import {
	Card,
	CardAction,
	CardContent,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/components/ui/item";
import { findKycIdType } from "#/features/instructor/onboarding/kyc-fields";
import type { IKycStatus } from "#/features/instructor/onboarding/types";
import { formatDate } from "#/lib/date";

const KYC_STATUS: Record<
	IKycStatus,
	{ label: string; variant: "success" | "warning" | "danger" | "neutral" }
> = {
	approved: { label: "Verified", variant: "success" },
	pending: { label: "Awaiting review", variant: "warning" },
	rejected: { label: "Rejected", variant: "danger" },
	unsubmitted: { label: "Not submitted", variant: "neutral" },
};

interface KycReviewProps {
	legalName: string | null;
	dateOfBirth: string | null;
	identityDocument?: {
		files?: { url: string; downloadUrl?: string }[];
		metadata?: Record<string, unknown> | null;
	} | null;
	addressLine: string | null;
	city: string | null;
	state: string | null;
	postalCode: string | null;
	country: string | null;
	kycStatus: IKycStatus;
}

function Row({ label, value }: { label: string; value: string }) {
	return (
		<Item variant="muted" size="sm">
			<ItemContent>
				<ItemDescription>{label}</ItemDescription>
				<ItemTitle className="font-normal">{value}</ItemTitle>
			</ItemContent>
		</Item>
	);
}

export function KycReview(props: KycReviewProps) {
	const status = KYC_STATUS[props.kycStatus] ?? KYC_STATUS.unsubmitted;
	const meta = (props.identityDocument?.metadata ?? {}) as Record<
		string,
		string
	>;
	const idType = findKycIdType(meta.idType);
	const files = props.identityDocument?.files ?? [];
	const frontUrl = files[0]?.downloadUrl ?? files[0]?.url ?? null;
	const backUrl = files[1]?.downloadUrl ?? files[1]?.url ?? null;

	const address = [
		props.addressLine,
		props.city,
		props.state,
		props.postalCode,
		props.country,
	]
		.filter(Boolean)
		.join(", ");

	return (
		<Card>
			<CardHeader>
				<CardTitle>Verify identity</CardTitle>
				<CardAction>
					<Badge variant={status.variant}>{status.label}</Badge>
				</CardAction>
			</CardHeader>
			<CardContent>
				{props.kycStatus === "unsubmitted" ? (
					<p className="text-xs text-muted-foreground">
						This applicant hasn't submitted identity details yet.
					</p>
				) : (
					<>
						<ItemGroup className="gap-2">
							<Row label="Legal name" value={props.legalName ?? "-"} />
							<Row
								label="Date of birth"
								value={props.dateOfBirth ? formatDate(props.dateOfBirth) : "-"}
							/>
							<Row
								label="Document"
								value={idType?.label ?? meta.idType ?? "-"}
							/>
							<Row label="Document number" value={meta.idNumber ?? "-"} />
							{idType?.fields.map((field) => (
								<Row
									key={field.key}
									label={field.label}
									value={meta[field.key] ?? "-"}
								/>
							))}
							<Row label="Address" value={address || "-"} />
						</ItemGroup>

						{(frontUrl || backUrl) && (
							<div className="grid gap-2 sm:grid-cols-2">
								{frontUrl && (
									<a
										href={frontUrl}
										target="_blank"
										rel="noopener noreferrer"
										className="overflow-hidden rounded-md border transition-colors hover:border-primary/40"
									>
										<img
											src={frontUrl}
											alt="Front of identity document"
											className="aspect-[16/10] w-full object-cover"
										/>
									</a>
								)}
								{backUrl && (
									<a
										href={backUrl}
										target="_blank"
										rel="noopener noreferrer"
										className="overflow-hidden rounded-md border transition-colors hover:border-primary/40"
									>
										<img
											src={backUrl}
											alt="Back of identity document"
											className="aspect-[16/10] w-full object-cover"
										/>
									</a>
								)}
							</div>
						)}
					</>
				)}
			</CardContent>
		</Card>
	);
}
