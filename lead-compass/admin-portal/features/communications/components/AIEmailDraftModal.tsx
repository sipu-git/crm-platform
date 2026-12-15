import React, { useState } from "react";
import { Sparkles, Loader2, Send, Copy, Check, RotateCw } from "lucide-react";
import { useGenerateEmailDraftMutation } from "@/features/ai/hooks/useAi";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface AIEmailDraftModalProps {
  isOpen: boolean;
  onClose: () => void;
  clientName: string;
  companyName: string;
  onApplyDraft: (subject: string, body: string) => void;
}

const PRESET_PURPOSES = [
  "Follow up on initial consultation",
  "Product demonstration invitation",
  "Proposal review and next steps",
  "Contract and pricing check-in",
  "Project scope clarification",
];

export const AIEmailDraftModal: React.FC<AIEmailDraftModalProps> = ({
  isOpen,
  onClose,
  clientName,
  companyName,
  onApplyDraft,
}) => {
  const [purpose, setPurpose] = useState(PRESET_PURPOSES[0]);
  const [tone, setTone] = useState<"professional" | "persuasive" | "friendly">("professional");
  const [customNote, setCustomNote] = useState("");
  const [copied, setCopied] = useState(false);

  const draftMutation = useGenerateEmailDraftMutation();

  const handleGenerate = () => {
    const fullPurpose = customNote.trim() ? `${purpose}: ${customNote.trim()}` : purpose;
    draftMutation.mutate({
      clientName: clientName || "Client",
      companyName: companyName || "Prospective Client",
      purpose: fullPurpose,
      tone,
    });
  };

  const draft = draftMutation.data;

  const handleApply = () => {
    if (!draft) return;
    onApplyDraft(draft.subject, draft.body);
    toast.success("Draft inserted into message form");
    onClose();
  };

  const handleCopy = () => {
    if (!draft) return;
    navigator.clipboard.writeText(`Subject: ${draft.subject}\n\n${draft.body}`);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="space-y-4">
        <DialogHeader className="border-b border-border pb-3 pr-8 text-left">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <DialogTitle className="text-sm">AI Email Assistant</DialogTitle>
              <DialogDescription className="text-xs">Draft tailored sales messages with Gemini AI</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Input Parameters */}
        <div className="space-y-3 text-xs">
          <div>
            <label className="font-medium text-foreground block mb-1">Purpose / Scenario</label>
            <select
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="w-full rounded-lg border border-input bg-background p-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            >
              {PRESET_PURPOSES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-medium text-foreground block mb-1">Tone of Voice</label>
            <div className="grid grid-cols-3 gap-2">
              {(["professional", "persuasive", "friendly"] as const).map((t) => (
                <Button
                  key={t}
                  type="button"
                  onClick={() => setTone(t)}
                  variant={tone === t ? "secondary" : "outline"}
                  size="sm"
                  className="capitalize"
                >
                  {t}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <label className="font-medium text-foreground block mb-1">Additional Context (Optional)</label>
            <Input
              type="text"
              placeholder="e.g. mention the special 15% discount valid until Friday..."
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              className="text-xs"
            />
          </div>

          <div className="pt-1">
            <Button
              type="button"
              onClick={handleGenerate}
              disabled={draftMutation.isPending}
              className="w-full"
            >
              {draftMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Drafting Email with Gemini AI…</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>{draft ? "Regenerate Draft" : "Generate Email Draft"}</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Generated Result */}
        {draft && (
          <div className="space-y-3 pt-3 border-t border-border text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground text-[11px] uppercase">Subject Line</label>
              <div className="rounded-lg bg-muted/60 p-2.5 font-medium text-foreground border border-border">
                {draft.subject}
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground text-[11px] uppercase">Email Body</label>
              <div className="rounded-lg bg-muted/60 p-3 whitespace-pre-wrap text-foreground max-h-48 overflow-y-auto leading-relaxed border border-border">
                {draft.body}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2">
              <Button
                type="button"
                onClick={handleCopy}
                variant="outline"
                size="sm"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </Button>

              <Button
                type="button"
                onClick={handleApply}
                size="sm"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Insert Into Composer</span>
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
