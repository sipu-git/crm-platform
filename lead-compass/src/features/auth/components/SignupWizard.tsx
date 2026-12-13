import { lazy, Suspense } from 'react';
import { useSignupWizard } from '../hooks/useSignupWizard';
import { Check, Clock, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperPanel,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '@/components/reui/stepper';

const Step1Account = lazy(() => import('./steps/Step1Account').then((module) => ({ default: module.Step1Account })));
const Step2EmailOtp = lazy(() => import('./steps/Step2EmailOtp').then((module) => ({ default: module.Step2EmailOtp })));
const Step3Company = lazy(() => import('./steps/Step3Company').then((module) => ({ default: module.Step3Company })));
const Step4CrmSetup = lazy(() => import('./steps/Step4CrmSetup').then((module) => ({ default: module.Step4CrmSetup })));
const Step5Departments = lazy(() => import('./steps/Step5Departments').then((module) => ({ default: module.Step5Departments })));
const Step6Team = lazy(() => import('./steps/Step6Team').then((module) => ({ default: module.Step6Team })));
const Step7Review = lazy(() => import('./steps/Step7Review'));
const Step8CreateWorkspace = lazy(() => import('./steps/Step8CreateWorkspace'));

const STEPS_LIST = [
  { step: 1, title: 'ACCOUNT' },
  { step: 2, title: 'EMAIL' },
  { step: 3, title: 'COMPANY' },
  { step: 4, title: 'GOALS' },
  { step: 5, title: 'DEPARTMENTS' },
  { step: 6, title: 'TEAM' },
  { step: 7, title: 'REVIEW' },
  { step: 8, title: 'CREATE' },
];

export default function SignupWizard() {
  const { currentStep, formData, updateFormData, setManualSlug, nextStep, prevStep, goToStep, resetWizard } = useSignupWizard();

  return (
    <div className="signup-wizard relative flex min-h-screen flex-col justify-between overflow-x-hidden bg-gradient-to-br from-blue-100 via-white to-blue-200 p-4 text-slate-800 sm:p-6">
    
      {/* Main Dark Glass Wizard Card */}
      <main className="relative z-10 mx-auto my-6 w-full max-w-4xl overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-xl shadow-sky-950/5">
        <Stepper
          value={currentStep}
          onValueChange={(step) => {
            if (step < currentStep) goToStep(step);
          }}
          indicators={{ completed: <Check className="h-4 w-4 stroke-[3]" /> }}
          className="data-[orientation=horizontal]:w-full"
        >
          <div className="border-b border-sky-100 bg-sky-50/70 px-3 py-5 sm:px-6">
            <StepperNav className="items-start">
              {STEPS_LIST.map((item, index) => (
                <StepperItem
                  key={item.step}
                  step={item.step}
                  disabled={item.step > currentStep}
                  className="relative min-w-0 flex-1 flex-col"
                >
                  <StepperTrigger className="relative z-10 flex-col gap-1.5 px-0.5 text-slate-500 hover:text-slate-900 disabled:cursor-default">
                    <StepperIndicator className="size-8 border border-slate-200 bg-white text-xs font-bold text-slate-500 shadow-sm transition-colors data-[state=active]:border-sky-600 data-[state=active]:bg-sky-600 data-[state=active]:text-white data-[state=completed]:border-emerald-200 data-[state=completed]:bg-emerald-50 data-[state=completed]:text-emerald-700">
                      {item.step}
                    </StepperIndicator>
                    <StepperTitle className="hidden whitespace-nowrap text-[9px] font-bold tracking-wider text-inherit md:block">
                      {item.title}
                    </StepperTitle>
                  </StepperTrigger>
                  {index < STEPS_LIST.length - 1 && (
                    <StepperSeparator className="absolute left-[calc(50%_+_1rem)] top-4 z-0 mx-0 h-[2px] w-[calc(100%_-_2rem)] flex-none rounded-none bg-slate-200 group-data-[state=completed]/step:bg-sky-300" />
                  )}
                </StepperItem>
              ))}
            </StepperNav>
          </div>

          <StepperPanel className="p-6 transition-all duration-300 sm:p-8">
            <Suspense fallback={<div className="flex min-h-64 items-center justify-center text-sm text-slate-500" role="status">Loading this step…</div>}>
              <StepperContent value={1} id="stepper-panel-1" role="tabpanel" aria-labelledby="stepper-tab-1">
                <Step1Account formData={formData} updateFormData={updateFormData} onSuccess={nextStep} />
              </StepperContent>
              <StepperContent value={2} id="stepper-panel-2" role="tabpanel" aria-labelledby="stepper-tab-2">
                <Step2EmailOtp formData={formData} updateFormData={updateFormData} onSuccess={nextStep} onBack={prevStep} />
              </StepperContent>
              <StepperContent value={3} id="stepper-panel-3" role="tabpanel" aria-labelledby="stepper-tab-3">
                <Step3Company formData={formData} updateFormData={updateFormData} setManualSlug={setManualSlug} onSuccess={nextStep} onBack={prevStep} />
              </StepperContent>
              <StepperContent value={4} id="stepper-panel-4" role="tabpanel" aria-labelledby="stepper-tab-4">
                <Step4CrmSetup formData={formData} updateFormData={updateFormData} onSuccess={nextStep} onBack={prevStep} />
              </StepperContent>
              <StepperContent value={5} id="stepper-panel-5" role="tabpanel" aria-labelledby="stepper-tab-5">
                <Step5Departments formData={formData} updateFormData={updateFormData} onSuccess={nextStep} onBack={prevStep} />
              </StepperContent>
              <StepperContent value={6} id="stepper-panel-6" role="tabpanel" aria-labelledby="stepper-tab-6">
                <Step6Team formData={formData} updateFormData={updateFormData} onSuccess={nextStep} onBack={prevStep} />
              </StepperContent>
              <StepperContent value={7} id="stepper-panel-7" role="tabpanel" aria-labelledby="stepper-tab-7">
                <Step7Review formData={formData} goToStep={goToStep} onSuccess={nextStep} onBack={prevStep} />
              </StepperContent>
              <StepperContent value={8} id="stepper-panel-8" role="tabpanel" aria-labelledby="stepper-tab-8">
                <Step8CreateWorkspace formData={formData} resetWizard={resetWizard} onBack={prevStep} />
              </StepperContent>
            </Suspense>
          </StepperPanel>
        </Stepper>
      </main>

      {/* Footer */}
      <footer className="relative z-10 max-w-4xl w-full mx-auto text-center text-xs text-slate-500 py-2">
        © {new Date().getFullYear()} Lead Compass CRM. Multi-tenant Enterprise Platform. All rights reserved.
      </footer>
    </div>
  );
};
