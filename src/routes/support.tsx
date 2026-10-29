import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ClockIcon, MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";
import { PublicPageLayout } from "#/components/legal/public-page-layout";
import { RichTextContent } from "#/components/tiptap/content";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "#/components/ui/accordion";
import { Skeleton } from "#/components/ui/skeleton";
import { axiosInstance } from "#/lib/api-client";

export const Route = createFileRoute("/support")({
	component: SupportPage,
});

const FALLBACK_EMAIL = "privacy@coursefisher.com";

interface IContactInfo {
	supportEmail: string | null;
	contactPhone: string | null;
	contactAddress: string | null;
	contactHours: string | null;
}

interface IPublicFaq {
	id: number;
	question: string;
	answer: string;
	category: string | null;
}

const contactQuery = {
	queryKey: ["support", "contact"],
	queryFn: async () => {
		const { data } = await axiosInstance.get<IContactInfo>("/settings/contact");
		return data;
	},
};

const faqsQuery = {
	queryKey: ["support", "faqs"],
	queryFn: async () => {
		const { data } = await axiosInstance.get<{ data: IPublicFaq[] }>("/faqs", {
			params: { limit: 100 },
		});
		return data.data;
	},
};

function SupportPage() {
	const contact = useQuery(contactQuery);
	const faqs = useQuery(faqsQuery);
	const email = contact.data?.supportEmail || FALLBACK_EMAIL;

	return (
		<PublicPageLayout>
			<div className="prose prose-sm dark:prose-invert max-w-none">
				<h1>Support</h1>
				<p>
					Need help with your Coursefisher account, a course purchase, or the
					mobile app? Check the answers below, or get in touch, we usually reply
					within one to two business days.
				</p>

				<h2>Contact us</h2>
			</div>

			<ul className="mt-4 space-y-3 text-sm">
				<li className="flex items-center gap-3">
					<MailIcon className="size-4 shrink-0 text-muted-foreground" />
					<a
						href={`mailto:${email}?subject=${encodeURIComponent("Coursefisher support")}`}
						className="font-medium text-primary underline-offset-4 hover:underline"
					>
						{email}
					</a>
				</li>
				{contact.data?.contactPhone && (
					<li className="flex items-center gap-3">
						<PhoneIcon className="size-4 shrink-0 text-muted-foreground" />
						<a
							href={`tel:${contact.data.contactPhone.replace(/\s+/g, "")}`}
							className="underline-offset-4 hover:underline"
						>
							{contact.data.contactPhone}
						</a>
					</li>
				)}
				{contact.data?.contactHours && (
					<li className="flex items-center gap-3">
						<ClockIcon className="size-4 shrink-0 text-muted-foreground" />
						<span>{contact.data.contactHours}</span>
					</li>
				)}
				{contact.data?.contactAddress && (
					<li className="flex items-center gap-3">
						<MapPinIcon className="size-4 shrink-0 text-muted-foreground" />
						<span>{contact.data.contactAddress}</span>
					</li>
				)}
			</ul>
			<p className="mt-3 text-sm text-muted-foreground">
				Please include the email address on your account and, for payment
				issues, your eSewa transaction reference.
			</p>

			<h2 className="mt-10 mb-4 text-lg font-semibold">
				Frequently asked questions
			</h2>
			{faqs.isPending ? (
				<div className="space-y-2">
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-10 w-full" />
				</div>
			) : faqs.data?.length ? (
				<Accordion type="single" collapsible>
					{faqs.data.map((faq) => (
						<AccordionItem key={faq.id} value={String(faq.id)}>
							<AccordionTrigger>{faq.question}</AccordionTrigger>
							<AccordionContent>
								<RichTextContent html={faq.answer} />
							</AccordionContent>
						</AccordionItem>
					))}
				</Accordion>
			) : (
				<p className="text-sm text-muted-foreground">
					No FAQs yet, email us and we'll help directly.
				</p>
			)}

			<h2 className="mt-10 mb-3 text-lg font-semibold">Your account & data</h2>
			<ul className="space-y-2 text-sm">
				<li>
					<Link
						to="/privacy-policy"
						className="text-primary underline-offset-4 hover:underline"
					>
						Privacy Policy
					</Link>{" "}
					- what we collect and how we use it.
				</li>
				<li>
					<Link
						to="/delete-account"
						className="text-primary underline-offset-4 hover:underline"
					>
						Delete my account
					</Link>{" "}
					- permanently remove your account and personal data.
				</li>
			</ul>
		</PublicPageLayout>
	);
}
