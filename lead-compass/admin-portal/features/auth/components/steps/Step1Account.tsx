import React, { lazy, Suspense, useState } from 'react';
import { sendSignupOtpApi } from '@/features/auth/apis/signup.api';
import type { SignupFormData } from '@/features/auth/types/signup.types';
import { Eye, EyeOff, Users, ChevronRight, AlertTriangle, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { signupStep1Schema } from '@/features/auth/validations/signup/step1.validation';
import { toSignupFieldErrors } from '@/features/auth/validations/signup/field-errors';
import { Button } from '@/components/ui/button';
import { Heading2 } from '@/components/Headings/Heading2';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Checkbox } from '@/components/ui/checkbox';
import type { SignupPolicy } from '../PolicyDialog';

const PolicyDialog = lazy(() => import('../PolicyDialog'));

interface Props {
  formData: SignupFormData;
  updateFormData: (patch: Partial<SignupFormData>) => void;
  onSuccess: () => void;
}

export const Step1Account: React.FC<Props> = ({ formData, updateFormData, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [accountExistsError, setAccountExistsError] = useState<string | null>(null);
  const [activePolicy, setActivePolicy] = useState<SignupPolicy | null>(null);

  const validate = () => {
    const result = signupStep1Schema.safeParse(formData);
    const nextErrors = result.success ? {} : toSignupFieldErrors(result.error, { terms_accepted: 'terms' });
    setErrors(nextErrors);
    return result.success;
  };

  const handleNext = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setAccountExistsError(null);
    try {
      await sendSignupOtpApi(formData.email);
      toast.success('Verification code sent to your email!');
      onSuccess();
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to send OTP';
      if (msg.toLowerCase().includes('already') || msg.toLowerCase().includes('exist') || err.response?.status === 409) {
        setAccountExistsError(msg);
        toast.error('An account with this email already exists. Please sign in.');
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleNext} className="space-y-6">
      {/* Step Header */}
      <div>
        <div className="text-emerald-700 font-bold text-xs tracking-widest uppercase mb-1">
          STEP 1 OF 8
        </div>
        <Heading2 text='Create your admin account' />
      </div>

      {/* Already Have Account Wrapped Header Banner */}
      <div className="bg-muted border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs ">
        <div className="flex items-center gap-2.5 text-slate-700">
          <div className="p-2 bg-emerald-100 rounded-xl text-emerald-700 flex-shrink-0">
            <Users className="h-4 w-4" />
          </div>
          <div>
            <span className="font-bold text-slate-900 block">Already registered your workspace?</span>
            <span className="text-slate-600 text-[11px]">Sign in directly to access your tenant dashboard.</span>
          </div>
        </div>
        <Link
          to="/login"
          className="px-4 py-2 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 text-emerald-700 hover:text-slate-900 font-bold rounded-xl text-xs transition-all flex items-center gap-1.5 flex-shrink-0"
        >
          Sign In Here <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Account Exists Validation Alert Banner */}
      {accountExistsError && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200 space-y-3 ">
          <div className="flex items-center gap-2 font-bold text-amber-300 text-sm">
            <AlertTriangle className="h-5 w-5 text-amber-400 flex-shrink-0" />
            Account Already Exists
          </div>
          <p className="text-slate-700 leading-relaxed">
            An account with the email <strong className="text-slate-900 font-mono">{formData.email}</strong> is already registered. If this is your account, please sign in.
          </p>
          <div className="pt-1">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-bold rounded-xl text-xs  transition-all"
            >
              Sign In to Your Workspace →
            </Link>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {/* Full Name */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
          <div>
            <Input
              type="text"
              value={formData.full_name}
              onChange={(e) => updateFormData({ full_name: e.target.value })}
              placeholder="Enter your full name (e.g. John Doe)"
              className="h-12 rounded-xl bg-background"
              aria-invalid={Boolean(errors.full_name)}
            />
          </div>
          {errors.full_name && <p className="text-xs text-red-400 mt-1">{errors.full_name}</p>}
        </div>

        {/* Work Email */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Work Email</label>
          <div>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => updateFormData({ email: e.target.value })}
              placeholder="Enter your work email (e.g. john@company.com)"
              className="h-12 rounded-xl bg-background"
              aria-invalid={Boolean(errors.email)}
            />
          </div>
          {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
        </div>

        {/* Password & Confirm Password */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={(e) => updateFormData({ password: e.target.value })}
                placeholder="Create a strong password"
                className="h-12 rounded-xl bg-background pr-11"
                aria-invalid={Boolean(errors.password)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-slate-600 hover:text-slate-700 focus:outline-none"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Confirm Password</label>
            <div className="relative">
              <Input
                type={showConfirmPassword ? 'text' : 'password'}
                value={formData.confirm_password}
                onChange={(e) => updateFormData({ confirm_password: e.target.value })}
                placeholder="Confirm your password"
                className="h-12 rounded-xl bg-background pr-11"
                aria-invalid={Boolean(errors.confirm_password)}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3.5 top-3.5 text-slate-600 hover:text-slate-700 focus:outline-none"
              >
                {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {errors.confirm_password && <p className="text-xs text-red-400 mt-1">{errors.confirm_password}</p>}
          </div>
        </div>

        <p className="text-xs text-slate-500">
          Use at least 8 characters with a mix of letters, numbers and symbols.
        </p>

        {/* Checkbox Terms */}
        <div className="flex items-start gap-3 pt-2">
          <Checkbox
            id="terms"
            checked={formData.terms_accepted}
            onCheckedChange={(checked) => updateFormData({ terms_accepted: checked === true })}
            className="mt-0.5 h-5 w-5"
          />
          <p className="text-xs text-slate-700 leading-relaxed">
            <label htmlFor="terms" className="cursor-pointer select-none">I agree to the </label>
            <button type="button" onClick={() => setActivePolicy('terms')} className="font-semibold text-emerald-700 underline underline-offset-2">
              Terms of Service
            </button>{' '}and{' '}
            <button type="button" onClick={() => setActivePolicy('privacy')} className="font-semibold text-emerald-700 underline underline-offset-2">
              Privacy Policy
            </button>. Setting up workspace administrator privileges.
          </p>
        </div>
        {errors.terms && <p className="text-xs text-red-400">{errors.terms}</p>}
      </div>

      {/* Action Footer */}
      <div className="pt-4 flex items-center justify-between">
        <Link
          to="/login"
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1 transition-colors"
        >
          Already have an account? <span className="text-emerald-700 hover:underline">Sign In</span>
        </Link>

        <Button
          type="submit"
          disabled={loading}
          className="border border-border/70 p-3.5 bg-primary text-primary-foreground font-bold rounded-xl text-sm transition-colors flex items-center justify-center gap-2 group disabled:opacity-50"
        >
          {loading ? (
            <>
              <Spinner className="h-4 w-4" label="Sending verification code" />
              Sending Code...
            </>
          ) : (
            <>
              Continue
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </Button>
      </div>

      {activePolicy && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-[120] grid place-items-center bg-black/50" role="status">
              <Spinner className="h-6 w-6 text-white" label="Loading policy" />
            </div>
          }
        >
          <PolicyDialog
            policy={activePolicy}
            open
            onOpenChange={(open) => { if (!open) setActivePolicy(null); }}
            onAcknowledge={() => setActivePolicy(null)}
          />
        </Suspense>
      )}
    </form>
  );
};
