import { createFileRoute, Link } from "@tanstack/react-router";
import { PublicPageLayout } from "#/components/legal/public-page-layout";

export const Route = createFileRoute("/privacy-policy")({
	component: PrivacyPolicyPage,
});

const LAST_UPDATED = "30 August 2026";
const CONTACT_EMAIL = "privacy@coursefisher.com";

function PrivacyPolicyPage() {
	return (
		<PublicPageLayout>
			<article className="prose prose-sm dark:prose-invert max-w-none">
				<h1>Privacy Policy</h1>
				<p className="text-muted-foreground">Last updated: {LAST_UPDATED}</p>

				<p>
					Coursefisher ("we", "us", "our") operates the Coursefisher online
					learning platform, including our website, admin/instructor dashboard,
					and mobile app (together, the "Service"). This policy explains what
					information we collect, how we use it, and the choices you have:
					including how to delete your account.
				</p>

				<h2>Information we collect</h2>
				<ul>
					<li>
						<strong>Account information</strong>, name, email address, phone
						number, profile photo, and password (stored as a salted hash, never
						in plain text) when you register or sign in, including via Google.
					</li>
					<li>
						<strong>Payment information</strong>, course purchases are
						processed by our payment partner, eSewa. We store the resulting
						transaction record (amount, status, reference id) but never your
						card, wallet, or banking credentials, which eSewa handles directly.
					</li>
					<li>
						<strong>Learning data</strong>, the courses you enrol in, your
						lesson progress, quiz results, certificates, reviews, and any
						content you post in course Q&A or forums.
					</li>
					<li>
						<strong>Instructor documents</strong>, identity and qualification
						documents uploaded during instructor onboarding, stored securely in
						private object storage and visible only to platform staff.
					</li>
					<li>
						<strong>Device and usage information</strong>, basic technical data
						such as IP address, device/browser type, and app version, used for
						security and diagnosing problems.
					</li>
				</ul>

				<h2>How we use your information</h2>
				<ul>
					<li>To create and maintain your account and provide the Service.</li>
					<li>To process payments, enrolments, and issue certificates.</li>
					<li>
						To send you transactional emails, verification, password resets,
						enrolment confirmations, and course announcements.
					</li>
					<li>To respond to support requests and enforce our policies.</li>
					<li>To keep the Service secure and prevent fraud or abuse.</li>
				</ul>

				<h2>Who we share it with</h2>
				<p>
					We do not sell your personal information. We share data only with:
				</p>
				<ul>
					<li>
						<strong>eSewa</strong>, to process course payments.
					</li>
					<li>
						<strong>Object storage (RustFS)</strong>, to host images, videos,
						and documents you or your instructor upload.
					</li>
					<li>
						<strong>Resend</strong>, to deliver transactional emails.
					</li>
					<li>
						<strong>Google</strong>, if you choose to sign in with Google.
					</li>
					<li>Law enforcement or regulators, only when legally required.</li>
				</ul>

				<h2>Data retention</h2>
				<p>
					We keep your account data for as long as your account is active.
					Financial records (transactions and enrolments) are retained even
					after a deletion request where required for accounting purposes, but
					with your personal details removed, see "Deleting your account"
					below.
				</p>

				<h2>Deleting your account</h2>
				<p>
					You can permanently delete your account and personal data at any time
					from the{" "}
					<Link to="/delete-account" className="underline">
						Delete my account
					</Link>{" "}
					page. If your account has no course purchases or enrolments, it is
					deleted outright. If it does, we immediately deactivate the account
					and remove your personal details (name, email, photo, phone number),
					while keeping anonymised transaction records only where needed for
					accounting and tax purposes.
				</p>

				<h2>Children's privacy</h2>
				<p>
					The Service is not directed at children under 13, and we do not
					knowingly collect personal information from them.
				</p>

				<h2>Your rights</h2>
				<p>
					You may access, correct, or delete your personal information at any
					time by signing in to your account or contacting us below.
				</p>

				<h2>Changes to this policy</h2>
				<p>
					We may update this policy from time to time. Material changes will be
					reflected by an updated "Last updated" date above.
				</p>

				<h2>Contact us</h2>
				<p>
					Questions about this policy or your data? Email us at{" "}
					<a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. For help with
					your account or a purchase, visit our{" "}
					<Link to="/support" className="underline">
						Support
					</Link>{" "}
					page.
				</p>
			</article>
		</PublicPageLayout>
	);
}
