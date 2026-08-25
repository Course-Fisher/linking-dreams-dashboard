export type KycFieldType = "text" | "date" | "select";

export interface IKycField {
	key: string;
	label: string;
	type: KycFieldType;
	required: boolean;
	options?: readonly string[];
}

export interface IKycIdType {
	value: string;
	label: string;
	requiresBackImage: boolean;
	fields: readonly IKycField[];
}

export const KYC_ID_TYPES: readonly IKycIdType[] = [
	{
		value: "citizenship",
		label: "Citizenship certificate",
		requiresBackImage: true,
		fields: [
			{
				key: "issuingDistrict",
				label: "Issuing district",
				type: "text",
				required: true,
			},
			{ key: "issueDate", label: "Issue date", type: "date", required: true },
		],
	},
	{
		value: "passport",
		label: "Passport",
		requiresBackImage: false,
		fields: [
			{
				key: "issuingCountry",
				label: "Issuing country",
				type: "text",
				required: true,
			},
			{ key: "expiryDate", label: "Expiry date", type: "date", required: true },
		],
	},
	{
		value: "national_id",
		label: "National ID card",
		requiresBackImage: true,
		fields: [
			{ key: "issueDate", label: "Issue date", type: "date", required: false },
		],
	},
	{
		value: "driving_license",
		label: "Driving licence",
		requiresBackImage: true,
		fields: [
			{
				key: "licenceCategory",
				label: "Licence category",
				type: "select",
				required: true,
				options: ["A", "B", "C", "D", "E"],
			},
			{ key: "expiryDate", label: "Expiry date", type: "date", required: true },
		],
	},
];

export function findKycIdType(value: string | null | undefined) {
	return KYC_ID_TYPES.find((type) => type.value === value);
}

export interface IKycValues {
	legalName: string;
	dateOfBirth: string;
	addressLine: string;
	city: string;
	state: string;
	postalCode: string;
	country: string;
}

export interface IKycDocument {
	idType: string;
	idNumber: string;
	frontUrl: string;
	backUrl: string;
	metadata: Record<string, string>;
}

export const EMPTY_KYC_DOCUMENT: IKycDocument = {
	idType: "",
	idNumber: "",
	frontUrl: "",
	backUrl: "",
	metadata: {},
};

export const EMPTY_KYC_VALUES: IKycValues = {
	legalName: "",
	dateOfBirth: "",
	addressLine: "",
	city: "",
	state: "",
	postalCode: "",
	country: "Nepal",
};

export function missingKycFields(
	values: IKycValues,
	document: IKycDocument,
): string[] {
	const missing: string[] = [];

	if (!values.legalName.trim()) missing.push("Legal name");
	if (!values.dateOfBirth) missing.push("Date of birth");
	if (!values.addressLine.trim()) missing.push("Address");
	if (!values.city.trim()) missing.push("City");
	if (!values.country.trim()) missing.push("Country");

	if (!document.idType) {
		missing.push("ID document type");
		return missing;
	}
	if (!document.idNumber.trim()) missing.push("ID number");
	if (!document.frontUrl) missing.push("Front of your ID");

	const idType = findKycIdType(document.idType);
	if (!idType) return missing;

	if (idType.requiresBackImage && !document.backUrl) {
		missing.push("Back of your ID");
	}
	for (const field of idType.fields) {
		if (field.required && !document.metadata[field.key]?.trim()) {
			missing.push(field.label);
		}
	}

	return missing;
}
