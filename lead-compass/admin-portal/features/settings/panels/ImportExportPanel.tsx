import { useRef, useState, type ChangeEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Activity, ArrowDownToLine, ArrowUpFromLine, Building2, CheckCircle2, ContactRound, FileSpreadsheet, Loader2, TrendingUp, Users, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { activitiesApi } from "@/features/activities/apis/activities.api";
import { companiesApi } from "@/features/companies/apis/companies.api";
import { contactsApi } from "@/features/contacts/apis/contacts.api";
import { dealsApi } from "@/features/deals/apis/deals.api";
import { invoiceApi } from "@/features/invoices/apis/invoices.api";
import { leadsApi } from "@/features/leads/apis/leads.api";
import { LEAD_SOURCES, type CreateLeadInput } from "@/features/leads/types/lead.types";
import type { CreateCompany } from "@/features/companies/types/companies.types";
import type { CreateContactInput } from "@/features/contacts/contact.types";
import type { CreateDealInput } from "@/features/deals/deal.types";
import type { Activity as CRMActivity } from "@/features/activities/types/activities.types";
import type { Company } from "@/features/companies/types/companies.types";
import type { Contact } from "@/features/contacts/contact.types";
import type { Deal } from "@/features/deals/deal.types";
import type { Invoice } from "@/features/invoices/types/invoices.type";
import type { PaginatedResponse, PaginationParams } from "@/lib/pagination";
import { createExcelWorkbook } from "@/features/settings/utils/xlsx";

type ImportEntity = "companies" | "contacts" | "leads" | "deals";
type ExportEntity = ImportEntity | "invoices" | "activities";
type CSVRow = Record<string, string>;
type ImportFailure = { row: CSVRow; message: string };
type ImportResult = { entity: ImportEntity; imported: number; failures: ImportFailure[] };

const IMPORTS: { id: ImportEntity; label: string; icon: typeof Building2; description: string; columns: string[] }[] = [
  { id: "companies", label: "Companies", icon: Building2, description: "Company name and optional business details.", columns: ["name", "legal_name", "industry", "email", "phone", "website"] },
  { id: "contacts", label: "Contacts", icon: ContactRound, description: "Contacts must include an existing company ID.", columns: ["companyId", "first_name", "last_name", "designation", "email", "phone"] },
  { id: "leads", label: "Leads", icon: TrendingUp, description: "Use a valid source such as WEBSITE, EVENT, or OTHER.", columns: ["first_name", "last_name", "designation", "company_name", "project_name", "email", "phone", "source"] },
  { id: "deals", label: "Deals", icon: Users, description: "Requires existing contact, stage, and owner IDs.", columns: ["title", "amount", "contact_id", "stage_id", "owner_id", "expected_close_date"] },
];

const EXPORTS: { id: ExportEntity; label: string; icon: typeof Building2 }[] = [
  { id: "leads", label: "Leads", icon: TrendingUp },
  { id: "contacts", label: "Contacts", icon: ContactRound },
  { id: "companies", label: "Companies", icon: Building2 },
  { id: "deals", label: "Deals", icon: Users },
  { id: "invoices", label: "Invoices", icon: FileSpreadsheet },
  { id: "activities", label: "Activities", icon: Activity },
];

const PAGE_LIMIT = 100;
const MAX_IMPORT_ROWS = 500;
const MAX_EXPORT_PAGES = 500;

async function fetchAllPages<T>(loadPage: (params: PaginationParams) => Promise<PaginatedResponse<T>>) {
  const records: T[] = [];
  for (let page = 1; page <= MAX_EXPORT_PAGES; page += 1) {
    const result = await loadPage({ page, limit: PAGE_LIMIT });
    records.push(...result.data);
    if (!result.meta) {
      if (result.data.length < PAGE_LIMIT) return records;
    } else if (!result.meta.hasNextPage) {
      return records;
    }
  }
  throw new Error("Export stopped after reaching the page limit. Please export a smaller data set.");
}

function parseCSV(source: string): CSVRow[] {
  const text = source.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char === '"' && text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"' && cell.length === 0) quoted = true;
    else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[index + 1] === "\n") index += 1;
      row.push(cell);
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
      cell = "";
    } else cell += char;
  }
  if (quoted) throw new Error("The CSV contains an unclosed quoted field.");
  row.push(cell);
  if (row.some((value) => value.trim())) rows.push(row);
  if (rows.length < 2) throw new Error("Add a header row and at least one data row to the CSV.");

  const headers = rows[0].map((header) => header.trim());
  if (headers.some((header) => !header)) throw new Error("Every CSV column needs a header.");
  if (new Set(headers.map((header) => header.toLowerCase())).size !== headers.length) {
    throw new Error("The CSV contains duplicate column headers.");
  }
  return rows.slice(1).map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index]?.trim() ?? ""])));
}

function csvCell(value: unknown) {
  const text = value == null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function downloadText(filename: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function downloadWorkbook(filename: string, records: Record<string, unknown>[]) {
  const url = URL.createObjectURL(createExcelWorkbook(records));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function field(row: CSVRow, name: string) {
  const target = name.toLowerCase();
  const header = Object.keys(row).find((key) => key.trim().toLowerCase() === target);
  return header ? row[header]?.trim() ?? "" : "";
}

function requiredFields(row: CSVRow, names: string[]) {
  const missing = names.filter((name) => !field(row, name));
  if (missing.length) throw new Error(`Missing required value${missing.length === 1 ? "" : "s"}: ${missing.join(", ")}`);
}

function companyPayload(row: CSVRow): CreateCompany {
  requiredFields(row, ["name"]);
  const revenueText = field(row, "annual_revenue");
  const annual_revenue = revenueText ? Number(revenueText) : undefined;
  if (annual_revenue !== undefined && !Number.isFinite(annual_revenue)) throw new Error("annual_revenue must be a number.");
  return {
    name: field(row, "name"), legal_name: field(row, "legal_name") || undefined,
    industry: field(row, "industry") || undefined, email: field(row, "email") || undefined,
    phone: field(row, "phone") || undefined, website: field(row, "website") || undefined,
    annual_revenue,
  };
}

function contactPayload(row: CSVRow): CreateContactInput {
  requiredFields(row, ["companyId", "first_name"]);
  return {
    companyId: field(row, "companyId"), first_name: field(row, "first_name"),
    last_name: field(row, "last_name") || undefined, designation: field(row, "designation") || undefined,
    email: field(row, "email") || undefined, phone: field(row, "phone") || undefined,
  };
}

function leadPayload(row: CSVRow): CreateLeadInput {
  requiredFields(row, ["first_name", "last_name", "designation", "company_name", "project_name", "email", "phone"]);
  const source = (field(row, "source") || "OTHER").toUpperCase();
  if (!LEAD_SOURCES.includes(source as (typeof LEAD_SOURCES)[number])) {
    throw new Error(`source must be one of: ${LEAD_SOURCES.join(", " )}.`);
  }
  return {
    first_name: field(row, "first_name"), last_name: field(row, "last_name"),
    designation: field(row, "designation"), company_name: field(row, "company_name"),
    project_name: field(row, "project_name"), project_type: field(row, "project_type") || undefined,
    email: field(row, "email"), phone: field(row, "phone"), source: source as CreateLeadInput["source"],
  };
}

function dealPayload(row: CSVRow): CreateDealInput {
  requiredFields(row, ["title", "amount", "contact_id", "stage_id", "owner_id", "expected_close_date"]);
  const amount = Number(field(row, "amount"));
  if (!Number.isFinite(amount) || amount < 0) throw new Error("amount must be a non-negative number.");
  return {
    title: field(row, "title"), amount, contact_id: field(row, "contact_id"),
    stage_id: field(row, "stage_id"), owner_id: field(row, "owner_id"),
    expected_close_date: field(row, "expected_close_date"),
  };
}

async function createImportedRecord(entity: ImportEntity, row: CSVRow) {
  if (entity === "companies") return companiesApi.create(companyPayload(row));
  if (entity === "contacts") return contactsApi.create(contactPayload(row));
  if (entity === "leads") return leadsApi.create(leadPayload(row));
  return dealsApi.create(dealPayload(row));
}

export default function ImportExportPanel() {
  const queryClient = useQueryClient();
  const inputs = useRef<Partial<Record<ImportEntity, HTMLInputElement | null>>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<ImportResult | null>(null);

  const downloadTemplate = (entity: ImportEntity) => {
    const definition = IMPORTS.find((item) => item.id === entity)!;
    const example: Record<ImportEntity, string[]> = {
      companies: ["Northwind Traders", "Northwind Holdings", "Technology", "hello@example.com", "+91 9876543210", "https://example.com"],
      contacts: ["existing-company-id", "Avery", "Shah", "Director", "avery@example.com", "+91 9876543210"],
      leads: ["Avery", "Shah", "Director", "Northwind Traders", "CRM rollout", "avery@example.com", "+91 9876543210", "WEBSITE"],
      deals: ["Northwind CRM rollout", "25000", "existing-contact-id", "pipeline-stage-id", "owner-user-id", "2027-03-31"],
    };
    downloadText(`${entity}-import-template.csv`, `${definition.columns.map(csvCell).join(",")}\r\n${example[entity].map(csvCell).join(",")}`);
  };

  const importFile = async (entity: ImportEntity, event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    setResult(null);
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Choose a CSV file smaller than 10 MB.");
      return;
    }
    if (!file.name.toLowerCase().endsWith(".csv")) {
      toast.error("Import supports CSV files. Download a template to see the expected columns.");
      return;
    }

    let rows: CSVRow[];
    try {
      rows = parseCSV(await file.text());
      if (rows.length > MAX_IMPORT_ROWS) throw new Error(`Import up to ${MAX_IMPORT_ROWS} rows at a time.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not read this CSV file.");
      return;
    }

    setBusy(entity);
    setProgress(`Importing ${rows.length} rows…`);
    const failures: ImportFailure[] = [];
    let imported = 0;
    try {
      for (const [index, row] of rows.entries()) {
        setProgress(`Importing ${index + 1} of ${rows.length}…`);
        try {
          await createImportedRecord(entity, row);
          imported += 1;
        } catch (error) {
          const responseMessage = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
          failures.push({ row, message: responseMessage ?? (error instanceof Error ? error.message : "Import failed") });
        }
      }
      const outcome = { entity, imported, failures };
      setResult(outcome);
      if (imported) await queryClient.invalidateQueries();
      toast[failures.length ? "warning" : "success"](
        failures.length ? `Imported ${imported}; ${failures.length} rows need attention.` : `Imported ${imported} ${entity}.`,
      );
    } finally {
      setBusy(null);
      setProgress("");
    }
  };

  const exportData = async (entity: ExportEntity) => {
    setBusy(`export-${entity}`);
    try {
      const loaders: Record<ExportEntity, () => Promise<unknown[]>> = {
        leads: async () => fetchAllPages(async ({ page, limit }) => {
          const response = await leadsApi.getAll({ page, limit });
          return { data: response.data, meta: response.meta };
        }),
        contacts: () => fetchAllPages((params) => contactsApi.listPage(params)),
        companies: () => fetchAllPages((params) => companiesApi.listPage(params)),
        deals: () => fetchAllPages((params) => dealsApi.listPage(params)),
        invoices: () => fetchAllPages((params) => invoiceApi.listPage(params)),
        activities: () => fetchAllPages((params) => activitiesApi.listPage(params)),
      };
      const records = await loaders[entity]();
      if (!records.length) {
        toast.info(`There are no ${entity} to export.`);
        return;
      }
      downloadWorkbook(`${entity}-${new Date().toISOString().slice(0, 10)}.xlsx`, records as Record<string, unknown>[]);
      toast.success(`Exported ${records.length} ${entity}.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : `Could not export ${entity}.`);
    } finally {
      setBusy(null);
    }
  };

  const exportFailedRows = () => {
    if (!result?.failures.length) return;
    const failed = result.failures.map(({ row, message }) => ({ ...row, import_error: message }));
    downloadWorkbook(`${result.entity}-failed-rows.xlsx`, failed);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><ArrowUpFromLine className="h-4 w-4 text-primary" /> Import CSV</CardTitle>
          <CardDescription>Upload a CSV file to add CRM records. Templates show the required column names. Imports are limited to 500 rows per file.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {IMPORTS.map(({ id, label, icon: Icon, description }) => (
            <div key={id} className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center">
              <div className="flex min-w-0 items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Icon className="h-4 w-4" /></span>
                <span><span className="block text-sm font-medium text-foreground">{label}</span><span className="mt-0.5 block text-xs text-muted-foreground">{description}</span></span>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => downloadTemplate(id)} disabled={busy !== null}>Template</Button>
                <input ref={(node) => { inputs.current[id] = node; }} className="sr-only" type="file" accept=".csv,text/csv" aria-label={`Select ${label} CSV`} onChange={(event) => void importFile(id, event)} />
                <Button type="button" size="sm" onClick={() => inputs.current[id]?.click()} disabled={busy !== null}>
                  {busy === id ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <ArrowUpFromLine className="mr-1.5 h-4 w-4" />}
                  Import
                </Button>
              </div>
            </div>
          ))}
          {busy && !busy.startsWith("export-") && <p className="text-xs text-muted-foreground sm:col-span-2" role="status">{progress}</p>}
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="flex items-center gap-3 text-sm">
              {result.imported > 0 ? <CheckCircle2 className="h-5 w-5 text-primary" /> : <XCircle className="h-5 w-5 text-destructive" />}
              <span><strong>{result.imported}</strong> imported{result.failures.length > 0 && <>, <strong>{result.failures.length}</strong> failed</>}</span>
            </div>
            {result.failures.length > 0 && <Button type="button" size="sm" variant="outline" onClick={exportFailedRows}><ArrowDownToLine className="mr-1.5 h-4 w-4" /> Download failed rows</Button>}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><ArrowDownToLine className="h-4 w-4 text-primary" /> Export data</CardTitle>
          <CardDescription>Download all available records as Excel workbooks (.xlsx). Exports include every page returned by the CRM API.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {EXPORTS.map(({ id, label, icon: Icon }) => (
            <Button key={id} type="button" variant="outline" className="h-auto justify-between py-3" disabled={busy !== null} onClick={() => void exportData(id)}>
              <span className="flex items-center gap-2"><Icon className="h-4 w-4 text-primary" />{label}</span>
              {busy === `export-${id}` ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowDownToLine className="h-4 w-4" />}
            </Button>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
