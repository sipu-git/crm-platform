interface PrivacyPolicyContentProps {
    showTitle?: boolean;
}

export function PrivacyPolicyContent({ showTitle = true }: PrivacyPolicyContentProps) {
    return (
        <div className="space-y-6 text-foreground">
                {showTitle && <h1 className="mb-2 text-3xl font-bold">Privacy Policy</h1>}

                <p className="mb-8 text-sm text-gray-500">
                    Last updated: September 22, 2026
                </p>

                <section className="mb-8">
                    <h2 className="mb-3 text-2xl font-semibold">1. Introduction</h2>
                    <p>
                        ClearView CRM is a customer relationship management platform that
                        helps businesses manage customers, leads, deals, communications,
                        calendars, and related business activities.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="mb-3 text-2xl font-semibold">
                        2. Information We Collect
                    </h2>
                    <p>
                        We may collect account information, contact information, business
                        data, CRM records, and information that you choose to connect to
                        the platform through third-party services.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="mb-3 text-2xl font-semibold">
                        3. Google Account, Gmail and Calendar Data
                    </h2>
                    <p className="mb-4">
                        ClearView CRM may allow users to connect their Google Account,
                        Gmail, and Google Calendar through Google's OAuth authorization
                        process.
                    </p>

                    <p className="mb-4">
                        Depending on the permissions granted by the user, ClearView CRM
                        may access Gmail messages and related mailbox information and may
                        send or manage email on behalf of the connected Google Account.
                    </p>

                    <p>
                        ClearView CRM may also access calendar information and create or
                        manage calendar events when the user has granted the required
                        permissions.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="mb-3 text-2xl font-semibold">
                        4. How We Use Information
                    </h2>
                    <p>
                        Information accessed through Google services is used to provide
                        CRM functionality requested by the user, including email
                        communication, calendar management, customer relationship
                        management, and related business workflows.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="mb-3 text-2xl font-semibold">
                        5. Google User Data
                    </h2>
                    <p>
                        We do not sell Google user data. Google user data is used only to
                        provide the functionality requested by the user and is handled in
                        accordance with applicable Google API policies.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="mb-3 text-2xl font-semibold">
                        6. Data Security
                    </h2>
                    <p>
                        We use reasonable technical and organizational measures to protect
                        account information, authentication credentials, OAuth tokens, and
                        other data processed by the platform.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="mb-3 text-2xl font-semibold">
                        7. Third-Party Services
                    </h2>
                    <p>
                        ClearView CRM may use third-party services such as Google APIs and
                        cloud infrastructure providers to provide platform functionality.
                        Information shared with these services is handled according to
                        their applicable policies and the permissions granted by the user.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="mb-3 text-2xl font-semibold">
                        8. Disconnecting Google Services
                    </h2>
                    <p>
                        Users can disconnect their Google Account from ClearView CRM.
                        Disconnecting an account prevents ClearView CRM from continuing to
                        access the connected Google services through the application's
                        authorization.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="mb-3 text-2xl font-semibold">
                        9. Data Retention and Deletion
                    </h2>
                    <p>
                        We retain information only for as long as reasonably necessary to
                        provide the requested services, comply with legal obligations, and
                        maintain legitimate business records. Users may contact us to
                        request deletion of applicable personal information.
                    </p>
                </section>

                <section>
                    <h2 className="mb-3 text-2xl font-semibold">10. Contact</h2>
                    <p>
                        If you have questions about this Privacy Policy or your data,
                        contact us at:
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

export default function PrivacyPolicy() {
    return (
        <main className="min-h-screen bg-background px-6 py-12">
            <article className="mx-auto max-w-4xl">
                <PrivacyPolicyContent />
            </article>
        </main>
    );
}
