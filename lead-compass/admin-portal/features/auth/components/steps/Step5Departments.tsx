import React, { useState } from 'react';
import type { SignupFormData } from '@/features/auth/types/signup.types';
import { Plus, X, ArrowLeft, Check, Building, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { signupStep5Schema } from '@/features/auth/validations/signup/step5.validation';
import { toSignupFieldErrors } from '@/features/auth/validations/signup/field-errors';
import { Heading2 } from '@/components/Headings/Heading2';
import { Input } from '@/components/ui/input';

interface Props {
  formData: SignupFormData;
  updateFormData: (patch: Partial<SignupFormData>) => void;
  onSuccess: () => void;
  onBack: () => void;
}

const DEFAULT_DEPARTMENTS = [
  'Sales',
  'Marketing',
  'Customer Support',
  'Operations',
  'Finance & Accounting',
  'Product & Engineering',
  'Human Resources',
];

export const Step5Departments: React.FC<Props> = ({ formData, updateFormData, onSuccess, onBack }) => {
  const [customInput, setCustomInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const toggleDept = (dept: string) => {
    const current = formData.departments || [];
    const exists = current.includes(dept);
    const updated = exists ? current.filter((d) => d !== dept) : [...current, dept];
    updateFormData({ departments: updated });
    if (updated.length) setErrors({});
  };

  const addCustomDept = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customInput.trim();
    if (!cleaned) return;
    const current = formData.departments || [];
    if (current.includes(cleaned)) {
      toast.error('Department already added');
      return;
    }
    updateFormData({ departments: [...current, cleaned] });
    setErrors({});
    setCustomInput('');
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    const result = signupStep5Schema.safeParse(formData);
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
          STEP 5 OF 8
        </div>
        <Heading2 text="Select your company departments" />
        <p className="text-sm text-slate-600 mt-1">Departments help organize lead routing, task assignments, and rep access.</p>
      </div>

      {errors.departments && <p className="text-sm text-red-600" role="alert">{errors.departments}</p>}

      <div className="space-y-5">
        <div>
          <label className="block text-xs font-bold uppercase text-slate-600 tracking-wider mb-3">
            Suggested Departments
          </label>
          <div className="flex flex-wrap gap-2.5">
            {DEFAULT_DEPARTMENTS.map((dept) => {
              const selected = (formData.departments || []).includes(dept);
              return (
                <button
                  type="button"
                  key={dept}
                  onClick={() => toggleDept(dept)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 flex items-center gap-2 border transform hover:-translate-y-0.5 active:scale-95 ${
                    selected
                      ? 'bg-primary border-emerald-300 text-primary-foreground '
                      : 'bg-emerald-50/70 border-slate-200 text-slate-700 hover:text-slate-900 hover:border-emerald-300 hover:bg-emerald-100'
                  }`}
                >
                  <div
                    className={`h-4.5 w-4.5 rounded-md flex items-center justify-center border transition-all ${
                      selected ? 'bg-white/20 border-transparent text-slate-900' : 'border-slate-300 bg-white'
                    }`}
                  >
                    {selected && <Check className="h-3 w-3 stroke-[3]" />}
                  </div>
                  {dept}
                </button>
              );
            })}
          </div>
        </div>

        {/* Add custom department box */}
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 space-y-2">
          <label className="block text-xs font-semibold text-slate-700">
            Need a custom department name?
          </label>
          <div className="flex gap-2">
            <Input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="Enter custom department (e.g. Enterprise Sales)"
              className="h-11 flex-1 rounded-xl bg-background"
            />
            <button
              type="button"
              onClick={addCustomDept}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm transition-all flex items-center gap-1.5 "
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>
        </div>

        {/* Selected Departments List */}
        {formData.departments && formData.departments.length > 0 && (
          <div className="pt-2">
            <label className="block text-xs font-bold uppercase text-slate-600 tracking-wider mb-2">
              Selected ({formData.departments.length})
            </label>
            <div className="flex flex-wrap gap-2">
              {formData.departments.map((dept) => (
                <span
                  key={dept}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-700 text-xs font-bold transition-all"
                >
                  <Building className="h-3 w-3 text-emerald-700" />
                  {dept}
                  <button
                    type="button"
                    onClick={() => toggleDept(dept)}
                    className="hover:text-red-400 focus:outline-none transition-colors ml-0.5"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}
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
          Continue
          <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </form>
  );
};
