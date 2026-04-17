-- Create doctors table
CREATE TABLE doctors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  clinic_address TEXT NOT NULL,
  distance TEXT NOT NULL,
  speciality TEXT NOT NULL,
  experience TEXT NOT NULL,
  education TEXT NOT NULL,
  rating NUMERIC NOT NULL,
  full_address TEXT NOT NULL,
  detailed_specialties TEXT[] NOT NULL,
  reviews JSONB NOT NULL
);

-- Create appointments table
CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES auth.users(id),
  doctor_id UUID NOT NULL REFERENCES doctors(id),
  appointment_date TIMESTAMP NOT NULL,
  problems_description TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- RLS policies for doctors
CREATE POLICY "Allow public read access to doctors" ON doctors
  FOR SELECT USING (true);

-- RLS policies for appointments
CREATE POLICY "Allow authenticated users to insert appointments" ON appointments
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow patients to view their own appointments" ON appointments
  FOR SELECT USING (auth.uid() = patient_id);

-- Insert dummy data for doctors
INSERT INTO doctors (name, clinic_address, distance, speciality, experience, education, rating, full_address, detailed_specialties, reviews) VALUES
('Dr. Aarav Sharma', '123 Ayurveda Lane, Nashik', '2 km away', 'Vamana, Virechana', '10 Years', 'BAMS from Ayurvedic University', 4.8, '123 Ayurveda Lane, Near Central Park, Nashik, Maharashtra 422001', ARRAY['Vamana (Therapeutic Vomiting)', 'Virechana (Purgation Therapy)', 'Basti (Enema Therapy)'], '[{"user": "Patient A", "rating": 5, "comment": "Excellent treatment! Highly recommend for Panchakarma therapies."}, {"user": "Patient B", "rating": 4, "comment": "Very knowledgeable doctor with great experience."}]'),
('Dr. Priya Patel', '456 Herbal Street, Nashik', '3.5 km away', 'Nasya, Raktamokshana', '8 Years', 'MD in Ayurveda from Nashik University', 4.6, '456 Herbal Street, Opposite Botanical Garden, Nashik, Maharashtra 422002', ARRAY['Nasya (Nasal Therapy)', 'Raktamokshana (Bloodletting)', 'Abhyanga (Oil Massage)'], '[{"user": "Patient C", "rating": 5, "comment": "Transformative experience with traditional healing."}, {"user": "Patient D", "rating": 4, "comment": "Professional and caring approach."}]'),
('Dr. Vikram Singh', '789 Wellness Road, Nashik', '1.8 km away', 'Basti, Shirodhara', '12 Years', 'BAMS and MD from Maharashtra Ayurvedic College', 4.9, '789 Wellness Road, Near Yoga Center, Nashik, Maharashtra 422003', ARRAY['Basti (Enema Therapy)', 'Shirodhara (Oil Pouring)', 'Panchakarma Detox'], '[{"user": "Patient E", "rating": 5, "comment": "Outstanding results and personalized care."}, {"user": "Patient F", "rating": 5, "comment": "Best Ayurvedic doctor in the area."}]'),
('Dr. Meera Joshi', '321 Healing Avenue, Nashik', '4 km away', 'Vamana, Nasya', '9 Years', 'BAMS from Nashik Ayurvedic Institute', 4.7, '321 Healing Avenue, Beside Ayurvedic Pharmacy, Nashik, Maharashtra 422004', ARRAY['Vamana (Therapeutic Vomiting)', 'Nasya (Nasal Therapy)', 'Marma Therapy'], '[{"user": "Patient G", "rating": 4, "comment": "Good experience, felt rejuvenated."}, {"user": "Patient H", "rating": 5, "comment": "Excellent diagnostic skills."}]');
  USING (auth.uid() = patient_id OR auth.uid() = doctor_id);

-- Health metrics: visible to the patient or assigned doctor
CREATE POLICY "health_metrics_own"    ON public.health_metrics FOR ALL
  USING (auth.uid() = patient_id OR auth.uid() = doctor_id);

-- ============================================================
-- Helpful indexes
-- ============================================================
CREATE INDEX idx_appointments_patient ON public.appointments(patient_id);
CREATE INDEX idx_appointments_doctor  ON public.appointments(doctor_id);
CREATE INDEX idx_health_metrics_patient ON public.health_metrics(patient_id);
