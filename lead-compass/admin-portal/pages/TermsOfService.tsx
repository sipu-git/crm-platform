interface TermsOfServiceContentProps {
    showTitle?: boolean;
}

export function TermsOfServiceContent({ showTitle = true }: TermsOfServiceContentProps) {
    return (
        <div className="space-y-6 text-foreground">
                {showTitle && <h1 className="mb-2 text-3xl font-bold">Terms of Service</h1>}

                <p className="mb-8 text-sm text-gray-500">
                    Last updated: September 22, 2026
                </p>

                <section className="mb-8">
                    <h2 className="mb-3 text-2xl font-semibold">1. Acceptance</h2>
                    <p>
                        By accessing or using ClearView CRM, you agree to these Terms of
                        Service. If you do not agree with these terms, you should not use
                        the service.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="mb-3 text-2xl font-semibold">2. Use of the Service</h2>
                    <p>
                        ClearView CRM provides tools for managing customers, leads, deals,
                        communications, calendars, and related business information.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="mb-3 text-2xl font-semibold">
                        3. Google Integrations
                    </h2>
                    <p>
                        Users may connect Google services such as Gmail and Google Calendar
                        to ClearView CRM. By connecting a Google account, the user
                        authorizes ClearView CRM to access the services and data covered by
                        the permissions displayed during Google's authorization process.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="mb-3 text-2xl font-semibold">
                        4. User Responsibilities
                    </h2>
                    <p>
                        Users are responsible for maintaining the security of their
                        accounts and for ensuring that they have appropriate authorization
                        to access and process information entered into the platform.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="mb-3 text-2xl font-semibold">
                        5. Prohibited Activities
                    </h2>
                    <p>
                        Users must not use ClearView CRM for unlawful activities,
                        unauthorized access, abuse of third-party services, distribution
                        of malicious content, or activities that violate applicable laws
                        or regulations.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="mb-3 text-2xl font-semibold">
                        6. Third-Party Services
                    </h2>
                    <p>
                        Certain features depend on third-party services, including Google
                        APIs. The availability and operation of those services may be
                        subject to the applicable third-party terms and policies.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="mb-3 text-2xl font-semibold">
                        7. Service Availability
                    </h2>
                    <p>
                        We may modify, suspend, or discontinue portions of the service when
                        necessary for maintenance, security, legal requirements, or
                        product development.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="mb-3 text-2xl font-semibold">8. Termination</h2>
                    <p>
                        Access to the service may be suspended or terminated if a user
                        violates these terms or uses the platform in a manner that creates
                        security, legal, or operational risks.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="mb-3 text-2xl font-semibold">9. Contact</h2>
                    <p>
                        Questions regarding these Terms of Service can be sent to:
                    </p>

                    <p className="mt-2">
                        <a
                            href="mailto:sipusagar982@gmail.com"
                            className="text-emerald-600 underline"
                        >
                            sipusagar982@gmail.com
                        </a>
                    </p>
                </section>
        </div>
    )
}

export default function TermsOfService() {
    return (
        <main className="min-h-screen bg-background px-6 py-12">
            <article className="mx-auto max-w-4xl">
                <TermsOfServiceContent />
            </article>
        </main>
    );
}
