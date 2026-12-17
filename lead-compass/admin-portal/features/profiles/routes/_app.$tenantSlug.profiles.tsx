import { lazy, Suspense, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useProfile, useProfileMutation } from "@/features/profiles/hooks/useProfile";
import type { UpdateProfilePayload } from "@/features/profiles/types";
import { PersonalInformationSection } from "@/features/profiles/components/PersonalInformationSection";
import { ProfileHeader } from "@/features/profiles/components/ProfileHeader";
import { DeferredProfileSection } from "@/features/profiles/components/DeferredProfileSection";
import { ProfileSectionSkeleton } from "@/features/profiles/components/ProfileSectionSkeleton";
import { useAuthPayload } from "@/features/auth/hooks/useAuthPayload";
import { PageHeader } from "@/components/ui-kit";

const TENANT_EDIT_ROLES = ["OWNER", "ADMIN"];
const CompanyDetailsSection = lazy(() =>
    import("@/features/profiles/components/CompanyDetailsSection").then((module) => ({
        default: module.CompanyDetailsSection,
    })),
);
const DangerZone = lazy(() =>
    import("@/features/profiles/components/DangerZone").then((module) => ({
        default: module.DangerZone,
    })),
);
const DeleteAccountModal = lazy(() =>
    import("@/features/profiles/components/DeleteAccountModal").then((module) => ({
        default: module.DeleteAccountModal,
    })),
);

function formDataToPayload<T>(form: HTMLFormElement): T {
    const entries = Array.from(new FormData(form).entries()).map(([key, value]) => [
        key,
        typeof value === "string" ? value.trim() : "",
    ]);
    return Object.fromEntries(entries) as T;
}

export default function ProfilePage() {
    const navigate = useNavigate();
    const auth = useAuthPayload();
    const isClient = auth?.user.role === "CLIENT";
    const { data: profile, isLoading, isError } = useProfile();
    const {
        update: updateProfile,
        delete: deleteProfile,
        uploadPicture,
        uploadLogo,
    } = useProfileMutation();
    const [editingPersonal, setEditingPersonal] = useState(false);
    const [editingCompany, setEditingCompany] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);

    if (isError) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
                <p
                    role="alert"
                    className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
                >
                    Could not load your profile. Please refresh and try again.
                </p>
            </div>
        );
    }

    if (isLoading || !profile) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
                <div className="mb-8 space-y-2">
                    <div className="h-8 w-48 animate-pulse rounded bg-muted" />
                    <div className="h-4 w-72 max-w-full animate-pulse rounded bg-muted" />
                </div>
                <div className="grid items-start gap-6 lg:grid-cols-[minmax(15rem,0.72fr)_minmax(0,1.7fr)]">
                    <div className="h-72 animate-pulse rounded-2xl border border-border bg-card" />
                    <div className="space-y-6">
                        <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
                        <ProfileSectionSkeleton kind="company" />
                    </div>
                </div>
            </div>
        );
    }

    const canEditCompany = TENANT_EDIT_ROLES.includes(profile.user.role);

    async function saveSection(
        event: FormEvent<HTMLFormElement>,
        successMessage: string,
        errorMessage: string,
        onDone: () => void,
    ) {
        event.preventDefault();
        const payload = formDataToPayload<UpdateProfilePayload>(event.currentTarget);
        try {
            await updateProfile.mutateAsync(payload);
            toast.success(successMessage);
            onDone();
        } catch {
            toast.error(errorMessage);
        }
    }

    async function handleDeleteAccount(confirmEmail: string) {
        try {
            await deleteProfile.mutateAsync({ confirm_email: confirmEmail });
            toast.success("Account deleted");
            setDeleteModalOpen(false);
        } catch {
            toast.error("Could not delete account");
        }
    }

    async function handlePictureUpload(file: File) {
        try {
            await uploadPicture.mutateAsync(file);
            toast.success("Profile picture updated");
        } catch {
            toast.error("Failed to upload profile picture");
        }
    }

    async function handleLogoUpload(file: File) {
        try {
            await uploadLogo.mutateAsync(file);
            toast.success("Company logo updated");
        } catch {
            toast.error("Failed to upload company logo");
        }
    }

    function openDeleteAccount() {
        setDeleteModalOpen(true);
    }

    return (
        <>
            <PageHeader
                title="Profile settings"
                description="Manage your personal information and workspace details."
            />
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">

                <div className="grid items-start gap-6 lg:grid-cols-[minmax(15rem,0.72fr)_minmax(0,1.7fr)] lg:gap-8">
                    <ProfileHeader
                        profile={profile}
                        isUploadPending={uploadPicture.isPending}
                        onUpload={handlePictureUpload}
                    />
                    <main className="min-w-0 space-y-6">
                        <PersonalInformationSection
                            profile={profile}
                            editing={editingPersonal}
                            isPending={updateProfile.isPending}
                            onEditingChange={setEditingPersonal}
                            onResetPassword={() => navigate("/reset-password")}
                            onSubmit={(event) =>
                                saveSection(
                                    event,
                                    "Personal details updated",
                                    "Could not update your details",
                                    () => setEditingPersonal(false),
                                )
                            }
                        />
                        {!isClient && (
                            <DeferredProfileSection fallback={<ProfileSectionSkeleton kind="company" />}>
                                <Suspense fallback={<ProfileSectionSkeleton kind="company" />}>
                                    <CompanyDetailsSection
                                        profile={profile}
                                        canEdit={canEditCompany}
                                        editing={editingCompany}
                                        isPending={updateProfile.isPending}
                                        isLogoUploadPending={uploadLogo.isPending}
                                        onEditingChange={setEditingCompany}
                                        onUploadLogo={handleLogoUpload}
                                        onSubmit={(event) =>
                                            saveSection(
                                                event,
                                                "Company details updated",
                                                "Could not update company details",
                                                () => setEditingCompany(false),
                                            )
                                        }
                                    />
                                </Suspense>
                            </DeferredProfileSection>
                        )}
                        <DeferredProfileSection fallback={<ProfileSectionSkeleton kind="danger" />}>
                            <Suspense fallback={<ProfileSectionSkeleton kind="danger" />}>
                                <DangerZone onDeleteAccount={openDeleteAccount} />
                            </Suspense>
                        </DeferredProfileSection>
                    </main>
                </div>
            </div>
            {deleteModalOpen && (
                <Suspense
                    fallback={
                        <div
                            role="status"
                            aria-label="Loading account deletion dialog"
                            className="fixed inset-0 z-[100] grid place-items-center bg-black/50 px-4 backdrop-blur-sm"
                        >
                            <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-5 py-4 text-sm font-medium">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Loading account actions…
                            </div>
                        </div>
                    }
                >
                    <DeleteAccountModal
                        open={deleteModalOpen}
                        onOpenChange={setDeleteModalOpen}
                        userEmail={profile.user.email}
                        isPending={deleteProfile.isPending}
                        onConfirm={handleDeleteAccount}
                    />
                </Suspense>
            )}
        </>
    );
}
