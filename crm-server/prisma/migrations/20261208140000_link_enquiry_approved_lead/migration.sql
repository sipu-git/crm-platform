ALTER TABLE "Enquiry" ADD COLUMN "lead_id" TEXT;

-- Link enquiries previously approved through a project when a single tenant
-- lead can be identified unambiguously.
WITH "EnquiryLeadOwners" AS (
  SELECT "enquiry_id", MIN("originating_lead_id") AS "lead_id"
  FROM "Project"
  WHERE "enquiry_id" IS NOT NULL AND "originating_lead_id" IS NOT NULL
  GROUP BY "enquiry_id"
  HAVING COUNT(DISTINCT "originating_lead_id") = 1
)
UPDATE "Enquiry" AS enquiry
SET "lead_id" = owners."lead_id"
FROM "EnquiryLeadOwners" AS owners
WHERE enquiry."id" = owners."enquiry_id"
  AND enquiry."tenant_id" IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM "Leads" AS lead
    WHERE lead."id" = owners."lead_id"
      AND lead."tenant_id" = enquiry."tenant_id"
  );

CREATE UNIQUE INDEX "Enquiry_lead_id_key" ON "Enquiry"("lead_id");

ALTER TABLE "Enquiry"
  ADD CONSTRAINT "Enquiry_lead_id_fkey"
  FOREIGN KEY ("lead_id") REFERENCES "Leads"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;
