"use client";

import { useQuery } from "@tanstack/react-query";
import { formatDate } from "date-fns";
import { AwardIcon, CopyIcon } from "lucide-react";
import { toast } from "sonner";
import { AsyncListContent } from "#/components/shared/async-list-content";
import { CertificatesEmptyArt } from "#/features/shared/courses/components/course-illustrations";
import { TabCard } from "#/components/shared/tab-card";
import { Button } from "#/components/ui/button";
import { CardContent } from "#/components/ui/card";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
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
		<TabCard
			icon={<AwardIcon className="size-5" />}
			title="Certificates"
			description="Certificates issued to learners who completed this course."
		>
			<CardContent className="flex min-h-0 flex-1 flex-col overflow-y-auto pt-5">
				<AsyncListContent
					isLoading={isLoading}
					isEmpty={!data || data.length === 0}
					emptyArt={<CertificatesEmptyArt />}
					emptyTitle="No certificates yet"
					emptyDescription="A certificate is issued automatically when a learner completes every published lesson."
				>
					<div className="grid grid-cols-1 gap-2 md:grid-cols-2">
						{data?.map((item) => (
							<CertificateItem key={item.id} item={item} />
						))}
					</div>
				</AsyncListContent>
			</CardContent>
		</TabCard>
	);
}
