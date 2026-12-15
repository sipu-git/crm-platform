import React from 'react';
import type { SignupFormData } from '@/features/auth/types/signup.types';
import { Target, Check, ArrowLeft, Users, TrendingUp, Receipt, Mail, BarChart3, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { signupStep4Schema } from '@/features/auth/validations/signup/step4.validation';
import { toSignupFieldErrors } from '@/features/auth/validations/signup/field-errors';
import { Button } from '@/components/ui/button';
import { Heading2 } from '@/components/Headings/Heading2';

interface Props {
  formData: SignupFormData;
  updateFormData: (patch: Partial<SignupFormData>) => void;
  onSuccess: () => void;
  onBack: () => void;
}

const GOALS_OPTIONS = [
  {
    id: 'Lead Management',
    label: 'Lead Capture & Tracking',
    desc: 'Manage incoming leads, sources, and status updates',
    icon: Target,
    color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  },
  {
    id: 'Sales Pipeline',
    label: 'Sales Deals & Pipelines',
    desc: 'Track deals through custom visual pipeline stages',
    icon: TrendingUp,
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    id: 'Invoicing',
    label: 'Invoicing & Payments',
    desc: 'Generate quotes, send invoices, and track buyer billing',
    icon: Receipt,
    color: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  },
  {
    id: 'Team Collaboration',
    label: 'Team & Project Management',
    desc: 'Assign tasks, manage rep activities, and track projects',
    icon: Users,
    color: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
  },
  {
    id: 'Email Automation',
    label: 'Email Integration & Outreach',
    desc: 'Connect Google/SMTP email accounts for team messaging',
    icon: Mail,
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    id: 'Reporting & Analytics',
    label: 'Reports & Revenue Analytics',
    desc: 'Gain real-time insights on sales performance and conversion',
    icon: BarChart3,
    color: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
  },
];

export const Step4CrmSetup: React.FC<Props> = ({ formData, updateFormData, onSuccess, onBack }) => {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const toggleGoal = (goalId: string) => {
    const current = formData.crm_goals || [];
    const exists = current.includes(goalId);
    const updated = exists ? current.filter((g) => g !== goalId) : [...current, goalId];
    updateFormData({ crm_goals: updated });
    if (updated.length) setErrors({});
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    const result = signupStep4Schema.safeParse(formData);
    if (!result.success) {
      setErrors(toSignupFieldErrors(result.error));
      return;
    }
    setErrors({});
    onSuccess();
  };

  return (
    <form onSubmit={handleNext} className="space-y-6">
      <div>
        <div className="text-emerald-700 font-bold text-xs tracking-widest uppercase mb-1">
          STEP 4 OF 8
        </div>
        <Heading2 text="What are your primary CRM goals?" />
        <p className="text-sm text-slate-600 mt-1">Select all that apply. We'll optimize your workspace navigation accordingly.</p>
      </div>

      {errors.crm_goals && <p className="text-sm text-red-600" role="alert">{errors.crm_goals}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {GOALS_OPTIONS.map((item) => {
          const selected = (formData.crm_goals || []).includes(item.id);
          const IconComp = item.icon;
          return (
            <div
              key={item.id}
              onClick={() => toggleGoal(item.id)}
              className={`cursor-pointer rounded-2xl border p-4 transition-all duration-300 transform hover:-translate-y-0.5 ${
                selected
                  ? 'bg-muted border-emerald-500 ring-2 ring-emerald-500/20 '
                  : 'bg-emerald-50/70 border-slate-200 hover:border-emerald-300 hover:bg-emerald-100'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2.5 rounded-xl border ${item.color} flex-shrink-0`}>
                  <IconComp className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-slate-900 truncate">{item.label}</h4>
                    <div
                      className={`h-5 w-5 rounded-md flex items-center justify-center border transition-all flex-shrink-0 ml-2 ${
                        selected ? 'bg-emerald-600 border-emerald-500 text-white scale-105' : 'border-slate-200 bg-white'
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            </div>
          );
        })}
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

         <Button
          type="submit"
          className="border border-border/70 p-3.5 bg-primary text-primary-foreground font-bold rounded-xl text-sm transition-colors flex items-center justify-center gap-2 group disabled:opacity-50"
        >
          Continue
          <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Button>
      </div>
    </form>
  );
};
