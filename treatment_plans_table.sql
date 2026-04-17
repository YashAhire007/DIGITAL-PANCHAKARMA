-- ============================================================
-- TREATMENT_PLANS TABLE
-- Store Panchakarma treatment plans created by doctors and reviewed by patients
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- Create the treatment_plans table
CREATE TABLE public.treatment_plans (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  doctor_id       UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Status to track the approval workflow
  status          TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'approved', 'rejected', 'completed')),
  
  -- All phase data stored as JSON object
  -- Structure: {
  --   "phases": [
  --     {
  --       "id": 1,
  --       "name": "Purvakarma",
  --       "startDate": "2024-04-15",
  --       "endDate": "2024-04-17",
  --       "therapies": "...",
  --       "herbalPrescription": "...",
  --       "notes": "..."
  --     },
  --     ... (phase 2 and 3)
  --   ]
  -- }
  phase_data      JSONB NOT NULL,
  
  -- Timestamps
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.treatment_plans ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Patients can view their own treatment plans
CREATE POLICY "treatment_plans_patient_read"
  ON public.treatment_plans FOR SELECT
  USING (auth.uid() = patient_id);

-- Doctors can view plans they created
CREATE POLICY "treatment_plans_doctor_read"
  ON public.treatment_plans FOR SELECT
  USING (auth.uid() = doctor_id);

-- Doctors can insert new plans
CREATE POLICY "treatment_plans_doctor_create"
  ON public.treatment_plans FOR INSERT
  WITH CHECK (auth.uid() = doctor_id);

-- Both patient and doctor can update (for approval)
CREATE POLICY "treatment_plans_update"
  ON public.treatment_plans FOR UPDATE
  USING (auth.uid() = patient_id OR auth.uid() = doctor_id);

-- Helpful indexes
CREATE INDEX idx_treatment_plans_patient ON public.treatment_plans(patient_id);
CREATE INDEX idx_treatment_plans_doctor ON public.treatment_plans(doctor_id);
CREATE INDEX idx_treatment_plans_status ON public.treatment_plans(status);
