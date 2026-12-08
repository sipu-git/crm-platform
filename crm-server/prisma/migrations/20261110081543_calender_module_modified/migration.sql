-- Calendar tables are introduced by 20261110121500_add_custom_calendar.
-- Keep this adjustment safe when replayed before that creation migration, while
-- still correcting deployments where the tables already existed.
DO $$
BEGIN
  IF to_regclass('"CalendarEvent"') IS NOT NULL THEN
    ALTER TABLE "CalendarEvent"
      ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMP(3),
      ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMP(3);
  END IF;

  IF to_regclass('"CalendarReminderDelivery"') IS NOT NULL THEN
    ALTER TABLE "CalendarReminderDelivery"
      ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMP(3),
      ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMP(3);
  END IF;
END $$;
