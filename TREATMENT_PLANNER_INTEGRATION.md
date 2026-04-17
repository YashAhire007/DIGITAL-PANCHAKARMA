# Treatment Planner Component Integration Guide

## Overview

This guide explains how to integrate the new **DoctorPlanner** and **PatientPlan** components into your Digital Panchakarma application. These are split from the original prototype and are now production-ready with Supabase integration.

## Components Created

### 1. **DoctorPlanner.jsx** (`src/DoctorPlanner.jsx`)
- **Purpose**: Allows doctors to create a personalized Panchakarma treatment plan for a patient
- **Features**:
  - 3-phase wizard (Purvakarma, Pradhanakarma, Paschatkarma)
  - Collects dates, therapies, herbal prescriptions, and lifestyle notes for each phase
  - Saves plan to Supabase with patient and doctor IDs
  - Success/error messaging
  - Form reset after successful submission

### 2. **PatientPlan.jsx** (`src/PatientPlan.jsx`)
- **Purpose**: Allows patients to view their treatment plan and approve it
- **Features**:
  - Fetches patient's latest treatment plan from Supabase
  - Displays all 3 phases with associated data
  - Approve & Start Treatment button (updates plan status to "approved")
  - Shows doctor name and plan creation details
  - Loading, error, and success states

### 3. **treatment_plans_table.sql** (`treatment_plans_table.sql`)
- Creates the required Supabase table with proper RLS policies

---

## Step 1: Set Up the Database

### Run the SQL Migration

1. Open your Supabase Dashboard
2. Go to **SQL Editor** → **New Query**
3. Copy the contents of `treatment_plans_table.sql`
4. Paste and run the query

This creates:
- `public.treatment_plans` table with fields:
  - `id` (UUID primary key)
  - `patient_id` (UUID, references profiles)
  - `doctor_id` (UUID, references profiles)
  - `phase_data` (JSONB, stores all 3 phases)
  - `status` (TEXT: pending, approved, rejected, completed)
  - `created_at`, `updated_at` (timestamps)
- Row-Level Security (RLS) policies for data access

---

## Step 2: Integrate DoctorPlanner into Your App

### Option A: As a Standalone Route (Recommended)

Add to your `App.jsx` or router configuration:

```jsx
import DoctorPlanner from './src/DoctorPlanner'

// In your router:
{
  path: '/doctor/create-plan',
  element: <DoctorPlanner />
}
```

### Option B: Embed in Appointment Detail Page

When a doctor clicks on an appointment or selects a patient, navigate with the patient ID:

```jsx
import { useNavigate } from 'react-router-dom'

// From your appointment detail page:
const navigateToPlanner = (patientId) => {
  navigate(`/doctor/create-plan?patientId=${patientId}`)
}

// Button:
<button onClick={() => navigateToPlanner(appointment.patient_id)}>
  Create Treatment Plan
</button>
```

### Component Props

**DoctorPlanner** expects:
- `patientId` from URL query parameter: `?patientId=<uuid>`
- Automatically retrieves the doctor ID from authenticated user

---

## Step 3: Integrate PatientPlan into Your App

### Option A: As a Standalone Route (Recommended)

Add to your `App.jsx` or router configuration:

```jsx
import PatientPlan from './src/PatientPlan'

// In your router:
{
  path: '/patient/treatment-plan',
  element: <PatientPlan />
}
```

### Option B: Add as a Tab/Section in PatientDashboard

```jsx
import PatientPlan from './src/PatientPlan'

// In your PatientDashboard component:
const renderContent = () => {
  switch (activeTab) {
    case 'Home':
      return <PatientHome />
    case 'My Appointments':
      return <MyAppointments />
    case 'Treatment Plan':
      return <PatientPlan />
    case 'Health Dashboard':
      return <PatientHealthDashboard />
    default:
      return <PatientHome />
  }
}
```

Add the tab to your sidebar:

```jsx
const tabs = [
  { name: 'Home', icon: Home },
  { name: 'My Appointments', icon: Calendar },
  { name: 'Treatment Plan', icon: Leaf },  // Add this
  { name: 'Health Dashboard', icon: BarChart3 },
  { name: 'Profile', icon: User },
]
```

---

## Data Flow

### Doctor → Patient

```
1. Doctor creates a treatment plan in DoctorPlanner
   ↓
2. Plan is inserted into treatment_plans table with status="pending"
   - patient_id: (from URL param)
   - doctor_id: (from auth.user())
   - phase_data: JSON object with all 3 phases
   ↓
3. Patient sees the plan in PatientPlan component
   ↓
4. Patient clicks "Approve & Start Treatment"
   ↓
5. Plan status updated to "approved" in Supabase
```

### Phase Data Structure (Stored as JSON)

```json
{
  "phases": [
    {
      "id": 1,
      "name": "Purvakarma",
      "subtitle": "(Prep)",
      "startDate": "2024-04-15",
      "endDate": "2024-04-17",
      "therapies": "Snehana, Swedana, Abhyanga",
      "herbalPrescription": "Triphala - 1 tsp twice daily",
      "notes": "Avoid cold foods, maintain regular sleep"
    },
    // ... phase 2 and 3
  ]
}
```

---

## Styling

Both components preserve the **sage green Tailwind theme** from your prototype:

- **Primary Color**: `#2d5a3d` (sage green)
- **Background**: `#e8f5e9` (light sage)
- **Accent**: `#d4e8d4` (medium sage)
- **Secondary**: `#1e3d2a` (dark sage for hover)

All components use standard Tailwind classes with these custom colors for consistency across your application.

---

## State Management

Both components use React hooks (`useState`, `useEffect`):

- **DoctorPlanner**:
  - `phases` state stores all 3 phases
  - `wizardStep` tracks current phase (1-3)
  - `isSubmitting` prevents double-submit
  - Messages for success/error feedback

- **PatientPlan**:
  - `plan` state stores fetched plan data
  - `isLoading` for initial data fetch
  - `isApproving` for approval submission
  - Messages for feedback

---

## error Handling

Both components include:

- **Loading States**: Show spinner while fetching data
- **Error Messages**: Display user-friendly errors
- **Success Messages**: Auto-dismiss after 3 seconds
- **Network Error Handling**: Catch and display Supabase errors
- **Missing Data**: Handle cases where plan/patient not found

---

## Security (RLS Policies)

The Supabase RLS policies ensure:

- **Doctors** can only:
  - View plans they created
  - Create new plans

- **Patients** can only:
  - View their own plans
  - Update their own plans (approve/reject)

No cross-patient data leakage is possible.

---

## Routing Integration Example

Here's how to integrate both in your main router:

```jsx
// App.jsx or router setup
import DoctorPlanner from './src/DoctorPlanner'
import PatientPlan from './src/PatientPlan'

const router = [
  {
    path: '/doctor-dashboard',
    element: <DoctorDashboard />,
    children: [
      { path: 'create-plan', element: <DoctorPlanner /> },
      // ... other routes
    ]
  },
  {
    path: '/patient-dashboard',
    element: <PatientDashboard />,
    children: [
      { path: 'treatment-plan', element: <PatientPlan /> },
      // ... other routes
    ]
  }
]
```

---

## Next Steps (Optional Enhancements)

1. **Add Messaging**: Wire the "Have Questions?" button to a messaging system
2. **Plan History**: Show patient's previous plans
3. **Plan Timeline**: Add visual timeline for phases
4. **Notifications**: Notify doctor when patient approves plan
5. **PDF Export**: Allow download of plan as PDF
6. **Progress Tracking**: Track patient's progress through each phase

---

## Troubleshooting

### "Missing patient or doctor information"
- Ensure `patientId` is passed as URL query parameter for DoctorPlanner
- Check that user is authenticated for PatientPlan

### "No treatment plan found"
- Doctor needs to create a plan first in DoctorPlanner
- Patient's ID must match the authenticated user

### Supabase Errors
- Verify `treatment_plans` table exists (run the SQL migration)
- Check RLS policies are enabled
- Verify user authentication is working

---

## Files Modified/Created

- ✅ `src/DoctorPlanner.jsx` (NEW)
- ✅ `src/PatientPlan.jsx` (NEW)
- ✅ `treatment_plans_table.sql` (NEW - DB migration)
- 📝 `App.jsx` or router setup (TO BE UPDATED by you)

---

## API Reference

### DoctorPlanner

**Required Props:**
- None (uses URL params and auth)

**URL Parameters:**
- `?patientId={uuid}` - The patient ID to create a plan for

**Supabase Operations:**
- `INSERT` into `treatment_plans`
- `SELECT` from `profiles` (for patient name)

### PatientPlan

**Required Props:**
- None (uses auth)

**Supabase Operations:**
- `SELECT` from `treatment_plans` (fetch patient's plans)
- `SELECT` from `profiles` (fetch doctor name)
- `UPDATE` on `treatment_plans` (approve plan)

---

## Questions?

Refer to the component source code in `src/DoctorPlanner.jsx` and `src/PatientPlan.jsx` for detailed implementation notes.
