import React from 'react';
import type { SignupFormData } from '@/features/auth/types/signup.types';
import { Edit2, ArrowLeft, CheckCircle2, Building2, Users, Layers, ShieldCheck, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { signupStep7Schema } from '@/features/auth/validations/signup/step7.validation';
import { toSignupFieldErrors } from '@/features/auth/validations/signup/field-errors';
import { Heading2 } from '@/components/Headings/Heading2';

interface Props {
  formData: SignupFormData;
  goToStep: (step: number) => void;
  onSuccess: () => void;
  onBack: () => void;
}

export default function Step7Review({ formData, goToStep, onSuccess, onBack }: Props) {
  const [validationMessage, setValidationMessage] = useState('');
  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    const result = signupStep7Schema.safeParse(formData);
    if (!result.success) {
      const errors = toSignupFieldErrors(result.error);
      setValidationMessage(Object.values(errors)[0] || 'Review the required workspace details');
      return;
    }
    setValidationMessage('');
    onSuccess();
  };

  return (
    <form onSubmit={handleNext} className="space-y-6">
      <div>
        <div className="text-emerald-700 font-bold text-xs tracking-widest uppercase mb-1">
          STEP 7 OF 8
        </div>
        <div className="flex items-center justify-between">
          <Heading2 text="Review workspace details" />
          <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full border border-emerald-200 flex items-center gap-1 ">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" /> 100% Ready
          </span>
        </div>
        <p className="text-sm text-slate-600 mt-1">Double check your details before launching your workspace.</p>
      </div>

      <div className="space-y-4">
        {validationMessage && <p className="text-sm text-red-600" role="alert">{validationMessage}</p>}
        {/* Account Info */}
        <div className="bg-emerald-50/70 border border-slate-200 hover:border-emerald-300 rounded-2xl p-4.5 space-y-2.5 relative transition-all">
          <div className="flex justify-between items-center border-b border-slate-200 pb-2">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="h-4.5 w-4.5 text-emerald-700" />
              Admin Account Details
            </h4>
            <button
              type="button"
              onClick={() => goToStep(1)}
              className="text-xs text-emerald-700 hover:text-emerald-700 font-bold flex items-center gap-1 transition-colors hover:bg-emerald-50 px-2.5 py-1 rounded-lg"
            >
              <Edit2 className="h-3 w-3" /> Edit
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <div><span className="text-slate-600 block">Full Name:</span> <strong className="text-slate-900 text-sm">{formData.full_name}</strong></div>
            <div><span className="text-slate-600 block">Work Email:</span> <strong className="text-slate-900 text-sm">{formData.email}</strong></div>
            <div><span className="text-slate-600 block">Verification:</span> <span className="text-emerald-700 font-bold flex items-center gap-1 mt-0.5"><CheckCircle2 className="h-3.5 w-3.5" /> Verified</span></div>
          </div>
        </div>

        {/* Company & Workspace Info */}
        <div className="bg-emerald-50/70 border border-slate-200 hover:border-emerald-300 rounded-2xl p-4.5 space-y-2.5 relative transition-all">
          <div className="flex justify-between items-center border-b border-slate-200 pb-2">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="h-4.5 w-4.5 text-emerald-700" />
              Company Profile & Domain
            </h4>
            <button
              type="button"
              onClick={() => goToStep(3)}
              className="text-xs text-emerald-700 hover:text-emerald-700 font-bold flex items-center gap-1 transition-colors hover:bg-emerald-50 px-2.5 py-1 rounded-lg"
            >
              <Edit2 className="h-3 w-3" /> Edit
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div><span className="text-slate-600 block">Company Name:</span> <strong className="text-slate-900">{formData.tenant_name}</strong></div>
            <div><span className="text-slate-600 block">Workspace Slug:</span> <strong className="text-emerald-700 font-mono">app.leadcompass.com/{formData.tenant_slug}</strong></div>
            <div><span className="text-slate-600 block">Industry:</span> <span className="text-slate-700 font-medium">{formData.industry}</span></div>
            <div><span className="text-slate-600 block">Company Size:</span> <span className="text-slate-700 font-medium">{formData.company_size}</span></div>
            {formData.website && <div><span className="text-slate-600 block">Website:</span> <span className="text-slate-700">{formData.website}</span></div>}
            {formData.location && <div><span className="text-slate-600 block">HQ Location:</span> <span className="text-slate-700">{formData.location}</span></div>}
          </div>
        </div>

        {/* CRM Goals & Departments */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-emerald-50/70 border border-slate-200 hover:border-emerald-300 rounded-2xl p-4 space-y-2 transition-all">
            <div className="flex justify-between items-center border-b border-slate-200 pb-2">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Primary CRM Goals</h4>
              <button
                type="button"
                onClick={() => goToStep(4)}
                className="text-xs text-emerald-700 font-bold hover:underline"
              >
                Edit
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {(formData.crm_goals || []).map((g) => (
                <span key={g} className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs rounded-lg font-medium border border-slate-200">
                  {g}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-emerald-50/70 border border-slate-200 hover:border-emerald-300 rounded-2xl p-4 space-y-2 transition-all">
            <div className="flex justify-between items-center border-b border-slate-200 pb-2">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1">
                <Layers className="h-3.5 w-3.5 text-emerald-700" /> Departments
              </h4>
              <button
                type="button"
                onClick={() => goToStep(5)}
                className="text-xs text-emerald-700 font-bold hover:underline"
              >
                Edit
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {(formData.departments || []).map((d) => (
                <span key={d} className="px-2.5 py-1 bg-emerald-100 text-emerald-700 text-xs rounded-lg font-semibold border border-emerald-200">
                  {d}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Team Invites */}
        <div className="bg-emerald-50/70 border border-slate-200 hover:border-emerald-300 rounded-2xl p-4 space-y-2 transition-all">
          <div className="flex justify-between items-center border-b border-slate-200 pb-2">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Users className="h-4.5 w-4.5 text-emerald-700" />
              Pending Team Invitations ({formData.team_invites?.length || 0})
            </h4>
            <button
              type="button"
              onClick={() => goToStep(6)}
              className="text-xs text-emerald-700 hover:text-emerald-700 font-bold flex items-center gap-1 transition-colors hover:bg-emerald-50 px-2.5 py-1 rounded-lg"
            >
              <Edit2 className="h-3 w-3" /> Edit
            </button>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            {formData.team_invites && formData.team_invites.length > 0
              ? `${formData.team_invites.length} teammate email invitation(s) will be automatically sent when your workspace is initialized.`
              : 'No team members added yet. You can invite team members anytime from workspace settings.'}
          </p>
        </div>
      </div>

      <div className="pt-2 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <button
          type="submit"
          className="border border-border/70 px-8 py-3.5 bg-primary text-primary-foreground font-bold rounded-xl text-sm transition-colors flex items-center justify-center gap-2 group"
        >
          Continue to Launch
          <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </form>
  );
};
