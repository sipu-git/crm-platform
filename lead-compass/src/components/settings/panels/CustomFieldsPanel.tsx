import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import React from "react";
import { SettingsCard, Btn, Badge } from "@/components/settings/Common";
import { Plus, Pencil, Trash2 } from "lucide-react";

const FIELDS = [
  { name: "GST Number", type: "Text", module: "Companies" },
  { name: "Budget Range", type: "Dropdown", module: "Leads" },
  { name: "Renewal Date", type: "Date", module: "Deals" },
];

export default function CustomFieldsPanel() {
  return (
    <SettingsCard title="Custom Fields" desc="Add your own fields to CRM modules." actions={<Btn><Plus size={15} /> New field</Btn>}>
      <Table className="w-full text-sm">
        <TableHeader>
          <TableRow className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
            <TableHead className="pb-3 font-medium">Field name</TableHead>
            <TableHead className="pb-3 font-medium">Type</TableHead>
            <TableHead className="pb-3 font-medium">Module</TableHead>
            <TableHead className="pb-3 text-right font-medium">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-slate-100">
          {FIELDS.map((f) => (
            <TableRow key={f.name}>
              <TableCell className="py-3 font-medium text-slate-700">{f.name}</TableCell>
              <TableCell className="py-3"><Badge color="indigo">{f.type}</Badge></TableCell>
              <TableCell className="py-3 text-slate-600">{f.module}</TableCell>
              <TableCell className="py-3 text-right">
                <button className="p-1.5 text-slate-400 hover:text-indigo-600"><Pencil size={15} /></button>
                <button className="p-1.5 text-slate-400 hover:text-red-600"><Trash2 size={15} /></button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </SettingsCard>
  );
}
