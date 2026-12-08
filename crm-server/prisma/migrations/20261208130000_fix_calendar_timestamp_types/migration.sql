-- The calendar tables are created after the original timestamp adjustment
-- migration, so apply the Prisma schema's timestamp types once the tables exist.
ALTER TABLE "CalendarEvent"
  ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMP(3),
  ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMP(3);

ALTER TABLE "CalendarReminderDelivery"
  ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMP(3),
  ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMP(3);
