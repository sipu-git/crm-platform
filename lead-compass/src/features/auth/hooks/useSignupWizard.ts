import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import type { SignupFormData } from '../types/signup.types';

const STORAGE_KEY = 'crm_signup_wizard_state';
export const SIGNUP_STEP_PATHS = [
  'basic-info',
  'email-verify',
  'company-details',
  'goals',
  'departments',
  'team',
  'review',
  'create-workspace',
] as const;

function parseStepPath(segment?: string) {
  const index = SIGNUP_STEP_PATHS.indexOf(segment as (typeof SIGNUP_STEP_PATHS)[number]);
  return index === -1 ? null : index + 1;
}

function signupPath(step: number) {
  return `/create-account/${SIGNUP_STEP_PATHS[step - 1]}`;
}

const initialFormData: SignupFormData = {
  full_name: '',
  email: '',
  password: '',
  confirm_password: '',
  terms_accepted: false,

  otp: '',
  is_email_verified: false,
  verification_token: '',

  tenant_name: '',
  tenant_slug: '',
  industry: 'Technology',
  company_size: '1-10',
  location: '',
  website: '',

  crm_goals: ['Lead Management', 'Sales Pipeline'],

  departments: ['Sales', 'Marketing', 'Customer Support'],

  team_invites: [],
};

export function useSignupWizard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { step: stepSegment } = useParams<{ step?: string }>();
  const requestedStep = parseStepPath(stepSegment);
  const previousSegment = useRef(stepSegment);
  const [currentStep, setCurrentStep] = useState<number>(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { currentStep?: number };
        const savedStep = Math.min(8, Math.max(1, Number(parsed.currentStep) || 1));
        return requestedStep ? Math.min(requestedStep, savedStep) : savedStep;
      }
    } catch (e) {
      console.error('Failed to parse wizard step:', e);
    }
    return 1;
  });

  const [formData, setFormData] = useState<SignupFormData>(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...initialFormData, ...(parsed.formData || {}) };
      }
    } catch (e) {
      console.error('Failed to parse wizard data:', e);
    }
    return initialFormData;
  });

  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);

  useEffect(() => {
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ currentStep, formData })
      );
    } catch (e) {
      console.error('Failed to save wizard state:', e);
    }
  }, [currentStep, formData]);

  useEffect(() => {
    const routeChanged = previousSegment.current !== stepSegment;
    if (routeChanged) {
      previousSegment.current = stepSegment;
      if (requestedStep && requestedStep <= currentStep) {
        setCurrentStep(requestedStep);
        return;
      }
    }

    const canonicalPath = signupPath(currentStep);
    if (location.pathname !== canonicalPath) navigate(canonicalPath, { replace: true });
  }, [currentStep, location.pathname, navigate, requestedStep, stepSegment]);

  const updateFormData = (patch: Partial<SignupFormData>) => {
    setFormData((prev) => {
      const updated = { ...prev, ...patch };

      // Auto-generate slug if tenant_name changed and slug hasn't been manually touched
      if (patch.tenant_name !== undefined && !isSlugManuallyEdited) {
        const generatedSlug = patch.tenant_name
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-');
        updated.tenant_slug = generatedSlug;
      }

      return updated;
    });
  };

  const setManualSlug = (slug: string) => {
    setIsSlugManuallyEdited(true);
    const cleaned = slug.toLowerCase().replace(/[^a-z0-9-]/g, '');
    updateFormData({ tenant_slug: cleaned });
  };

  const nextStep = () => {
    const next = Math.min(8, currentStep + 1);
    setCurrentStep(next);
    if (next !== currentStep) navigate(signupPath(next));
  };

  const prevStep = () => {
    const previous = Math.max(1, currentStep - 1);
    setCurrentStep(previous);
    if (previous !== currentStep) navigate(signupPath(previous));
  };

  const goToStep = (step: number) => {
    if (step >= 1 && step <= currentStep) {
      setCurrentStep(step);
      if (step !== currentStep) navigate(signupPath(step));
    }
  };

  const resetWizard = () => {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.error('Failed to clear wizard state:', e);
    }
  };

  return {
    currentStep,
    formData,
    updateFormData,
    setManualSlug,
    nextStep,
    prevStep,
    goToStep,
    resetWizard,
  };
}

