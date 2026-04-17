-- ============================================================
-- Digital Panchakarma — Doctor Workflow Schema Updates
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- 1. Update the appointments table
-- Add doctor_note column
ALTER TABLE public.appointments
ADD COLUMN doctor_note TEXT;

-- Update the status check constraint to include 'reschedule_requested'
ALTER TABLE public.appointments
DROP CONSTRAINT appointments_status_check;

ALTER TABLE public.appointments
ADD CONSTRAINT appointments_status_check
CHECK (status IN ('pending', 'approved', 'completed', 'reschedule_requested'));

-- 2. Doctor-Specific Permissions (RLS)
-- Drop the existing policy to replace with specific ones
DROP POLICY IF EXISTS "appointments_own" ON public.appointments;

-- Policy for doctors to view appointments assigned to them
CREATE POLICY "appointments_doctor_select" ON public.appointments
FOR SELECT USING (auth.uid() = doctor_id);

-- Policy for doctors to update appointments assigned to them
CREATE POLICY "appointments_doctor_update" ON public.appointments
FOR UPDATE USING (auth.uid() = doctor_id);

-- Note: Patients can still view/update their own via existing policies if needed,
-- but for doctor workflow, these focus on doctor access.

-- 3. Helper View: doctor_pending_appointments
-- Joins appointments with profiles to show patient details for pending appointments
CREATE OR REPLACE VIEW public.doctor_pending_appointments AS
SELECT
  a.id,
  a.patient_id,
  a.doctor_id,
  a.scheduled_date,
  a.scheduled_time,
  a.status,
  a.doctor_note,
  a.created_at,
  p.full_name AS patient_name,
  p.city AS patient_city
FROM public.appointments a
JOIN public.profiles p ON a.patient_id = p.id
WHERE a.status = 'pending';

-- Grant access to authenticated users (doctors)
GRANT SELECT ON public.doctor_pending_appointments TO authenticated;