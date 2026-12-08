ALTER TABLE "Enquiry" ADD COLUMN "tenant_id" TEXT;

-- Preserve provable ownership for enquiries already linked to projects.
-- Records with no project link or conflicting tenant ownership stay unassigned
-- and are excluded from tenant-scoped queries until reviewed manually.
WITH "EnquiryTenantOwners" AS (
  SELECT "enquiry_id", MIN("tenant_id") AS "tenant_id"
  FROM "Project"
  WHERE "enquiry_id" IS NOT NULL
  GROUP BY "enquiry_id"
  HAVING COUNT(DISTINCT "tenant_id") = 1
)
UPDATE "Enquiry" AS enquiry
SET "tenant_id" = owners."tenant_id"
FROM "EnquiryTenantOwners" AS owners
WHERE enquiry."id" = owners."enquiry_id";

ALTER TABLE "Enquiry"
  ADD CONSTRAINT "Enquiry_tenant_id_fkey"
  FOREIGN KEY ("tenant_id") REFERENCES "Tenant"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "Enquiry_tenant_id_created_at_idx"
  ON "Enquiry"("tenant_id", "created_at");
