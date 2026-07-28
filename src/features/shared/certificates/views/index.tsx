import { useQuery } from "@tanstack/react-query";
import type { SortingState } from "@tanstack/react-table";
import { AwardIcon, EyeIcon, PenSquareIcon } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { ServerDataTable } from "#/components/shared/table/server-data-table";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import { CertificatePreview } from "#/features/shared/certificates/components/certificate-preview";
import { getIssuedCertificateColumns } from "#/features/shared/certificates/components/columns";
import { CertificateTemplateForm } from "#/features/shared/certificates/components/template-form";
import {
	getCertificateTemplateOptions,
	getCourseCertificatesPageOptions,
} from "#/features/shared/certificates/queries";

interface CertificatesViewProps {
	courseId: string;
}

const DEFAULT_SORTING: SortingState = [{ id: "issuedAt", desc: true }];

export function CertificateDesignView({ courseId }: CertificatesViewProps) {
	const templateQuery = useQuery(getCertificateTemplateOptions(courseId));

	const template = templateQuery.data ?? null;

	const [designOpen, setDesignOpen] = useState(false);
	const [viewOpen, setViewOpen] = useState(false);
	const [page, setPage] = useState(1);
	const [sorting, setSorting] = useState<SortingState>(DEFAULT_SORTING);

	const sort = sorting[0];

	const { data, isLoading, isFetching } = useQuery(
		getCourseCertificatesPageOptions(courseId, {
			page,
			sortBy: sort?.id,
			sortOrder: sort ? (sort.desc ? "desc" : "asc") : undefined,
		}),
	);

	const certificates = data?.data ?? [];

	const resetPage = () => setPage(1);

	return (
		<div className="flex flex-col gap-6">
			<ListCard
				title="Certificate"
				description="Design the certificate awarded when a student completes this course."
				action={
					<div className="flex gap-2">
						<Button size="sm" onClick={() => setDesignOpen(true)}>
							<PenSquareIcon className="size-4" /> Design
						</Button>
						<Button
							size="sm"
							variant="outline"
							onClick={() => setViewOpen(true)}
						>
							<EyeIcon className="size-4" /> View
						</Button>
					</div>
				}
				fill={false}
				isLoading={isLoading}
				isEmpty={!isLoading && certificates.length === 0}
				empty={
					<EmptyState
						icon={<AwardIcon className="size-6" />}
						title="No certificates issued yet"
					/>
				}
			>
				<ServerDataTable
					columns={getIssuedCertificateColumns()}
					data={certificates}
					page={page}
					hasMore={data?.hasMore ?? false}
					onPageChange={setPage}
					isFetching={isFetching}
					sorting={sorting}
					onSortingChange={(updater) => {
						setSorting((prev) =>
							typeof updater === "function" ? updater(prev) : updater,
						);
						resetPage();
					}}
				/>
			</ListCard>

			<FormDialog
				title="Certificate design"
				description="Design the certificate template"
				open={designOpen}
				onOpenChange={setDesignOpen}
				contentClassName="sm:max-w-5xl lg:max-w-6xl"
			>
				<CertificateTemplateForm
					courseId={courseId}
					template={template}
					onSuccess={() => setDesignOpen(false)}
				/>
			</FormDialog>

			<ViewDialog
				title="Certificate preview"
				description="How the certificate looks to students"
				open={viewOpen}
				onOpenChange={setViewOpen}
			>
				<div className="py-4">
					<CertificatePreview
						values={{
							title: template?.title ?? "Certificate of Completion",
							body:
								template?.body ??
								"This is to certify that {studentName} has successfully completed the course {courseName}.",
							signatureName: template?.signatureName ?? "",
							signatureTitle: template?.signatureTitle ?? "",
							accentColor: template?.accentColor ?? "#4f46e5",
							logoFile: null,
							signatureFile: null,
						}}
						template={template}
						cardless
					/>
				</div>
			</ViewDialog>
		</div>
	);
}
