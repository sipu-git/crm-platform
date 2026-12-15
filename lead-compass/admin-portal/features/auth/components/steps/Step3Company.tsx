import React, { useState, useEffect } from 'react';
import { Building2, Check, AlertCircle, ArrowLeft, Monitor, ChevronRight, Camera } from 'lucide-react';
import { SignupFormData } from '@/features/auth/types/signup.types';
import { checkSlugApi } from '@/features/auth/apis/signup.api';
import { signupStep3Schema } from '@/features/auth/validations/signup/step3.validation';
import { toSignupFieldErrors } from '@/features/auth/validations/signup/field-errors';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Heading2 } from '@/components/Headings/Heading2';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';

interface Props {
  formData: SignupFormData;
  updateFormData: (patch: Partial<SignupFormData>) => void;
  setManualSlug: (slug: string) => void;
  onSuccess: () => void;
  onBack: () => void;
}

export const Step3Company: React.FC<Props> = ({
  formData,
  updateFormData,
  setManualSlug,
  onSuccess,
  onBack,
}) => {
  const [slugChecking, setSlugChecking] = useState(false);
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [slugReason, setSlugReason] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});


  useEffect(() => {
    if (!formData.tenant_slug || formData.tenant_slug.length < 2) {
      setSlugAvailable(null);
      return;
    }

    const timer = setTimeout(async () => {
      setSlugChecking(true);
      try {
        const res = await checkSlugApi(formData.tenant_slug);
        setSlugAvailable(res.available);
        setSlugReason(res.reason || '');
      } catch (e: any) {
        setSlugAvailable(false);
        setSlugReason('Failed to check slug availability');
      } finally {
        setSlugChecking(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [formData.tenant_slug]);

  const validate = () => {
    const result = signupStep3Schema.safeParse(formData);
    const errs = result.success ? {} : toSignupFieldErrors(result.error);
    if (result.success && slugAvailable === false) {
      errs.tenant_slug = slugReason || 'Workspace URL slug is unavailable';
    }
    setErrors(errs);
    return result.success && slugAvailable !== false;
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSuccess();
  };

  return (
    <form onSubmit={handleNext} className="space-y-6">
      <div>
        <div className="text-emerald-700 font-bold text-xs tracking-widest uppercase mb-1">
          STEP 3 OF 8
        </div>
        <Heading2 text='Tell us about your company' />
        <p className="text-sm text-slate-600 mt-1">We'll customize your CRM workspace based on your business structure.</p>
      </div>

      <div className="space-y-4">
        {/* Company Name */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Company / Workspace Name</label>
          <div>
            <Input
              type="text"
              value={formData.tenant_name}
              onChange={(e) => updateFormData({ tenant_name: e.target.value })}
              placeholder="Enter company name (e.g. Acme Corp)"
              className="h-12 rounded-xl bg-background"
              aria-invalid={Boolean(errors.tenant_name)}
            />
          </div>
          {errors.tenant_name && <p className="text-xs text-red-400 mt-1">{errors.tenant_name}</p>}
        </div>

        {/* Workspace URL */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Workspace Domain URL</label>
          <div className="flex rounded-xl border border-slate-200 overflow-hidden focus-within:ring-2 focus-within:ring-emerald-500/20 focus-within:border-emerald-500 bg-white transition-all">
            <span className="bg-white text-slate-600 text-xs flex items-center px-3.5 border-r border-slate-200 font-mono select-none">
              app.leadcompass.com/
            </span>
            <Input
              type="text"
              value={formData.tenant_slug}
              onChange={(e) => setManualSlug(e.target.value)}
              placeholder="acme-corp"
              className="h-12 flex-1 rounded-none border-0 bg-transparent px-4 font-mono shadow-none focus-visible:ring-0"
              aria-invalid={Boolean(errors.tenant_slug)}
            />
            <div className="flex items-center pr-3.5">
              {slugChecking && <Spinner className="h-4 w-4 text-slate-600" label="Checking workspace address" />}
              {!slugChecking && slugAvailable === true && <Check className="h-4 w-4 text-emerald-700 font-bold" />}
              {!slugChecking && slugAvailable === false && <AlertCircle className="h-4 w-4 text-red-400" />}
            </div>
          </div>
          {slugAvailable === true && (
            <p className="text-xs text-emerald-700 font-medium mt-1.5 flex items-center gap-1">
              <Check className="h-3.5 w-3.5" /> URL slug <strong className="font-mono">{formData.tenant_slug}</strong> is available!
            </p>
          )}
          {errors.tenant_slug && (
            <p className="text-xs text-red-400 mt-1">{errors.tenant_slug}</p>
          )}
        </div>

        {/* Workspace Live Preview Mockup Card */}
        {formData.tenant_slug && (
          <div className="bg-white text-slate-900 rounded-xl p-3 text-xs border border-emerald-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Monitor className="h-4 w-4 text-emerald-700" />
              <span className="text-slate-600">Workspace Address:</span>
              <span className="font-mono text-emerald-700 font-semibold">
                https://app.leadcompass.com/<span className="underline">{formData.tenant_slug}</span>
              </span>
            </div>
            <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider border border-emerald-200">
              Live Preview
            </span>
          </div>
        )}

        {/* Industry & Company Size */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Industry</label>
            <Select value={formData.industry} onValueChange={(value) => updateFormData({ industry: value })}>
              <SelectTrigger className="h-12 rounded-xl bg-background px-4" aria-invalid={Boolean(errors.industry)}>
                <SelectValue placeholder="Select industry" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Technology">Technology &amp; Software</SelectItem>
                <SelectItem value="Real Estate">Real Estate</SelectItem>
                <SelectItem value="Financial Services">Financial Services</SelectItem>
                <SelectItem value="Healthcare">Healthcare &amp; Bio</SelectItem>
                <SelectItem value="E-Commerce">E-Commerce &amp; Retail</SelectItem>
                <SelectItem value="Consulting">Consulting &amp; Professional Services</SelectItem>
                <SelectItem value="Manufacturing">Manufacturing</SelectItem>
                <SelectItem value="Education">Education</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
            {errors.industry && <p className="mt-1 text-xs text-red-600" role="alert">{errors.industry}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Company Size</label>
            <Select value={formData.company_size} onValueChange={(value) => updateFormData({ company_size: value })}>
              <SelectTrigger className="h-12 rounded-xl bg-background" aria-invalid={Boolean(errors.company_size)}>
                <SelectValue placeholder="Select company size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1-10">1-10 employees</SelectItem>
                <SelectItem value="11-50">11-50 employees</SelectItem>
                <SelectItem value="51-200">51-200 employees</SelectItem>
                <SelectItem value="201-500">201-500 employees</SelectItem>
                <SelectItem value="500+">500+ employees</SelectItem>
              </SelectContent>
            </Select>
            {errors.company_size && <p className="mt-1 text-xs text-red-600" role="alert">{errors.company_size}</p>}
          </div>
        </div>

        {/* Website & Location */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Website (Optional)</label>
            <div>
              <Input
                type="text"
                value={formData.website}
                onChange={(e) => updateFormData({ website: e.target.value })}
                placeholder="https://acme.com"
                className="h-12 rounded-xl bg-background"
                aria-invalid={Boolean(errors.website)}
              />
            </div>
            {errors.website && <p className="mt-1 text-xs text-red-600" role="alert">{errors.website}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Location / HQ (Optional)</label>
            <div>
              <Input
                type="text"
                value={formData.location}
                onChange={(e) => updateFormData({ location: e.target.value })}
                placeholder="San Francisco, CA"
                className="h-12 rounded-xl bg-background"
              />
            </div>
          </div>
        </div>  
      </div>

      {/* Footer Navigation */}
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
