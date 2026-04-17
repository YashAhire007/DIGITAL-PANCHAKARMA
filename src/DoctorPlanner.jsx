"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "react-router-dom"
import {
  Calendar,
  ChevronRight,
  Send,
  Check,
  Leaf,
  AlertCircle,
  Trash2,
  Edit2,
  Loader,
  ArrowLeft,
} from "lucide-react"
import { supabase } from "./supabaseClient"

export default function DoctorPlanner({ patientId: patientIdProp }) {
  const [searchParams] = useSearchParams()
  const patientIdFromUrl = searchParams.get("patientId")
  
  // View state management
  const [viewMode, setViewMode] = useState('grid')
  const [selectedPatientId, setSelectedPatientId] = useState(null)
  const [editingPlanId, setEditingPlanId] = useState(null)
  
  const [wizardStep, setWizardStep] = useState(1)
  const [patientName, setPatientName] = useState("Patient")
  const [doctorId, setDoctorId] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoadingUser, setIsLoadingUser] = useState(true)
  const [successMessage, setSuccessMessage] = useState("")
  const [errorMessage, setErrorMessage] = useState("")
  const [allPlans, setAllPlans] = useState([])
  const [isLoadingAllPlans, setIsLoadingAllPlans] = useState(false)
  
  const [phases, setPhases] = useState([
    {
      id: 1,
      name: "Purvakarma",
      subtitle: "(Prep)",
      startDate: "",
      endDate: "",
      therapies: "",
      herbalPrescription: "",
      notes: "",
    },
    {
      id: 2,
      name: "Pradhanakarma",
      subtitle: "(Main)",
      startDate: "",
      endDate: "",
      therapies: "",
      herbalPrescription: "",
      notes: "",
    },
    {
      id: 3,
      name: "Paschatkarma",
      subtitle: "(Post-Care)",
      startDate: "",
      endDate: "",
      therapies: "",
      herbalPrescription: "",
      notes: "",
    },
  ])

  // Fetch doctor ID on mount
  useEffect(() => {
    let isMounted = true
    
    const fetchUserData = async () => {
      setIsLoadingUser(true)
      try {
        const { data: { user } } = await supabase.auth.getUser()
        
        if (!isMounted) return
        
        if (user) {
          setDoctorId(user.id)
          await fetchAllPlansForDoctor(user.id)
        }
      } catch (error) {
        console.error('Error fetching user data:', error)
        if (isMounted) {
          setErrorMessage('Failed to load user data')
        }
      } finally {
        if (isMounted) {
          setIsLoadingUser(false)
        }
      }
    }

    fetchUserData()
    
    return () => {
      isMounted = false
    }
  }, [])

  // Fetch all treatment plans for the current doctor
  const fetchAllPlansForDoctor = async (currentDoctorId) => {
    setIsLoadingAllPlans(true)
    try {
      // Step 1: Fetch all plans
      const { data: plans, error } = await supabase
        .from("treatment_plans")
        .select('*')
        .eq("doctor_id", currentDoctorId)
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Error fetching all plans:", error)
        setErrorMessage("Failed to load treatment plans")
        return
      }

      // Step 2: Extract unique patient IDs
      const patientIds = [...new Set(plans?.map(plan => plan.patient_id).filter(Boolean))]

      // Step 3: Fetch patient names from profiles
      let patientNamesMap = {}
      if (patientIds.length > 0) {
        const { data: profilesData } = await supabase
          .from("profiles")
          .select("id, full_name")
          .in("id", patientIds)

        if (profilesData) {
          patientNamesMap = profilesData.reduce((acc, profile) => {
            acc[profile.id] = profile.full_name
            return acc
          }, {})
        }
      }

      // Step 4: Map patient names back into plans
      const plansWithNames = plans?.map(plan => ({
        ...plan,
        patient_name: patientNamesMap[plan.patient_id] || "Unknown Patient"
      })) || []

      setAllPlans(plansWithNames)
    } catch (err) {
      console.error("Error:", err)
      setErrorMessage("Failed to load treatment plans")
    } finally {
      setIsLoadingAllPlans(false)
    }
  }

  // Handle input changes for each phase
  const handlePhaseChange = (phaseId, field, value) => {
    setPhases((prevPhases) =>
      prevPhases.map((phase) =>
        phase.id === phaseId ? { ...phase, [field]: value } : phase
      )
    )
  }

  // Clear form and reset to default state
  const clearForm = () => {
    setPhases([
      {
        id: 1,
        name: "Purvakarma",
        subtitle: "(Prep)",
        startDate: "",
        endDate: "",
        therapies: "",
        herbalPrescription: "",
        notes: "",
      },
      {
        id: 2,
        name: "Pradhanakarma",
        subtitle: "(Main)",
        startDate: "",
        endDate: "",
        therapies: "",
        herbalPrescription: "",
        notes: "",
      },
      {
        id: 3,
        name: "Paschatkarma",
        subtitle: "(Post-Care)",
        startDate: "",
        endDate: "",
        therapies: "",
        herbalPrescription: "",
        notes: "",
      },
    ])
    setWizardStep(1)
    setSelectedPatientId(null)
    setEditingPlanId(null)
    setPatientName("Patient")
    setSuccessMessage("")
    setErrorMessage("")
  }

  // Handle edit - populate form and switch to form view
  const handleEdit = (plan) => {
    if (!plan) return
    
    // Store the plan ID for updating
    setEditingPlanId(plan.id)
    
    // Set the patient ID
    setSelectedPatientId(plan.patient_id)
    
    // Populate all form fields from the plan_details JSON
    if (plan.plan_details?.phases && Array.isArray(plan.plan_details.phases)) {
      const populatedPhases = phases.map((defaultPhase) => {
        const savedPhase = plan.plan_details.phases.find(p => p.id === defaultPhase.id)
        if (savedPhase) {
          return {
            ...defaultPhase,
            startDate: savedPhase.startDate || '',
            endDate: savedPhase.endDate || '',
            therapies: savedPhase.therapies || '',
            herbalPrescription: savedPhase.herbalPrescription || '',
            notes: savedPhase.notes || ''
          }
        }
        return defaultPhase
      })
      setPhases(populatedPhases)
    }
    
    // Reset wizard to first step
    setWizardStep(1)
    
    // Switch to form view
    setViewMode('form')
    
    // Clear messages
    setSuccessMessage('')
    setErrorMessage('')
  }

  // Handle cancel - clear form and go back to grid
  const handleCancel = () => {
    clearForm()
    setViewMode('grid')
  }

  // Create new plan - clear form and switch to form view
  const handleCreateNew = (pId) => {
    clearForm()
    setSelectedPatientId(pId)
    setViewMode('form')
  }

  // Send plan to Supabase (non-blocking)
  const handleSendPlan = async () => {
    if (!selectedPatientId || !doctorId) {
      setErrorMessage("Missing patient or doctor information")
      return
    }

    setIsSubmitting(true)
    setErrorMessage("")
    setSuccessMessage("")

    setTimeout(async () => {
      try {
        const planPayload = {
          patient_id: selectedPatientId,
          doctor_id: doctorId,
          plan_details: {
            phases: phases.map(({ id, name, subtitle, startDate, endDate, therapies, herbalPrescription, notes }) => ({
              id,
              name,
              subtitle,
              startDate,
              endDate,
              therapies,
              herbalPrescription,
              notes,
            })),
          },
          status: "pending",
        }

        let error

        if (editingPlanId) {
          // UPDATE existing plan
          const { error: updateError } = await supabase
            .from("treatment_plans")
            .update(planPayload)
            .eq("id", editingPlanId)

          error = updateError
        } else {
          // INSERT new plan
          const { error: insertError } = await supabase
            .from("treatment_plans")
            .insert([planPayload])

          error = insertError
        }

        if (error) {
          throw error
        }

        setSuccessMessage(
          editingPlanId 
            ? "Treatment plan updated successfully!" 
            : "Treatment plan sent to patient successfully!"
        )
        
        // Refresh plans list
        await fetchAllPlansForDoctor(doctorId)
        
        // Clear form and switch back to grid view
        setTimeout(() => {
          clearForm()
          setViewMode('grid')
          setSuccessMessage("")
        }, 2000)
      } catch (error) {
        console.error("Error sending plan:", error)
        setErrorMessage(error.message || "Failed to send treatment plan")
      } finally {
        setIsSubmitting(false)
      }
    }, 0)
  }

  // Delete plan from grid view (non-blocking)
  const handleDeletePlan = async (planId) => {
    if (!window.confirm("Delete this treatment plan? This action cannot be undone.")) return

    // Optimistically update UI
    setAllPlans((prevPlans) => prevPlans.filter((plan) => plan.id !== planId))
    setSuccessMessage("Treatment plan deleted successfully!")

    try {
      const { error } = await supabase
        .from("treatment_plans")
        .delete()
        .eq("id", planId)

      if (error) {
        throw error
      }

      setTimeout(() => {
        setSuccessMessage("")
      }, 2000)
    } catch (error) {
      console.error("Error deleting plan:", error)
      setErrorMessage(error.message || "Failed to delete treatment plan")
      // Revert optimistic update on error
      await fetchAllPlansForDoctor(doctorId)
    }
  }

  const currentPhase = phases[wizardStep - 1]

  // Show loading state
  if (isLoadingUser || isLoadingAllPlans) {
    return (
      <div className="min-h-screen bg-[#e8f5e9] p-6 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader className="h-8 w-8 text-[#2d5a3d] animate-spin" />
          <span className="text-[#2d5a3d]">Loading treatment plans...</span>
        </div>
      </div>
    )
  }

  // GRID VIEW - Show all plans
  if (viewMode === 'grid') {
    return (
      <div className="min-h-screen bg-[#e8f5e9] p-6">
        {/* Header */}
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2d5a3d]">
            <Leaf className="h-5 w-5 text-white" />
          </div>
          <span className="text-sm font-semibold uppercase tracking-wide text-[#2d5a3d]">
            Digital Panchakarma
          </span>
        </div>

        {/* Messages */}
        {successMessage && (
          <div className="mb-6 rounded-2xl bg-green-100 p-4 text-green-800 flex items-center gap-2 max-w-4xl mx-auto">
            <Check className="h-5 w-5" />
            <span>{successMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div className="mb-6 rounded-2xl bg-red-100 p-4 text-red-800 flex items-center gap-2 max-w-4xl mx-auto">
            <AlertCircle className="h-5 w-5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="mx-auto max-w-6xl">
          {/* Title */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[#2d5a3d] mb-2">
              All Treatment Plans
            </h1>
            <p className="text-[#2d5a3d]/70">
              {allPlans.length === 0
                ? "You haven't created any treatment plans yet. Select a patient from the appointments to get started."
                : `You have ${allPlans.length} treatment plan${allPlans.length !== 1 ? "s" : ""}`}
            </p>
          </div>

          {/* Plans Grid */}
          {allPlans.length === 0 ? (
            <div className="rounded-3xl bg-white p-12 shadow-sm text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e8f5e9] mx-auto mb-4">
                <AlertCircle className="h-8 w-8 text-[#2d5a3d]" />
              </div>
              <h2 className="text-2xl font-bold text-[#2d5a3d] mb-2">
                No Treatment Plans Yet
              </h2>
              <p className="text-[#2d5a3d]/70 mb-6">
                To create your first treatment plan, select a patient from the <strong>"All Appointments"</strong> tab and click <strong>"Create Treatment Plan"</strong>.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {allPlans.map((plan) => {
                const planPhases = plan.plan_details?.phases || []
                const firstPhase = planPhases[0]
                const lastPhase = planPhases[planPhases.length - 1]

                return (
                  <div
                    key={plan.id}
                    className="rounded-2xl bg-white shadow-sm border-2 border-[#e8f5e9] hover:border-[#d4e8d4] transition-all overflow-hidden"
                  >
                    {/* Card Header */}
                    <div className="bg-gradient-to-r from-[#2d5a3d] to-[#1e3d2a] p-4 text-white">
                      <h3 className="text-lg font-bold mb-1">
                        {plan.patient_name}
                      </h3>
                      <div className="flex items-center justify-between text-sm">
                        <span className="bg-[#e8f5e9]/20 text-[#e8f5e9] px-3 py-1 rounded-full capitalize">
                          {plan.status}
                        </span>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-4">
                      {/* Dates */}
                      <div className="mb-4 pb-4 border-b border-[#e8f5e9]">
                        <p className="text-xs text-[#2d5a3d]/60 uppercase font-semibold mb-2">
                          Treatment Duration
                        </p>
                        <div className="flex items-center gap-2 text-sm text-[#2d5a3d]">
                          <Calendar className="h-4 w-4 text-[#2d5a3d]/50" />
                          <span>
                            {firstPhase?.startDate && lastPhase?.endDate
                              ? `${firstPhase.startDate} to ${lastPhase.endDate}`
                              : "Dates not specified"}
                          </span>
                        </div>
                      </div>

                      {/* Phases Summary */}
                      <div className="mb-4">
                        <p className="text-xs text-[#2d5a3d]/60 uppercase font-semibold mb-3">
                          Phases ({planPhases.length})
                        </p>
                        <div className="space-y-2">
                          {planPhases.map((phase) => (
                            <div
                              key={phase.id}
                              className="flex items-center gap-2 text-sm"
                            >
                              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#d4e8d4] text-xs font-bold text-[#2d5a3d]">
                                {phase.id}
                              </span>
                              <span className="font-medium text-[#2d5a3d]">
                                {phase.name}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2 pt-4 border-t border-[#e8f5e9]">
                        <button
                          onClick={() => handleEdit(plan)}
                          className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-[#2d5a3d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1e3d2a] transition-all"
                        >
                          <Edit2 className="h-4 w-4" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeletePlan(plan.id)}
                          className="flex items-center justify-center gap-2 rounded-lg border-2 border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 transition-all"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    )
  }

  // FORM VIEW - Phase-based wizard
  return (
    <div className="min-h-screen bg-[#e8f5e9] p-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2d5a3d]">
            <Leaf className="h-5 w-5 text-white" />
          </div>
          <span className="text-sm font-semibold uppercase tracking-wide text-[#2d5a3d]">
            Digital Panchakarma
          </span>
        </div>
        <button
          onClick={handleCancel}
          className="flex items-center gap-2 rounded-full border-2 border-[#2d5a3d] px-4 py-2 text-sm font-medium text-[#2d5a3d] transition-all hover:bg-[#2d5a3d] hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Plans
        </button>
      </div>

      <div className="mx-auto max-w-3xl">
        <div className="mb-6 rounded-2xl bg-[#d4e8d4] p-4">
          <h1 className="text-xl font-bold text-[#2d5a3d]">
            {editingPlanId ? "Edit Treatment Plan" : "Create Treatment Plan"}
          </h1>
          <p className="mt-1 text-sm text-[#2d5a3d]/70">
            {editingPlanId ? "Update the Panchakarma treatment protocol" : "Design a personalized Panchakarma treatment protocol"}
          </p>
        </div>

        {/* Messages */}
        {successMessage && (
          <div className="mb-6 rounded-2xl bg-green-100 p-4 text-green-800 flex items-center gap-2">
            <Check className="h-5 w-5" />
            <span>{successMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div className="mb-6 rounded-2xl bg-red-100 p-4 text-red-800 flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Wizard Steps */}
        <div className="mb-6 flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm">
          {phases.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <button
                onClick={() => setWizardStep(step.id)}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all ${
                  wizardStep === step.id
                    ? "bg-[#2d5a3d] text-white"
                    : wizardStep > step.id
                      ? "bg-[#d4e8d4] text-[#2d5a3d]"
                      : "bg-[#e8f5e9] text-[#2d5a3d]/60"
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                    wizardStep === step.id
                      ? "bg-white text-[#2d5a3d]"
                      : wizardStep > step.id
                        ? "bg-[#2d5a3d] text-white"
                        : "bg-[#d4e8d4] text-[#2d5a3d]"
                  }`}
                >
                  {wizardStep > step.id ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    step.id
                  )}
                </span>
                <span className="hidden sm:inline">
                  {step.name} {step.subtitle}
                </span>
                <span className="sm:hidden">{step.id}</span>
              </button>
              {index < phases.length - 1 && (
                <ChevronRight className="mx-2 h-4 w-4 text-[#2d5a3d]/40" />
              )}
            </div>
          ))}
        </div>

        {/* Form Card */}
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-[#2d5a3d]">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#d4e8d4]">
              {wizardStep}
            </span>
            {currentPhase.name} Phase Configuration
          </h2>

          {/* Date Range */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium text-[#2d5a3d]">
              Date Range
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1">
                <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2d5a3d]/50" />
                <input
                  type="date"
                  value={currentPhase.startDate}
                  onChange={(e) =>
                    handlePhaseChange(wizardStep, "startDate", e.target.value)
                  }
                  className="w-full rounded-xl border-2 border-[#d4e8d4] bg-[#e8f5e9]/50 py-3 pl-10 pr-4 text-sm text-[#2d5a3d] outline-none transition-colors focus:border-[#2d5a3d]"
                />
              </div>
              <span className="text-[#2d5a3d]/50">to</span>
              <div className="relative flex-1">
                <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2d5a3d]/50" />
                <input
                  type="date"
                  value={currentPhase.endDate}
                  onChange={(e) =>
                    handlePhaseChange(wizardStep, "endDate", e.target.value)
                  }
                  className="w-full rounded-xl border-2 border-[#d4e8d4] bg-[#e8f5e9]/50 py-3 pl-10 pr-4 text-sm text-[#2d5a3d] outline-none transition-colors focus:border-[#2d5a3d]"
                />
              </div>
            </div>
          </div>

          {/* Therapies & Treatments */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium text-[#2d5a3d]">
              Therapies & Treatments
            </label>
            <textarea
              placeholder="List the therapies and treatments for this phase (e.g., Snehana, Swedana, Abhyanga, Shirodhara)..."
              rows={4}
              value={currentPhase.therapies}
              onChange={(e) =>
                handlePhaseChange(wizardStep, "therapies", e.target.value)
              }
              className="w-full resize-none rounded-xl border-2 border-[#d4e8d4] bg-[#e8f5e9]/50 p-4 text-sm text-[#2d5a3d] outline-none transition-colors placeholder:text-[#2d5a3d]/40 focus:border-[#2d5a3d]"
            />
          </div>

          {/* Herbal Prescriptions */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium text-[#2d5a3d]">
              Herbal Prescriptions (Aushadhi)
            </label>
            <textarea
              placeholder="List herbal medicines and prescriptions for this phase (e.g., Triphala, Ashwagandha, dosage instructions)..."
              rows={4}
              value={currentPhase.herbalPrescription}
              onChange={(e) =>
                handlePhaseChange(
                  wizardStep,
                  "herbalPrescription",
                  e.target.value
                )
              }
              className="w-full resize-none rounded-xl border-2 border-[#d4e8d4] bg-[#e8f5e9]/50 p-4 text-sm text-[#2d5a3d] outline-none transition-colors placeholder:text-[#2d5a3d]/40 focus:border-[#2d5a3d]"
            />
          </div>

          {/* Doctor's Notes */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium text-[#2d5a3d]">
              Doctor&apos;s Diet & Lifestyle Notes
            </label>
            <textarea
              value={currentPhase.notes}
              onChange={(e) =>
                handlePhaseChange(wizardStep, "notes", e.target.value)
              }
              placeholder="Add specific dietary recommendations, lifestyle modifications, and any precautions for this phase..."
              rows={4}
              className="w-full resize-none rounded-xl border-2 border-[#d4e8d4] bg-[#e8f5e9]/50 p-4 text-sm text-[#2d5a3d] outline-none transition-colors placeholder:text-[#2d5a3d]/40 focus:border-[#2d5a3d]"
            />
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={() => {
                if (wizardStep === 1) {
                  handleCancel()
                } else {
                  setWizardStep((prev) => Math.max(1, prev - 1))
                }
              }}
              className="rounded-full border-2 border-[#d4e8d4] px-6 py-3 text-sm font-medium text-[#2d5a3d] transition-all hover:bg-[#e8f5e9]"
            >
              {wizardStep === 1 ? "Cancel" : "Previous Phase"}
            </button>

            {wizardStep < 3 ? (
              <button
                onClick={() =>
                  setWizardStep((prev) => Math.min(3, prev + 1))
                }
                className="flex items-center gap-2 rounded-full bg-[#2d5a3d] px-6 py-3 text-sm font-medium text-white shadow-md transition-all hover:bg-[#1e3d2a]"
              >
                Next Phase
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={handleSendPlan}
                disabled={isSubmitting}
                className="flex items-center gap-2 rounded-full bg-[#2d5a3d] px-8 py-3 text-sm font-bold text-white shadow-lg transition-all hover:bg-[#1e3d2a] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="h-4 w-4" />
                {isSubmitting ? "Saving..." : editingPlanId ? "Update Plan" : "Send Plan to Patient"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
