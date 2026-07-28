import type { ColumnDef } from "@tanstack/react-table";
import { AwardIcon, DownloadIcon } from "lucide-react";
import { DataTableColumnHeader } from "#/components/shared/table/column-header";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import { Spinner } from "#/components/ui/spinner";
import { downloadCertificate } from "#/features/shared/certificates/services";
import {
	CERTIFICATE_FORMATS,
	type ICertificate,
	type IEligibleStudent,
} from "#/features/shared/certificates/types";
import { formatDate } from "#/lib/date";

function StudentCell({
	name,
	email,
}: {
	name?: string | null;
	email?: string | null;
}) {
	return (
		<div className="flex flex-col">
			<span className="font-medium">{name ?? "-"}</span>
			{email && <span className="text-muted-foreground text-xs">{email}</span>}
		</div>
	);
}

export function getIssuedCertificateColumns(): ColumnDef<ICertificate>[] {
	return [
		{
			id: "student",
			header: "Student",
			enableSorting: false,
			cell: ({ row }) => (
				<StudentCell
					name={row.original.student?.name}
					email={row.original.student?.email}
				/>
			),
		},
		{
			id: "issuedAt",
			accessorKey: "issuedAt",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Issued" />
			),
			cell: ({ row }) => formatDate(row.original.issuedAt),
		},
		{
			id: "actions",
			enableSorting: false,
			cell: ({ row }) => {
				const cert = row.original;
				const base = `certificate-${cert.student?.name ?? cert.uid}`;
				return (
					<div className="flex justify-end">
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button variant="outline" size="sm">
									<DownloadIcon className="size-4" />
									Download
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent align="end">
								{CERTIFICATE_FORMATS.map((format) => (
									<DropdownMenuItem
										key={format}
										onClick={() =>
											downloadCertificate(cert.uid, format, `${base}.${format}`)
										}
									>
										{format.toUpperCase()}
									</DropdownMenuItem>
								))}
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				);
			},
		},
	];
}

interface EligibleColumnsOptions {
	onIssue: (studentId: string) => void;
	issuingStudentId?: string;
}

export function getEligibleStudentColumns({
	onIssue,
	issuingStudentId,
}: EligibleColumnsOptions): ColumnDef<IEligibleStudent>[] {
	return [
		{
			accessorKey: "student",
			header: "Student",
			cell: ({ row }) => (
				<StudentCell
					name={row.original.student.name}
					email={row.original.student.email}
				/>
			),
		},
		{
			accessorKey: "completedAt",
			header: "Completed",
			cell: ({ row }) => formatDate(row.original.completedAt),
		},
		{
			id: "actions",
			cell: ({ row }) => {
				const { studentId, alreadyIssued } = row.original;
				if (alreadyIssued) {
					return (
						<div className="flex justify-end">
							<Badge variant="secondary">Issued</Badge>
						</div>
					);
				}
				const isIssuing = issuingStudentId === studentId;
				return (
					<div className="flex justify-end">
						<Button
							variant="outline"
							size="sm"
							disabled={isIssuing}
							onClick={() => onIssue(studentId)}
						>
							{isIssuing ? (
								<Spinner data-icon="inline-start" />
							) : (
								<AwardIcon className="size-4" />
							)}
							Issue
						</Button>
					</div>
				);
			},
		},
	];
}
