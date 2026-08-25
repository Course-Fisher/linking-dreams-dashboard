import type { IKycDocument, IKycValues } from "./kyc-fields";
import type { InstructorOnboardingFormSchema } from "./schema";
import type { ICreateProfilePayload } from "./types";

export const parseCommaList = (value: string | null | undefined) =>
	(value ?? "")
		.split(",")
		.map((item) => item.trim())
		.filter(Boolean);

export const serializeCommaList = (items: string[]) =>
	items
		.map((item) => item.trim())
		.filter(Boolean)
		.join(", ");

export const toOnboardingPayload = (
	values: InstructorOnboardingFormSchema,
	onboardingStep: number,
	kyc: IKycValues,
): ICreateProfilePayload => ({
	legalName: kyc.legalName,
	dateOfBirth: kyc.dateOfBirth || undefined,
	addressLine: kyc.addressLine,
	city: kyc.city,
	state: kyc.state,
	postalCode: kyc.postalCode,
	country: kyc.country,

	profileImage: values.profileImage,
	headline: values.headline,
	bio: values.bio,
	phoneNumber: values.phoneNumber,
	location: values.location,

	currentOccupation: values.currentOccupation,
	yearsOfExperience: values.yearsOfExperience,

	subjects: serializeCommaList(values.subjects),
	skills: serializeCommaList(values.skills),
	customCategories: serializeCommaList(values.customCategories),
	teachingCategoryIds: values.teachingCategoryIds.map(Number),
	teachingLevels: values.teachingLevels,
	teachingLanguages: values.teachingLanguages,

	...(values.hasTaughtBefore !== null && {
		hasTaughtBefore: values.hasTaughtBefore,
	}),

	certificationsSummary: values.certificationsSummary,
	portfolioLinks: values.portfolioLinks,

	timeCommitment: values.timeCommitment,
	revenueExpectation: values.revenueExpectation,

	onboardingStep,
});

export const shouldSyncIdentityDocument = (doc: IKycDocument) =>
	!!doc.idType && !!doc.frontUrl;

export const toIdentityDocumentPayload = (
	kycDoc: IKycDocument,
): {
	idType: string;
	idNumber: string;
	metadata: Record<string, string>;
	frontUrl: string;
	backUrl?: string;
} => ({
	idType: kycDoc.idType,
	idNumber: kycDoc.idNumber,
	metadata: kycDoc.metadata,
	frontUrl: kycDoc.frontUrl,
	...(kycDoc.backUrl ? { backUrl: kycDoc.backUrl } : {}),
});
