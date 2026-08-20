import { motion } from "motion/react";
import { AttachmentUpload } from "#/components/shared/attachment-upload";
import { DatePicker } from "#/components/shared/date-picker";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import {
	Field,
	FieldDescription,
	FieldGroup,
	FieldLabel,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { Separator } from "#/components/ui/separator";
import { DOCUMENT_ACCEPT } from "#/lib/upload-file-types";
import {
	findKycIdType,
	type IKycDocument,
	type IKycField,
	type IKycValues,
	KYC_ID_TYPES,
} from "../kyc-fields";

export function KycStep({
	values,
	document,
	onChange,
	onDocumentChange,
}: {
	values: IKycValues;
	document: IKycDocument;
	onChange: (patch: Partial<IKycValues>) => void;
	onDocumentChange: (patch: Partial<IKycDocument>) => void;
}) {
	const idType = findKycIdType(document.idType);

	function setMeta(key: string, value: string) {
		onDocumentChange({ metadata: { ...document.metadata, [key]: value } });
	}

	function renderDynamicField(field: IKycField) {
		const value = document.metadata[field.key] ?? "";
		const id = `kyc-${field.key}`;

		return (
			<Field key={field.key}>
				<FieldLabel htmlFor={id}>
					{field.label}
					{!field.required && (
						<span className="ml-1 font-normal text-muted-foreground">
							(optional)
						</span>
					)}
				</FieldLabel>
				{field.type === "select" ? (
					<Select value={value} onValueChange={(v) => setMeta(field.key, v)}>
						<SelectTrigger id={id}>
							<SelectValue
								placeholder={`Select ${field.label.toLowerCase()}`}
							/>
						</SelectTrigger>
						<SelectContent>
							<SelectGroup>
								{(field.options ?? []).map((option) => (
									<SelectItem key={option} value={option}>
										{option}
									</SelectItem>
								))}
							</SelectGroup>
						</SelectContent>
					</Select>
				) : (
					<Input
						id={id}
						type={field.type === "date" ? "date" : "text"}
						value={value}
						onChange={(e) => setMeta(field.key, e.target.value)}
					/>
				)}
			</Field>
		);
	}

	return (
		<div className="flex flex-col gap-6">
			<motion.div
				initial={{ opacity: 0, y: -10 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.3 }}
			>
				<Alert variant="info">
					<AlertTitle>Why we ask for this</AlertTitle>
					<AlertDescription>
						Identity details are used to verify you and to release payouts. They
						are visible only to reviewers, never on your public profile.
					</AlertDescription>
				</Alert>
			</motion.div>

			<motion.div
				initial={{ opacity: 0, y: 10 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.3, delay: 0.1 }}
			>
				<Card>
					<CardHeader>
						<CardTitle className="text-base">Personal Information</CardTitle>
					</CardHeader>
					<CardContent>
						<FieldGroup>
							<Field>
								<FieldLabel htmlFor="kyc-legal-name">Legal name</FieldLabel>
								<Input
									id="kyc-legal-name"
									value={values.legalName}
									placeholder="As printed on your ID"
									onChange={(e) => onChange({ legalName: e.target.value })}
									aria-invalid={!values.legalName.trim()}
								/>
								<FieldDescription>
									Must match your document exactly, this is what payouts are
									issued to.
								</FieldDescription>
							</Field>

							<Field>
								<FieldLabel htmlFor="kyc-dob">Date of birth</FieldLabel>
								<DatePicker
									id="kyc-dob"
									value={values.dateOfBirth}
									onChange={(value) => onChange({ dateOfBirth: value })}
									disableFuture
									aria-invalid={!values.dateOfBirth}
									captionLayout="dropdown"
								/>
							</Field>
						</FieldGroup>
					</CardContent>
				</Card>
			</motion.div>

			<motion.div
				initial={{ opacity: 0, y: 10 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.3, delay: 0.2 }}
			>
				<Card>
					<CardHeader>
						<CardTitle className="text-base">Government ID Document</CardTitle>
					</CardHeader>
					<CardContent>
						<FieldGroup>
							<Field>
								<FieldLabel htmlFor="kyc-id-type">Document type</FieldLabel>
								<Select
									value={document.idType}
									onValueChange={(value) =>
										onDocumentChange({
											idType: value,
											metadata: {},
											backUrl: "",
										})
									}
								>
									<SelectTrigger id="kyc-id-type">
										<SelectValue placeholder="Choose a government document" />
									</SelectTrigger>
									<SelectContent>
										<SelectGroup>
											{KYC_ID_TYPES.map((type) => (
												<SelectItem key={type.value} value={type.value}>
													{type.label}
												</SelectItem>
											))}
										</SelectGroup>
									</SelectContent>
								</Select>
							</Field>

							{idType && (
								<motion.div
									initial={{ opacity: 0, height: 0 }}
									animate={{ opacity: 1, height: "auto" }}
									transition={{ duration: 0.3 }}
								>
									<Separator className="my-4" />
									<Field>
										<FieldLabel htmlFor="kyc-id-number">
											{idType.label} number
										</FieldLabel>
										<Input
											id="kyc-id-number"
											value={document.idNumber}
											onChange={(e) =>
												onDocumentChange({ idNumber: e.target.value })
											}
										/>
									</Field>

									{idType.fields.map(renderDynamicField)}

									<Separator className="my-4" />
									<Field>
										<FieldLabel>Front of document</FieldLabel>
										<AttachmentUpload
											value={document.frontUrl}
											label="Upload the front of your document"
											folder="linking-dreams/kyc"
											accept={DOCUMENT_ACCEPT}
											onChange={(url) => onDocumentChange({ frontUrl: url })}
											onRemove={() => onDocumentChange({ frontUrl: "" })}
										/>
									</Field>

									{idType.requiresBackImage && (
										<Field>
											<FieldLabel>Back of document</FieldLabel>
											<AttachmentUpload
												value={document.backUrl}
												label="Upload the back of your document"
												folder="linking-dreams/kyc"
												accept={DOCUMENT_ACCEPT}
												onChange={(url) => onDocumentChange({ backUrl: url })}
												onRemove={() => onDocumentChange({ backUrl: "" })}
											/>
										</Field>
									)}
								</motion.div>
							)}
						</FieldGroup>
					</CardContent>
				</Card>
			</motion.div>

			<motion.div
				initial={{ opacity: 0, y: 10 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.3, delay: 0.3 }}
			>
				<Card>
					<CardHeader>
						<CardTitle className="text-base">Address Information</CardTitle>
					</CardHeader>
					<CardContent>
						<FieldGroup>
							<Field>
								<FieldLabel htmlFor="kyc-address">Address</FieldLabel>
								<Input
									id="kyc-address"
									value={values.addressLine}
									placeholder="Street and house number"
									onChange={(e) => onChange({ addressLine: e.target.value })}
									aria-invalid={!values.addressLine.trim()}
								/>
							</Field>

							<div className="grid gap-4 sm:grid-cols-2">
								<Field>
									<FieldLabel htmlFor="kyc-city">City</FieldLabel>
									<Input
										id="kyc-city"
										value={values.city}
										onChange={(e) => onChange({ city: e.target.value })}
										aria-invalid={!values.city.trim()}
									/>
								</Field>
								<Field>
									<FieldLabel htmlFor="kyc-state">
										State / province
										<span className="ml-1 font-normal text-muted-foreground">
											(optional)
										</span>
									</FieldLabel>
									<Input
										id="kyc-state"
										value={values.state}
										onChange={(e) => onChange({ state: e.target.value })}
									/>
								</Field>
								<Field>
									<FieldLabel htmlFor="kyc-postal">
										Postal code
										<span className="ml-1 font-normal text-muted-foreground">
											(optional)
										</span>
									</FieldLabel>
									<Input
										id="kyc-postal"
										value={values.postalCode}
										onChange={(e) => onChange({ postalCode: e.target.value })}
									/>
								</Field>
								<Field>
									<FieldLabel htmlFor="kyc-country">Country</FieldLabel>
									<Input
										id="kyc-country"
										value={values.country}
										onChange={(e) => onChange({ country: e.target.value })}
										aria-invalid={!values.country.trim()}
									/>
								</Field>
							</div>
						</FieldGroup>
					</CardContent>
				</Card>
			</motion.div>
		</div>
	);
}
