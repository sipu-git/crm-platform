import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import React, { useState } from 'react';
import { UserPlus, Trash2, ArrowLeft, CheckCircle, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { SignupFormData, TeamInviteInput } from '@/features/auth/types/signup.types';
import { signupStep6InviteSchema, signupStep6Schema } from '@/features/auth/validations/signup/step6.validation';
import { toSignupFieldErrors } from '@/features/auth/validations/signup/field-errors';
import { Heading2 } from '@/components/Headings/Heading2';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Props {
  formData: SignupFormData;
  updateFormData: (patch: Partial<SignupFormData>) => void;
  onSuccess: () => void;
  onBack: () => void;
}

const ROLE_DESCRIPTIONS: Record<string, string> = {
  ADMIN: 'Full workspace access & settings',
  MANAGER: 'Team pipeline & report management',
  SALES_REP: 'Lead capture & deal assignments',
  USER: 'Standard read/write access',
};

export const Step6Team: React.FC<Props> = ({ formData, updateFormData, onSuccess, onBack }) => {
  const [emailInput, setEmailInput] = useState('');
  const [roleInput, setRoleInput] = useState<TeamInviteInput['role']>('SALES_REP');
  const [inviteError, setInviteError] = useState('');

  const addInvite = (e: React.FormEvent) => {
    e.preventDefault();
    const result = signupStep6InviteSchema.safeParse({ email: emailInput.trim().toLowerCase(), role: roleInput });
    if (!result.success) {
      setInviteError(toSignupFieldErrors(result.error).email || 'Check the invite details');
      return;
    }
    setInviteError('');
    const { email: cleaned } = result.data;
    if (cleaned === formData.email.toLowerCase()) {
      toast.error('You are already the workspace owner!');
      return;
    }

    const current = formData.team_invites || [];
    if (current.some((inv) => inv.email.toLowerCase() === cleaned)) {
      toast.error('This email is already in your invite list');
      return;
    }

    updateFormData({
      team_invites: [...current, { email: cleaned, role: roleInput }],
    });
    setEmailInput('');
  };

  const removeInvite = (index: number) => {
    const current = formData.team_invites || [];
    const updated = current.filter((_, i) => i !== index);
    updateFormData({ team_invites: updated });
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    const result = signupStep6Schema.safeParse({ team_invites: formData.team_invites || [] });
    if (!result.success) {
      setInviteError(toSignupFieldErrors(result.error).email || 'Check the invite list');
      return;
    }
    onSuccess();
  };

  return (
    <form onSubmit={handleNext} className="space-y-6">
      <div>
        <div className="text-emerald-700 font-bold text-xs tracking-widest uppercase mb-1">
          STEP 6 OF 8
        </div>
        <Heading2 text="Invite your team (Optional)" />
        <p className="text-sm text-slate-600 mt-1">
          Invited members will receive an email link to set up their password and join your workspace.
        </p>
      </div>

      <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">Teammate Email</label>
            <div>
              <Input
                type="email"
                value={emailInput}
                onChange={(e) => {
                  setEmailInput(e.target.value);
                  setInviteError('');
                }}
                placeholder="Enter email address (e.g. colleague@company.com)"
                className="h-12 rounded-xl bg-background"
              />
            </div>
            {inviteError && <p className="mt-1 text-xs text-red-600" role="alert">{inviteError}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Assign Role</label>
            <div>
              <Select value={roleInput} onValueChange={(value) => setRoleInput(value as TeamInviteInput['role'])}>
                <SelectTrigger className="h-12 rounded-xl bg-background">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                  <SelectItem value="MANAGER">Manager</SelectItem>
                  <SelectItem value="SALES_REP">Sales Rep</SelectItem>
                  <SelectItem value="USER">User</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <p className="text-[10px] text-emerald-700 mt-1 font-medium">
              💡 {ROLE_DESCRIPTIONS[roleInput]}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={addInvite}
          className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm transition-all flex items-center justify-center gap-1.5 "
        >
          <UserPlus className="h-4 w-4" />
          Add Teammate
        </button>
      </div>

      {formData.team_invites && formData.team_invites.length > 0 ? (
        <div className="border border-slate-200 rounded-xl overflow-hidden bg-emerald-50/70">
          <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex items-center justify-between text-xs font-semibold text-slate-600 uppercase tracking-wider">
            <span>Pending Team Invitations ({formData.team_invites.length})</span>
            <span className="text-emerald-700 flex items-center gap-1 font-semibold text-[11px] lowercase">
              <CheckCircle className="h-3.5 w-3.5" /> Email invites ready
            </span>
          </div>
          <Table className="w-full text-left text-sm">
            <TableBody className="divide-y-[0.5px] divide-slate-200 bg-transparent">
              {formData.team_invites.map((invite, index) => (
                <TableRow key={index} className="hover:bg-emerald-100 transition-colors">
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-700 font-bold flex items-center justify-center text-xs uppercase">
                        {invite.email.slice(0, 2)}
                      </div>
                      <span className="font-medium text-slate-900">{invite.email}</span>
                    </div>
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 border border-emerald-200 text-emerald-700">
                      {invite.role}
                    </span>
                  </TableCell>
                  <TableCell className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => removeInvite(index)}
                      className="text-red-400 hover:text-red-300 hover:bg-red-500/10 p-1.5 rounded-lg transition-all"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="text-center py-6 border border-dashed border-slate-200 rounded-xl bg-emerald-50 text-slate-600 text-xs">
          No team members added yet. You can also invite team members anytime after workspace setup.
        </div>
      )}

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
