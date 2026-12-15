import React, { useState, useEffect } from 'react';
import { KeyRound, ArrowLeft, RefreshCw, Mail, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { SignupFormData } from '@/features/auth/types/signup.types';
import { sendSignupOtpApi, verifySignupOtpApi } from '@/features/auth/apis/signup.api';
import { signupStep2Schema } from '@/features/auth/validations/signup/step2.validation';
import { toSignupFieldErrors } from '@/features/auth/validations/signup/field-errors';
import { Button } from '@/components/ui/button';
import { Heading2 } from '@/components/Headings/Heading2';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

interface Props {
  formData: SignupFormData;
  updateFormData: (patch: Partial<SignupFormData>) => void;
  onSuccess: () => void;
  onBack: () => void;
}

export const Step2EmailOtp: React.FC<Props> = ({ formData, updateFormData, onSuccess, onBack }) => {
  const [otp, setOtp] = useState(formData.otp || '');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    let timer: any;
    if (countdown > 0) {
      timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const handleResend = async () => {
    if (countdown > 0 || resending) return;
    setResending(true);
    try {
      await sendSignupOtpApi(formData.email);
      toast.success('A new verification code has been sent to your inbox!');
      setCountdown(60);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to resend code');
    } finally {
      setResending(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = signupStep2Schema.safeParse({ email: formData.email, otp });
    if (!validation.success) {
      setErrors(toSignupFieldErrors(validation.error));
      return;
    }
    setErrors({});

    setLoading(true);
    try {
      const res = await verifySignupOtpApi(formData.email, otp);
      updateFormData({
        otp,
        is_email_verified: true,
        verification_token: res.verificationToken,
      });
      toast.success('Email verified successfully!');
      onSuccess();
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleVerify} className="space-y-6">
      <div>
        <div className="text-emerald-700 font-bold text-xs tracking-widest uppercase mb-1">
          STEP 2 OF 8
        </div>
        <Heading2 text='Verify your email address' />
        <p className="text-sm text-slate-600 mt-1">
          We sent a 6-digit verification code to <span className="font-semibold text-slate-700">{formData.email}</span>.
        </p>
        {errors.email && <p className="mt-1 text-xs text-red-600" role="alert">{errors.email}</p>}
      </div>

      <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-6 text-center space-y-5">
        <div className="mx-auto w-14 h-14 bg-primary rounded-2xl flex items-center justify-center text-slate-900  border border-emerald-200">
          <KeyRound className="h-7 w-7" />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-slate-600 tracking-wider mb-3">
            Enter 6-Digit Code
          </label>
          <Input
            type="text"
            maxLength={6}
            value={otp}
            onChange={(e) => {
              setOtp(e.target.value.replace(/\D/g, ''));
              setErrors((current) => ({ ...current, otp: '' }));
            }}
            placeholder="123456"
            className="mx-auto h-12 w-56 rounded-xl bg-background text-center font-mono text-2xl font-semibold tracking-[0.3em]"
            aria-invalid={Boolean(errors.otp)}
          />
          {errors.otp && <p className="mt-2 text-xs text-red-600" role="alert">{errors.otp}</p>}
        </div>

        <div className="text-xs text-slate-600 flex items-center justify-center gap-1.5 pt-1">
          <Mail className="h-3.5 w-3.5 text-slate-500" />
          Didn't receive the email?{' '}
          {countdown > 0 ? (
            <span className="text-emerald-700 font-semibold">Resend code in {countdown}s</span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="text-emerald-700 font-bold hover:text-emerald-700 flex items-center gap-1 transition-colors"
            >
              {resending ? <Spinner className="h-3.5 w-3.5" label="Resending code" /> : <RefreshCw className="h-3.5 w-3.5" />}
              Resend Code Now
            </button>
          )}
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

        <Button
          type="submit"
          disabled={loading}
          className="border border-border/70 p-3.5 bg-primary text-primary-foreground font-bold rounded-xl text-sm transition-colors flex items-center justify-center gap-2 group disabled:opacity-50"
        >
          {loading ? (
            <>
              <Spinner className="h-4 w-4" label="Verifying email" />
              Verifying...
            </>
          ) : (
            <>
              Continue
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </Button>
      </div>
    </form>
  );
};
