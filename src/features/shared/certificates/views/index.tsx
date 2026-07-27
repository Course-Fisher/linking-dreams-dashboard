import { useQuery } from "@tanstack/react-query";
import { AwardIcon } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "#/components/shared/empty-state";
import { GenericEmptyArt } from "#/components/shared/empty-state-art";
import { DataTable } from "#/components/shared/table/data-table";
import { Spinner } from "#/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import {
	getEligibleStudentColumns,
	getIssuedCertificateColumns,
} from "#/features/shared/certificates/components/columns";
import { CertificateTemplateForm } from "#/features/shared/certificates/components/template-form";
import { useIssueCertificate } from "#/features/shared/certificates/mutations";
import {
	getCertificateTemplateOptions,
	getCourseCertificatesOptions,
	getEligibleStudentsOptions,
} from "#/features/shared/certificates/queries";

interface CertificatesViewProps {
	courseId: string;
}

export function CertificatesView({ courseId }: CertificatesViewProps) {
	const templateQuery = useQuery(getCertificateTemplateOptions(courseId));
	const eligibleQuery = useQuery(getEligibleStudentsOptions(courseId));
	const issuedQuery = useQuery(getCourseCertificatesOptions(courseId));

	const issueMutation = useIssueCertificate(courseId, () =>
		toast.success("Certificate issued"),
	);

	const template = templateQuery.data ?? null;

	return (
		<div className="flex flex-col gap-6">
			<div>
				<h2 className="font-semibold text-lg">Certificates</h2>
				<p className="text-muted-foreground text-sm">
					Design the certificate for this course, then issue it to students who
					complete it.
				</p>
			</div>

			<Tabs defaultValue="design">
				<TabsList>
					<TabsTrigger value="design">Design</TabsTrigger>
					<TabsTrigger value="recipients">Recipients</TabsTrigger>
				</TabsList>

				<TabsContent value="design" className="pt-4">
					{templateQuery.isLoading ? (
						<div className="flex justify-center py-10">
							<Spinner />
						</div>
					) : (
						<div className="flex flex-col gap-4">
							{!template?.isActive && (
								<p className="rounded-md border border-dashed p-3 text-muted-foreground text-sm">
									{template
										? "This template is inactive, turn on “Active” to issue certificates for this course."
										: "No certificate template yet. Create one below to enable issuing certificates."}
								</p>
							)}
							<CertificateTemplateForm
								courseId={courseId}
								template={template}
							/>
						</div>
					)}
				</TabsContent>

				<TabsContent value="recipients" className="flex flex-col gap-8 pt-4">
					<section className="flex flex-col gap-3">
						<h3 className="font-medium text-sm">Completed students</h3>
						{eligibleQuery.isLoading ? (
							<div className="flex justify-center py-8">
								<Spinner />
							</div>
						) : (eligibleQuery.data?.length ?? 0) === 0 ? (
							<EmptyState
								art={<GenericEmptyArt />}
								title="No completed students yet"
							/>
						) : (
							<DataTable
								columns={getEligibleStudentColumns({
									onIssue: (studentId) => issueMutation.mutate(studentId),
									issuingStudentId: issueMutation.isPending
										? issueMutation.variables
										: undefined,
								})}
								data={eligibleQuery.data ?? []}
							/>
						)}
					</section>

					<section className="flex flex-col gap-3">
						<h3 className="font-medium text-sm">Issued certificates</h3>
						{issuedQuery.isLoading ? (
							<div className="flex justify-center py-8">
								<Spinner />
							</div>
						) : (issuedQuery.data?.length ?? 0) === 0 ? (
							<EmptyState
								icon={<AwardIcon className="size-6" />}
								title="No certificates issued yet"
							/>
						) : (
							<DataTable
								columns={getIssuedCertificateColumns()}
								data={issuedQuery.data ?? []}
							/>
						)}
					</section>
				</TabsContent>
			</Tabs>
		</div>
	);
}
