"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import {
  Check,
  MessageCircle,
  Leaf,
  AlertCircle,
  Loader,
} from "lucide-react"
import { supabase } from "./supabaseClient"

export default function PatientPlan() {
  const navigate = useNavigate()
  const [plan, setPlan] = useState(null)
  const [doctorName, setDoctorName] = useState("Your Doctor")
  const [isLoading, setIsLoading] = useState(true)
  const [isApproving, setIsApproving] = useState(false)
  const [error, setError] = useState(null)
  const [successMessage, setSuccessMessage] = useState("")
  const [approval, setApproval] = useState(null)

  // Fetch treatment plan on mount
  useEffect(() => {
    const fetchPlan = async () => {
      try {
        setIsLoading(true)
        setError(null)

        // Get current logged-in patient
        const {
          data: { user },
        } = await supabase.auth.getUser()
        if (!user) {
          throw new Error("Not authenticated")
        }

        // Fetch the latest treatment plan for this patient
        const { data: planData, error: planError } = await supabase
          .from("treatment_plans")
          .select("*")
          .eq("patient_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle()

        if (planError) {
          throw planError
        }

        if (!planData) {
          // No plan found - this is OK, will show graceful UI
          setIsLoading(false)
          return
        }

        setPlan(planData)
        setApproval(planData.status)

        // Fetch doctor name
        const { data: doctorData } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", planData.doctor_id)
          .single()

        if (doctorData) {
          setDoctorName(doctorData.full_name || "Your Doctor")
        }
      } catch (err) {
        console.error("Error fetching plan:", err)
        setError(err.message || "Failed to load treatment plan")
      } finally {
        setIsLoading(false)
      }
    }

    fetchPlan()
  }, [])

  // Handle plan approval
  const handleApprove = async () => {
    if (!plan) return

    setIsApproving(true)
    setError(null)
    setSuccessMessage("")

    try {
      const { error: updateError } = await supabase
        .from("treatment_plans")
        .update({ status: "approved" })
        .eq("id", plan.id)

      if (updateError) {
        throw updateError
      }

      setPlan({ ...plan, status: "approved" })
      setApproval("approved")
      setSuccessMessage(
        "Treatment plan approved! Your doctor has been notified."
      )

      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage("")
      }, 3000)
    } catch (err) {
      console.error("Error approving plan:", err)
      setError(err.message || "Failed to approve treatment plan")
    } finally {
      setIsApproving(false)
    }
  }



  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#e8f5e9] p-6 flex items-center justify-center">
        <div className="w-full max-w-4xl flex flex-col items-center gap-4">
          <Loader className="h-8 w-8 text-[#2d5a3d] animate-spin" />
          <span className="text-[#2d5a3d]">Loading your treatment plan...</span>
        </div>
      </div>
    )
  }

  // Show graceful UI when no plan exists
  if (!plan) {
    return (
      <div className="min-h-screen bg-[#e8f5e9] p-6 flex items-center justify-center">
        {/* Header */}
        <div className="w-full max-w-4xl">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2d5a3d]">
              <Leaf className="h-5 w-5 text-white" />
            </div>
            <span className="text-sm font-semibold uppercase tracking-wide text-[#2d5a3d]">
              Digital Panchakarma
            </span>
          </div>

          <div className="rounded-3xl bg-white p-8 shadow-sm text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e8f5e9] mx-auto mb-4">
              <Leaf className="h-8 w-8 text-[#2d5a3d]" />
            </div>
            <h2 className="text-2xl font-bold text-[#2d5a3d] mb-2">
              No Treatment Plans Yet
            </h2>
            <p className="text-[#2d5a3d]/70 mb-6">
              Your doctor will send your personalized treatment plan here once it is ready. Check back soon!
            </p>
            <div className="rounded-2xl bg-[#e8f5e9] p-4 text-left">
              <p className="text-sm font-semibold text-[#2d5a3d] mb-2">What to expect:</p>
              <ul className="space-y-2 text-sm text-[#2d5a3d]/80">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#2d5a3d]" />
                  Your doctor will create a personalized Panchakarma treatment plan
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#2d5a3d]" />
                  The plan will appear here automatically when shared with you
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#2d5a3d]" />
                  You can then review and approve it to begin your treatment
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error && !plan) {
    return (
      <div className="min-h-screen bg-[#e8f5e9] p-6">
        <div className="mx-auto max-w-3xl rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3 text-red-600 mb-4">
            <AlertCircle className="h-6 w-6" />
            <span className="font-semibold">{error}</span>
          </div>
        </div>
      </div>
    )
  }

  const phases = plan.plan_details?.phases || []

  return (
    <div className="min-h-screen bg-[#e8f5e9] p-6">
      {/* Header */}
      <div className="w-full max-w-4xl mx-auto">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2d5a3d]">
            <Leaf className="h-5 w-5 text-white" />
          </div>
          <span className="text-sm font-semibold uppercase tracking-wide text-[#2d5a3d]">
            Digital Panchakarma
          </span>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm">
          {/* Header with Doctor Info */}
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#d4e8d4]">
              <Leaf className="h-6 w-6 text-[#2d5a3d]" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#2d5a3d]">
                Your Treatment Plan
              </h2>
              <p className="text-sm text-[#2d5a3d]/70">
                Created by {doctorName}
              </p>
            </div>
          </div>

          {/* Status Badge */}
          {approval === "approved" && (
            <div className="mb-6 rounded-2xl bg-green-100 p-4 flex items-center gap-2 text-green-800">
              <Check className="h-5 w-5" />
              <span className="font-medium">Plan approved! Your treatment will begin soon.</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-6 rounded-2xl bg-green-100 p-4 flex items-center gap-2 text-green-800">
              <Check className="h-5 w-5" />
              <span>{successMessage}</span>
            </div>
          )}

          {error && (
            <div className="mb-6 rounded-2xl bg-red-100 p-4 flex items-center gap-2 text-red-800">
              <AlertCircle className="h-5 w-5" />
              <span>{error}</span>
            </div>
          )}

          {/* Plan Overview */}
          <div className="mb-6 rounded-2xl bg-[#e8f5e9] p-4">
            <h3 className="mb-3 font-semibold text-[#2d5a3d]">
              Your Personalized Panchakarma Treatment Program
            </h3>
            <p className="mb-4 text-sm text-[#2d5a3d]/80">
              A comprehensive treatment program designed by your doctor to restore
              balance to your body and mind through authentic Ayurvedic therapies.
            </p>

            {/* Phase Cards */}
            {phases.length > 0 ? (
              <div className="space-y-3">
                {phases.map((phase) => (
                  <div
                    key={phase.id}
                    className="rounded-xl border-2 border-[#d4e8d4] bg-white p-4"
                  >
                    {/* Phase Header */}
                    <div className="mb-3 flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2d5a3d] text-xs font-bold text-white">
                          {phase.id}
                        </span>
                        <div>
                          <span className="font-semibold text-[#2d5a3d]">
                            {phase.name} {phase.subtitle}
                          </span>
                          {phase.startDate && phase.endDate && (
                            <p className="text-xs text-[#2d5a3d]/60 mt-0.5">
                              {phase.startDate} to {phase.endDate}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Therapies */}
                    {phase.therapies && (
                      <div className="mb-3">
                        <p className="text-xs font-medium text-[#2d5a3d]/60 mb-1">
                          Therapies
                        </p>
                        <p className="text-sm text-[#2d5a3d]/80 whitespace-pre-wrap">
                          {phase.therapies}
                        </p>
                      </div>
                    )}

                    {/* Herbal Prescriptions */}
                    {phase.herbalPrescription && (
                      <div className="mb-3">
                        <p className="text-xs font-medium text-[#2d5a3d]/60 mb-1">
                          Herbal Prescriptions
                        </p>
                        <p className="text-sm text-[#2d5a3d]/80 whitespace-pre-wrap">
                          {phase.herbalPrescription}
                        </p>
                      </div>
                    )}

                    {/* Notes */}
                    {phase.notes && (
                      <div>
                        <p className="text-xs font-medium text-[#2d5a3d]/60 mb-1">
                          Lifestyle Guidelines
                        </p>
                        <p className="text-sm text-[#2d5a3d]/80 whitespace-pre-wrap">
                          {phase.notes}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#2d5a3d]/70">
                No phase details available
              </p>
            )}
          </div>

          {/* General Guidelines */}
          <div className="mb-6 rounded-2xl border-2 border-[#d4e8d4] p-4">
            <h4 className="mb-2 font-semibold text-[#2d5a3d]">
              Important Guidelines for Your Treatment
            </h4>
            <ul className="space-y-2 text-sm text-[#2d5a3d]/80">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#2d5a3d]" />
                Follow the prescribed dates and therapies carefully
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#2d5a3d]" />
                Take all herbal prescriptions exactly as instructed
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#2d5a3d]" />
                Maintain the recommended diet and lifestyle modifications
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#2d5a3d]" />
                Report any concerns or side effects to your doctor immediately
              </li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleApprove}
              disabled={isApproving || approval === "approved"}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#2d5a3d] px-6 py-3.5 text-sm font-bold text-white shadow-md transition-all hover:bg-[#1e3d2a] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isApproving ? (
                <>
                  <Loader className="h-5 w-5 animate-spin" />
                  Approving...
                </>
              ) : approval === "approved" ? (
                <>
                  <Check className="h-5 w-5" />
                  Plan Approved
                </>
              ) : (
                <>
                  <Check className="h-5 w-5" />
                  Approve & Start Treatment
                </>
              )}
            </button>
            <button
              onClick={() => {
                if (plan && plan.doctor_id) {
                  navigate(`?doctorId=${plan.doctor_id}&planId=${plan.id}`)
                }
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-[#2d5a3d] bg-white px-6 py-3.5 text-sm font-bold text-[#2d5a3d] transition-all hover:bg-[#e8f5e9]"
            >
              <MessageCircle className="h-5 w-5" />
              Have Questions? Discuss with Doctor
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
