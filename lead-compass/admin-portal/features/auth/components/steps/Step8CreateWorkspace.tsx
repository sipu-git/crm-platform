import React, { useState } from 'react';
import { Rocket, ArrowLeft, ShieldCheck, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { SignupFormData } from '@/features/auth/types/signup.types';
import { completeSignupApi } from '@/features/auth/apis/signup.api';
import { signupStep8Schema } from '@/features/auth/validations/signup/step8.validation';
import { Heading2 } from '@/components/Headings/Heading2';
import { Spinner } from '@/components/ui/spinner';
import { useQueryClient } from '@tanstack/react-query';
import { useAppDispatch } from '@/store/hooks';
import { setCurrentTenant } from '@/features/tenant/slice';
import { authKeys } from '@/features/auth/keys/auth.keys';
import type { AuthResult } from '@/features/auth/types/auth.types';
import { getWorkspaceHomePath } from '@/features/auth/utils/workspaces';

interface Props {
  formData: SignupFormData;
  resetWizard: () => void;
  onBack: () => void;
}

export default function ({ formData, resetWizard, onBack }: Props) {
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = signupStep8Schema.safeParse(formData);
    if (!validation.success) {
      toast.error(validation.error.issues[0]?.message || 'Please complete the required signup details');
      return;
    }

    setSubmitting(true);
    try {
      const res = await completeSignupApi({
        verificationToken: formData.verification_token,
        full_name: formData.full_name,
        email: formData.email,
        password: formData.password,
        tenant_name: formData.tenant_name,
        tenant_slug: formData.tenant_slug,
        industry: formData.industry,
        company_size: formData.company_size,
        website: formData.website,
        logo_url: formData.logo_url,
        location: formData.location,
        crm_goals: formData.crm_goals,
        departments: formData.departments,
        team_invites: formData.team_invites,
      });

      toast.success('Workspace created successfully! Welcome to Clearview CRM.');
      resetWizard();
      const targetSlug = res.tenantSlug || formData.tenant_slug;

      if (res.accessToken && res.user) {
        localStorage.setItem('crm.auth.token', res.accessToken);
        if (res.refreshToken) {
          localStorage.setItem('crm.auth.refresh_token', res.refreshToken);
        }
        localStorage.setItem('crm.auth.user', JSON.stringify(res.user));

        const authResult: AuthResult = {
          accessToken: res.accessToken,
          refreshToken: res.refreshToken,
          user: {
            id: res.user.id,
            name: res.user.name,
            email: res.user.email,
            role: res.user.role as AuthResult['user']['role'],
            tenantId: res.user.tenantId,
          },
          tenant: {
            tenant_key: res.user.tenantId,
            name: formData.tenant_name,
            slug: targetSlug,
          },
          permissions: res.permissions || [],
        };

        dispatch(setCurrentTenant({
          tenantKey: authResult.tenant.tenant_key,
          slug: targetSlug,
          name: formData.tenant_name,
        }));
        queryClient.setQueryData(authKeys.me, authResult);
        navigate(getWorkspaceHomePath(targetSlug), { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to create workspace';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleFinalSubmit} className="space-y-6 text-center">
      <div className="py-4">
        <div className="mx-auto w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-slate-900  border border-emerald-200 mb-4 animate-pulse">
          <Rocket className="h-8 w-8" />
        </div>
        <div className="text-emerald-700 font-bold text-xs tracking-widest uppercase mb-1">
          FINAL STEP 8 OF 8
        </div>
        <Heading2 text="You're ready to launch!" />
        <p className="text-sm text-slate-600 max-w-md mx-auto mt-2 leading-relaxed">
          Click <strong className="text-slate-900">Create Workspace</strong> below to initialize your database, seed custom pipeline stages, and launch your CRM workspace.
        </p>
      </div>

      <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-6 text-left space-y-3">
        <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
          <Sparkles className="h-4 w-4" />
          What happens next?
        </div>
        <ul className="text-xs text-slate-700 space-y-2.5">
          <li className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 text-emerald-700 flex-shrink-0" />
            Your isolated tenant database and default sales pipelines will be generated.
          </li>
          <li className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 text-emerald-700 flex-shrink-0" />
            Invitation emails will be dispatched to your invited team members.
          </li>
          <li className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 text-emerald-700 flex-shrink-0" />
            You'll be automatically logged in as Tenant Administrator at <strong className="font-mono text-emerald-700">app.leadcompass.com/{formData.tenant_slug}</strong>.
          </li>
        </ul>
      </div>

      <div className="pt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          disabled={submitting}
          className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 flex items-center gap-1.5 disabled:opacity-50 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <button
          type="submit"
          disabled={submitting}
          className="group border border-border/70 px-10 py-4 bg-primary text-primary-foreground font-extrabold rounded-xl text-base transition-colors flex items-center justify-center gap-2.5 disabled:opacity-50"
        >
          {submitting ? (
            <>
              <Spinner className="h-5 w-5" label="Creating workspace" />
              Creating Workspace...
            </>
          ) : (
            <>
              <Rocket className="h-5 w-5 group-hover:animate-bounce" />
              Create Workspace
            </>
          )}
        </button>
      </div>
    </form>
  );
};
