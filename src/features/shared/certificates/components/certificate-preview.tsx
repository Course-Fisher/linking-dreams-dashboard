import { useEffect, useState } from "react";
import { ListCard } from "#/components/shared/list-card";
import type { ICertificateTemplate } from "#/features/shared/certificates/types";

interface CertificatePreviewValues {
	title: string;
	body: string;
	signatureName: string;
	signatureTitle: string;
	accentColor: string;
	logoFile: File | null;
	signatureFile: File | null;
}

function useObjectUrl(file: File | null) {
	const [url, setUrl] = useState<string | null>(null);
	useEffect(() => {
		if (!file) {
			setUrl(null);
			return;
		}
		const objectUrl = URL.createObjectURL(file);
		setUrl(objectUrl);
		return () => URL.revokeObjectURL(objectUrl);
	}, [file]);
	return url;
}

const SAMPLE = {
	studentName: "Jordan Lee",
	courseName: "Intro to Design",
	date: new Date().toLocaleDateString(),
	uid: "SAMPLE-0000",
};

function fillPlaceholders(body: string) {
	return body
		.replaceAll("{studentName}", SAMPLE.studentName)
		.replaceAll("{courseName}", SAMPLE.courseName)
		.replaceAll("{date}", SAMPLE.date)
		.replaceAll("{uid}", SAMPLE.uid);
}

export function CertificatePreview({
	values,
	template,
	cardless,
}: {
	values: CertificatePreviewValues;
	template?: ICertificateTemplate | null;
	cardless?: boolean;
}) {
	const pickedLogo = useObjectUrl(values.logoFile);
	const pickedSignature = useObjectUrl(values.signatureFile);
	const logoUrl = pickedLogo ?? template?.logoImageUrl;
	const signatureUrl = pickedSignature ?? template?.signatureImageUrl;

	const content = (
		<div
			className="flex flex-col items-center gap-4 rounded-lg border-4 bg-card p-8 text-center"
			style={{ borderColor: values.accentColor }}
		>
			{logoUrl && (
				// biome-ignore lint/a11y/useAltText: decorative brand logo in a live preview
				<img src={logoUrl} className="h-12 w-auto object-contain" />
			)}
			<h2 className="font-bold text-xl" style={{ color: values.accentColor }}>
				{values.title || "Certificate of Completion"}
			</h2>
			<p className="max-w-md text-muted-foreground text-sm">
				{fillPlaceholders(
					values.body ||
						"This is to certify that {studentName} has successfully completed the course {courseName}.",
				)}
			</p>
			{(values.signatureName || signatureUrl) && (
				<div className="mt-4 flex flex-col items-center gap-1">
					{signatureUrl && (
						// biome-ignore lint/a11y/useAltText: decorative signature image in a live preview
						<img src={signatureUrl} className="h-10 w-auto object-contain" />
					)}
					<div className="h-px w-32 bg-border" />
					{values.signatureName && (
						<span className="font-medium text-sm">{values.signatureName}</span>
					)}
					{values.signatureTitle && (
						<span className="text-muted-foreground text-xs">
							{values.signatureTitle}
						</span>
					)}
				</div>
			)}
		</div>
	);

	if (cardless) return content;

	return (
		<ListCard
			title="Preview"
			description="Sample data, this is what a student sees."
			fill={false}
		>
			{content}
		</ListCard>
	);
}
