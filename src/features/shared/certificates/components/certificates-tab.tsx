"use client";

import { useQuery } from "@tanstack/react-query";
import { formatDate } from "date-fns";
import { AwardIcon, CopyIcon } from "lucide-react";
import { toast } from "sonner";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { ScrollArea } from "#/components/ui/scroll-area";
import { getCourseCertificatesOptions } from "#/features/shared/certificates/queries";
import type { ICertificate } from "#/features/shared/certificates/types";

function copyVerifyLink(uid: string) {
	const url = `${window.location.origin}/verify/${uid}`;
	navigator.clipboard.writeText(url).then(
		() => toast.success("Verification link copied"),
		() => toast.error("Could not copy link"),
	);
}

function CertificateItem({ item }: { item: ICertificate }) {
	return (
		<Item variant="primary">
			<ItemMedia variant="icon">
				<AwardIcon />
			</ItemMedia>
			<ItemContent>
				<ItemTitle className="line-clamp-1">
					{item.student?.name ?? "Student"}
				</ItemTitle>
				<ItemDescription>
					Issued {formatDate(item.issuedAt, "yyyy-MM-dd")} · {item.uid}
				</ItemDescription>
			</ItemContent>
			<ItemActions>
				<Button
					variant="outline"
					size="sm"
					onClick={() => copyVerifyLink(item.uid)}
				>
					<CopyIcon />
					Verify link
				</Button>
			</ItemActions>
		</Item>
	);
}

export function CourseCertificatesTab({ courseId }: { courseId: string }) {
	const { data, isLoading } = useQuery(getCourseCertificatesOptions(courseId));

	return (
		<Card className="min-h-0 flex-1">
			<CardHeader>
				<CardTitle>Certificates</CardTitle>
				<CardDescription>
					Certificates issued to learners who completed this course
				</CardDescription>
			</CardHeader>
			<CardContent className="min-h-0 flex-1 flex flex-col overflow-hidden p-0">
				<ScrollArea className="min-h-0 flex-1 px-4">
					{isLoading ? (
						<LoadingState />
					) : !data || data.length === 0 ? (
						<Empty>
							<EmptyHeader>
								<EmptyMedia variant="icon">
									<AwardIcon />
								</EmptyMedia>
								<EmptyTitle>No certificates yet</EmptyTitle>
								<EmptyDescription>
									A certificate is issued automatically when a learner completes
									every published lesson.
								</EmptyDescription>
							</EmptyHeader>
						</Empty>
					) : (
						<div className="grid grid-cols-1 gap-2 pb-4 md:grid-cols-2">
							{data.map((item) => (
								<CertificateItem key={item.id} item={item} />
							))}
						</div>
					)}
				</ScrollArea>
			</CardContent>
		</Card>
	);
}
