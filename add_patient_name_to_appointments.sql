-- ============================================================
-- Add patient_name column to appointments table
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- Add patient_name column to appointments table if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'appointments' 
        AND column_name = 'patient_name'
    ) THEN
        ALTER TABLE public.appointments
        ADD COLUMN patient_name TEXT;
    END IF;
END $$;

-- Optional: Update existing appointments with patient names from auth.users metadata
-- This will help populate existing records
UPDATE public.appointments a
SET patient_name = COALESCE(
    (SELECT raw_user_meta_data->>'full_name' FROM auth.users WHERE id = a.patient_id),
    (SELECT email FROM auth.users WHERE id = a.patient_id)
)
WHERE patient_name IS NULL;

-- Create or replace the doctor_appointments_view to include patient_name
CREATE OR REPLACE VIEW public.doctor_appointments_view AS
SELECT
  a.id,
  a.patient_id,
  a.patient_name,
  a.doctor_id,
  a.scheduled_date,
  a.scheduled_time,
  a.status,
  a.problems_description,
  a.created_at,
  d.name AS doctor_name,
  d.speciality AS doctor_speciality
FROM public.appointments a
LEFT JOIN public.doctors d ON a.doctor_id = d.id;

-- Grant access to authenticated users
GRANT SELECT ON public.doctor_appointments_view TO authenticated;

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS idx_appointments_patient_name ON public.appointments(patient_name);
