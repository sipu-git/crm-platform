import { lazy, Suspense } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

const PrivacyPolicyContent = lazy(() =>
  import('@/pages/PrivacyPolicy').then((module) => ({ default: module.PrivacyPolicyContent })),
);
const TermsOfServiceContent = lazy(() =>
  import('@/pages/TermsOfService').then((module) => ({ default: module.TermsOfServiceContent })),
);

export type SignupPolicy = 'terms' | 'privacy';

interface PolicyDialogProps {
  policy: SignupPolicy;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAcknowledge: () => void;
}

export default function PolicyDialog({ policy, open, onOpenChange, onAcknowledge }: PolicyDialogProps) {
  const isPrivacy = policy === 'privacy';
  const PolicyContent = isPrivacy ? PrivacyPolicyContent : TermsOfServiceContent;
  const title = isPrivacy ? 'Privacy Policy' : 'Terms of Service';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] max-w-3xl flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="shrink-0 border-b px-6 py-5 pr-12">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>Review the policy details below.</DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-[min(65vh,38rem)] min-h-0 px-6 py-5">
          <Suspense
            fallback={
              <div className="flex min-h-40 items-center justify-center">
                <Spinner className="h-6 w-6" label={`Loading ${title.toLowerCase()}`} />
              </div>
            }
          >
            <PolicyContent showTitle={false} />
          </Suspense>
        </ScrollArea>

        <DialogFooter className="shrink-0 border-t px-6 py-4">
          <Button type="button" onClick={onAcknowledge}>
            Acknowledge
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
