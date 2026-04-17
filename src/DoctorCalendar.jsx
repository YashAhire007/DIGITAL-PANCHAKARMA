"use client"

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Home,
  Calendar,
  BarChart3,
  User,
  LogOut,
  X,
  Leaf,
  Menu,
  ChevronLeft,
  ChevronRight,
  Clock,
  Trash2,
  Check,
  RefreshCw,
} from 'lucide-react';
import { supabase } from './supabaseClient';
import { formatDisplayDateDdMmYyyy, formatMonthRangeDdMmYyyy } from './formatDisplayDate';


// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================
function cn(...classes) {
  return classes.filter(Boolean).join(" ")
}

const formatLocalYmd = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const normalizeDate = (value) => {
  if (!value) return null;
  if (typeof value === 'string') {
    return value.includes('T') ? value.split('T')[0] : value;
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : formatLocalYmd(parsed);
};

const normalizeTimeForDb = (time) => {
  if (!time || typeof time !== 'string') return '10:00:00';
  const parts = time.split(':');
  if (parts.length === 2) {
    return `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}:00`;
  }
  if (parts.length >= 3) {
    const sec = String(parts[2] || '00').replace(/\D/g, '').slice(0, 2).padStart(2, '0');
    return `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}:${sec}`;
  }
  return '10:00:00';
};

const timeInputFromDb = (value) => {
  if (!value || typeof value !== 'string') return '10:00';
  return value.length >= 5 ? value.slice(0, 5) : '10:00';
};

const formatScheduledTimeDisplay = (value) => {
  if (value == null || value === '') return '—';
  if (typeof value !== 'string') return '—';
  const parts = value.split(':');
  const h = Number.parseInt(parts[0], 10);
  const min = Number.parseInt(parts[1], 10);
  if (Number.isNaN(h) || Number.isNaN(min)) return '—';
  const d = new Date(2000, 0, 1, h, min, 0);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
};

const scheduledTimeSortKey = (value) => {
  if (!value || typeof value !== 'string') return 0;
  const normalized = normalizeTimeForDb(value);
  const [hh, mm, ss] = normalized.split(':').map((n) => Number.parseInt(n, 10));
  if (Number.isNaN(hh)) return 0;
  return hh * 3600 + (Number.isNaN(mm) ? 0 : mm) * 60 + (Number.isNaN(ss) ? 0 : ss);
};

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const HISTORY_STATUSES = ['rejected', 'cancelled', 'completed'];

// ============================================================================
// APPOINTMENT CALENDAR COMPONENT
// ============================================================================
function AppointmentCalendar({
  selectedDate,
  onDateSelect,
  appointmentDates = [],
}) {
  const [currentMonth, setCurrentMonth] = useState(new Date(selectedDate))

  const getDaysInMonth = (date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDay = firstDay.getDay()

    const days = []

    for (let i = 0; i < startingDay; i++) {
      days.push(null)
    }

    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i)
    }

    return days
  }

  const formatMonthYear = (date) => {
    const start = new Date(date.getFullYear(), date.getMonth(), 1)
    const end = new Date(date.getFullYear(), date.getMonth() + 1, 0)
    return `${start.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }).replace(/\//g, "-")} – ${end.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }).replace(/\//g, "-")}`
  }

  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))
  }

  const goToNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))
  }

  const isToday = (day) => {
    const today = new Date()
    return (
      day === today.getDate() &&
      currentMonth.getMonth() === today.getMonth() &&
      currentMonth.getFullYear() === today.getFullYear()
    )
  }

  const isSelected = (day) => {
    return (
      day === selectedDate.getDate() &&
      currentMonth.getMonth() === selectedDate.getMonth() &&
      currentMonth.getFullYear() === selectedDate.getFullYear()
    )
  }

  const hasAppointment = (day) => {
    return appointmentDates.some(
      (date) =>
        date.getDate() === day &&
        date.getMonth() === currentMonth.getMonth() &&
        date.getFullYear() === currentMonth.getFullYear()
    )
  }

  const handleDateClick = (day) => {
    const newDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
    onDateSelect(newDate)
  }

  const days = getDaysInMonth(currentMonth)

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#a5d6a7] h-full">
      <h2 className="text-lg font-bold text-[#1a3e1a] mb-3">Calendar</h2>

      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={goToPreviousMonth}
          className="p-1.5 hover:bg-[#e8f5e9] rounded-full transition-colors border border-[#a5d6a7]"
        >
          <ChevronLeft className="w-4 h-4 text-[#2e7d32]" />
        </button>
        <span className="text-xs font-semibold text-[#0d7a3f]">{formatMonthYear(currentMonth)}</span>
        <button
          onClick={goToNextMonth}
          className="p-1.5 hover:bg-[#e8f5e9] rounded-full transition-colors border border-[#a5d6a7]"
        >
          <ChevronRight className="w-4 h-4 text-[#2e7d32]" />
        </button>
      </div>

      {/* Day Headers */}
      <div className="grid grid-cols-7 mb-1">
        {DAYS.map((day) => (
          <div key={day} className="text-center text-xs font-semibold text-[#0d7a3f] py-1">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Days */}
      <div className="grid grid-cols-7">
        {days.map((day, index) => (
          <div key={index} className="flex items-center justify-center py-0.5">
            {day !== null && (
              <button
                onClick={() => handleDateClick(day)}
                className={cn(
                  "w-8 h-8 rounded-full text-sm font-medium transition-all relative",
                  isSelected(day)
                    ? "bg-[#0d7a3f] text-white shadow-md"
                    : isToday(day)
                    ? "bg-[#c8e6c9] text-[#1a3e1a]"
                    : hasAppointment(day)
                    ? "text-[#0d7a3f] font-bold"
                    : "text-[#1a3e1a] hover:bg-[#e8f5e9]"
                )}
              >
                {day}
                {hasAppointment(day) && !isSelected(day) && (
                  <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#0d7a3f]" />
                )}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ============================================================================
// SCHEDULE APPOINTMENT COMPONENT
// ============================================================================
function ScheduleAppointment({
  selectedAppointment,
  selectedDate,
  time,
  onTimeChange,
  onApprove,
  dayAppointments,
}) {
  const formatDate = (date) => {
    return date
      .toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
      .replace(/\//g, "-")
  }

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#a5d6a7] h-full flex flex-col">
      <h2 className="text-lg font-bold text-[#1a3e1a] mb-4">Schedule Appointment</h2>

      {/* Selected Appointment */}
      <div className="mb-3">
        <label className="text-sm font-medium text-[#2e7d32]">Selected Appointment</label>
        <p className="text-base text-[#1a3e1a] mt-0.5">
          {selectedAppointment ? selectedAppointment.patientName : "None selected"}
        </p>
      </div>

      {/* Selected Date */}
      <div className="mb-3">
        <label className="text-sm font-medium text-[#2e7d32]">Selected Date</label>
        <p className="text-base text-[#1a3e1a] mt-0.5">{formatDate(selectedDate)}</p>
      </div>

      {/* Time Input */}
      <div className="mb-4">
        <label className="text-sm font-medium text-[#2e7d32]">Time</label>
        <div className="relative mt-0.5">
          <input
            type="time"
            value={time}
            onChange={(e) => onTimeChange(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-[#a5d6a7] bg-white text-[#1a3e1a] focus:outline-none focus:ring-2 focus:ring-[#0d7a3f] focus:border-transparent"
          />
          <Clock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5a7d5a] pointer-events-none" />
        </div>
      </div>

      {/* Approve Button */}
      <button
        onClick={onApprove}
        disabled={!selectedAppointment}
        className={cn(
          "w-full py-3 rounded-xl text-sm font-semibold transition-all",
          selectedAppointment
            ? "bg-[#0d7a3f] text-white hover:bg-[#2e7d32] shadow-md"
            : "bg-[#c8e6c9] text-[#5a7d5a] cursor-not-allowed"
        )}
      >
        Approve appointment
      </button>

      {/* Appointments for Selected Date */}
      <div className="mt-4 p-3 bg-[#f1f8f2] rounded-xl border border-[#d4edda] flex-1">
        <h3 className="text-sm font-semibold text-[#1a3e1a] mb-1.5">
          Appointments on {formatDate(selectedDate)}
        </h3>
        {dayAppointments.length > 0 ? (
          <ul className="space-y-1.5">
            {dayAppointments.map((apt) => (
              <li key={apt.id} className="text-sm text-[#2e7d32]">
                {apt.time} - {apt.patientName}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-[#5a7d5a]">No appointments scheduled.</p>
        )}
      </div>
    </div>
  )
}

// ============================================================================
// PENDING APPROVAL COMPONENT
// ============================================================================
function PendingApproval({
  appointments,
  selectedId,
  onSelect,
  onReject,
}) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#a5d6a7] h-full">
      <h2 className="text-xl font-bold text-[#1a3e1a] mb-4">Pending Approval</h2>

      <div className="space-y-4 max-h-[400px] overflow-y-auto">
        {appointments.length === 0 ? (
          <p className="text-sm text-[#5a7d5a] text-center py-8">No pending appointments</p>
        ) : (
          appointments.map((appointment) => (
            <div
              key={appointment.id}
              onClick={() => onSelect(appointment.id)}
              className={cn(
                "p-4 rounded-xl border-2 cursor-pointer transition-all",
                selectedId === appointment.id
                  ? "border-[#0d7a3f] bg-[#f1f8f2]"
                  : "border-[#d4edda] hover:border-[#a5d6a7]"
              )}
            >
              <div className="border-l-4 border-[#f9a825] pl-3">
                <h3 className="text-base font-semibold text-[#1a3e1a]">{appointment.patient_name}</h3>
                <p className="text-sm text-[#0d7a3f]">{formatDisplayDateDdMmYyyy(appointment.scheduled_date || appointment.appointment_date) || '—'}</p>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onReject(appointment.id)
                }}
                className="w-full mt-4 py-3 rounded-xl bg-[#f44336] text-white font-semibold text-sm hover:opacity-90 transition-opacity"
              >
                Reject
              </button>

              <p className="mt-3 text-xs text-[#5a7d5a] leading-relaxed">
                Choose a day on the calendar, select this patient in the list (or open from Home), set the time, then approve.
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

// ============================================================================
// APPROVED APPOINTMENTS COMPONENT
// ============================================================================
function ApprovedAppointments({
  appointments,
  onDelete,
  onComplete,
  onReschedule,
}) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#a5d6a7] h-full">
      <h2 className="text-xl font-bold text-[#1a3e1a] mb-4">Approved Appointments</h2>

      <div className="space-y-4 max-h-[400px] overflow-y-auto">
        {appointments.length === 0 ? (
          <p className="text-sm text-[#5a7d5a] text-center py-8">No approved appointments</p>
        ) : (
          appointments.map((appointment) => (
            <div
              key={appointment.id}
              className="p-4 rounded-xl border border-[#d4edda] hover:border-[#a5d6a7] transition-all"
            >
              <div className="border-l-4 border-[#0d7a3f] pl-3 mb-4">
                <h3 className="text-base font-semibold text-[#1a3e1a]">{appointment.patient_name}</h3>
                <p className="text-sm text-[#0d7a3f]">{formatDisplayDateDdMmYyyy(appointment.scheduled_date || appointment.appointment_date) || '—'}</p>
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => onDelete(appointment.id)}
                  className="p-2 rounded-lg border border-[#a5d6a7] hover:bg-[#f44336] hover:border-[#f44336] hover:text-white text-[#0d7a3f] transition-all"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onComplete(appointment.id)}
                  className="p-2 rounded-lg border border-[#a5d6a7] hover:bg-[#0d7a3f] hover:border-[#0d7a3f] hover:text-white text-[#0d7a3f] transition-all"
                  title="Mark as Complete"
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onReschedule(appointment.id)}
                  className="p-2 rounded-lg border border-[#a5d6a7] hover:bg-[#81c784] hover:border-[#81c784] hover:text-white text-[#0d7a3f] transition-all"
                  title="Reschedule"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

// ============================================================================
// APPOINTMENT HISTORY COMPONENT
// ============================================================================
function AppointmentHistory({ appointments, onDelete, onCreatePlan }) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#a5d6a7] h-full">
      <h2 className="text-xl font-bold text-[#1a3e1a] mb-4">History</h2>

      <div className="space-y-3 max-h-[400px] overflow-y-auto">
        {appointments.length === 0 ? (
          <p className="text-sm text-[#5a7d5a] text-center py-8">No history available</p>
        ) : (
          appointments.map((appointment) => (
            <div
              key={appointment.id}
              className="p-4 rounded-xl border border-[#d4edda] hover:border-[#a5d6a7] transition-all"
            >
              <h3 className="text-base font-semibold text-[#1a3e1a]">{appointment.patient_name}</h3>
              <p className="text-sm text-[#5a7d5a] mt-1">{formatDisplayDateDdMmYyyy(appointment.scheduled_date || appointment.appointment_date) || '—'}</p>
              <span className="inline-block mt-2 text-xs font-medium text-[#5a7d5a] capitalize">
                {appointment.status}
              </span>
              
              {/* Action Buttons */}
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
                {/* Create Plan Button */}
                <button
                  onClick={() => onCreatePlan && onCreatePlan(appointment.patient_id)}
                  className="flex-1 py-2 px-3 rounded-lg bg-[#2d5a3d] text-white text-xs font-semibold hover:bg-[#1e3d2a] transition-all shadow-sm"
                  title="Create Treatment Plan"
                >
                  Create Plan
                </button>
                
                {/* Delete Button */}
                <button
                  onClick={() => onDelete && onDelete(appointment.id)}
                  className="flex-1 py-2 px-3 rounded-lg border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 transition-all"
                  title="Delete Appointment"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

// ============================================================================
// MAIN DOCTOR CALENDAR COMPONENT
// ============================================================================

const DoctorCalendar = ({ scheduleIntent, onScheduleIntentConsumed, onCreatePlan }) => {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [viewMonth, setViewMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [scheduledTime, setScheduledTime] = useState('10:00');
  const [appointments, setAppointments] = useState([]);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);
  const [doctorUserId, setDoctorUserId] = useState(null);
  const schedulePanelRef = useRef(null);

  const fetchAppointments = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setDoctorUserId(user.id);

    const { data, error } = await supabase
      .from('doctor_appointments_view')
      .select('*')
      .eq('doctor_id', user.id);

    if (error) {
      console.error('Error fetching appointments:', error);
    } else {
      console.log('Fetched Appointments:', data);
      setAppointments(data || []);
    }
  };

  useEffect(() => {
    void fetchAppointments();
  }, []);

  useEffect(() => {
    if (!scheduleIntent?.appointmentId || appointments.length === 0) return;
    const appt = appointments.find((a) => a.id === scheduleIntent.appointmentId);
    if (appt) {
      applyAppointmentToSchedulePanel(appt);
    }
    onScheduleIntentConsumed?.();
  }, [scheduleIntent, appointments, onScheduleIntentConsumed]);

  const applyAppointmentToSchedulePanel = (appt) => {
    const d = normalizeDate(appt.scheduled_date || appt.appointment_date);
    if (d) {
      const [y, mo, day] = d.split('-').map(Number);
      setSelectedDate(new Date(y, mo - 1, day));
      setViewMonth(new Date(y, mo - 1, 1));
    }
    setScheduledTime(timeInputFromDb(appt.scheduled_time));
    setSelectedAppointmentId(appt.id);
    requestAnimationFrame(() => {
      schedulePanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const isTimeConflict = async (appointmentId, date, timeDb, doctorId) => {
    if (!date || !timeDb) return false;
    let query = supabase
      .from('appointments')
      .select('id')
      .eq('scheduled_date', date)
      .eq('scheduled_time', timeDb)
      .eq('status', 'approved')
      .neq('id', appointmentId);

    if (doctorId) {
      query = query.eq('doctor_id', doctorId);
    }

    const { data, error } = await query.limit(1);

    if (error) {
      console.error('Error checking conflict:', error);
      return false;
    }
    return (data || []).length > 0;
  };

  const handleSchedulePanelSubmit = async () => {
    const selectedAppointment = appointments.find((a) => a.id === selectedAppointmentId);
    if (!selectedAppointment) {
      alert('Please select an appointment first.');
      return;
    }

    const dateStr = formatLocalYmd(selectedDate);
    const timeDb = normalizeTimeForDb(scheduledTime);
    const rawStatus = selectedAppointment.status?.toLowerCase() || '';
    const doctorId = selectedAppointment.doctor_id || doctorUserId;

    const conflictFound = await isTimeConflict(selectedAppointment.id, dateStr, timeDb, doctorId);
    if (conflictFound) {
      alert('An approved appointment already exists at that date and time. Please choose a different time.');
      return;
    }

    if (rawStatus.includes('pending')) {
      const { error } = await supabase
        .from('appointments')
        .update({
          status: 'approved',
          scheduled_time: timeDb,
          scheduled_date: dateStr,
        })
        .eq('id', selectedAppointment.id);

      if (error) {
        console.error('Error approving appointment:', error);
        return;
      }
      toast.success('Appointment approved!');
    } else if (rawStatus === 'approved') {
      const { error } = await supabase
        .from('appointments')
        .update({
          scheduled_time: timeDb,
          scheduled_date: dateStr,
        })
        .eq('id', selectedAppointment.id);

      if (error) {
        console.error('Error updating schedule:', error);
        return;
      }
      toast.success('Schedule updated!');
    } else {
      alert('Use this panel for pending approvals or rescheduling approved visits.');
      return;
    }

    fetchAppointments();
    setSelectedAppointmentId(null);
  };

  const handleReject = async (appointmentId) => {
    if (!appointmentId) return;
    const { error } = await supabase
      .from('appointments')
      .update({ status: 'rejected' })
      .eq('id', appointmentId);

    if (!error) {
      toast.success('Appointment Rejected');
      void fetchAppointments();
      if (selectedAppointmentId === appointmentId) {
        setSelectedAppointmentId(null);
      }
    } else {
      console.error('Error rejecting appointment:', error);
      toast.error(error.message || 'Could not reject appointment.');
    }
  };

  const handleCancelApproved = async (appointmentId) => {
    if (!appointmentId) return;
    if (!window.confirm('Cancel this approved appointment?')) return;
    const { error } = await supabase
      .from('appointments')
      .update({ status: 'cancelled' })
      .eq('id', appointmentId);

    if (!error) {
      toast.success('Appointment cancelled.');
      fetchAppointments();
      if (selectedAppointmentId === appointmentId) {
        setSelectedAppointmentId(null);
      }
    } else {
      console.error('Error cancelling appointment:', error);
    }
  };

  const handleDeleteHistoryAppointment = async (appointmentId) => {
    if (!appointmentId) return;
    if (!window.confirm('Delete this appointment record?')) return;
    
    const { error } = await supabase
      .from('appointments')
      .delete()
      .eq('id', appointmentId);

    if (!error) {
      toast.success('Appointment deleted.');
      setAppointments((prev) => prev.filter((a) => a.id !== appointmentId));
      if (selectedAppointmentId === appointmentId) {
        setSelectedAppointmentId(null);
      }
    } else {
      console.error('Error deleting appointment:', error);
      toast.error('Failed to delete appointment');
    }
  };

  const handleCreatePlanFromHistory = (patientId) => {
    if (!patientId) {
      toast.error('Patient information not available');
      return;
    }
    // If parent provided an onCreatePlan callback, use it
    // Otherwise, just show an error
    if (onCreatePlan) {
      onCreatePlan(patientId);
    } else {
      toast.error('Create Plan feature not available');
    }
  };

  const handleMarkCompleted = async (appointmentId) => {
    if (!appointmentId) return;
    const { error } = await supabase
      .from('appointments')
      .update({ status: 'completed' })
      .eq('id', appointmentId);

    if (!error) {
      toast.success('Marked as done.');
      fetchAppointments();
      if (selectedAppointmentId === appointmentId) {
        setSelectedAppointmentId(null);
      }
    } else {
      console.error('Error completing appointment:', error);
    }
  };

  // Get the selected appointment object
  const selectedAppointment = appointments.find((apt) => apt.id === selectedAppointmentId)
    ? {
        id: selectedAppointmentId,
        patientName: appointments.find((apt) => apt.id === selectedAppointmentId)?.patient_name,
        date: formatDisplayDateDdMmYyyy(
          appointments.find((apt) => apt.id === selectedAppointmentId)?.scheduled_date ||
          appointments.find((apt) => apt.id === selectedAppointmentId)?.appointment_date
        ),
        time: scheduledTime,
        status: appointments.find((apt) => apt.id === selectedAppointmentId)?.status,
      }
    : null;

  // Get appointments for the selected date
  const selectedYmd = formatLocalYmd(selectedDate);
  const dayAppointments = appointments
    .filter((appt) => {
      const rowDate = appt.scheduled_date
        ? normalizeDate(appt.scheduled_date)
        : (appt.appointment_date?.split('T')[0] ?? '');
      return rowDate === selectedYmd && appt.status?.toLowerCase() === 'approved';
    })
    .sort((a, b) => scheduledTimeSortKey(a.scheduled_time) - scheduledTimeSortKey(b.scheduled_time))
    .map((apt) => ({
      id: apt.id,
      patientName: apt.patient_name,
      time: formatScheduledTimeDisplay(apt.scheduled_time),
      date: formatDisplayDateDdMmYyyy(apt.scheduled_date || apt.appointment_date),
    }));

  // Separate appointments by status
  const pendingAppointments = appointments.filter((a) => a.status?.toLowerCase() === 'pending');
  const approvedAppointments = appointments.filter((a) => a.status?.toLowerCase() === 'approved');
  const historyAppointments = appointments.filter((a) =>
    HISTORY_STATUSES.includes(a.status?.toLowerCase() || '')
  );

  return (
    <div className="min-h-screen bg-[#e8f5e9]">
      {/* Main Content */}
      <main className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#1a3e1a]">All Appointments</h1>
          <p className="text-base text-[#0d7a3f] mt-1">
            Manage your schedule, approve appointments, and review patient history.
          </p>
        </div>

        {/* Calendar and Schedule Section */}
        <div className="flex flex-col lg:flex-row gap-6 mb-8">
          <div className="lg:w-[340px] lg:flex-shrink-0">
            <AppointmentCalendar
              selectedDate={selectedDate}
              onDateSelect={setSelectedDate}
              appointmentDates={approvedAppointments
                .map((apt) => {
                  const d = normalizeDate(apt.scheduled_date || apt.appointment_date);
                  if (!d) return null;
                  const [y, mo, day] = d.split('-').map(Number);
                  return new Date(y, mo - 1, day);
                })
                .filter(Boolean)}
            />
          </div>
          <div className="flex-1" ref={schedulePanelRef}>
            <ScheduleAppointment
              selectedAppointment={selectedAppointment}
              selectedDate={selectedDate}
              time={scheduledTime}
              onTimeChange={setScheduledTime}
              onApprove={handleSchedulePanelSubmit}
              dayAppointments={dayAppointments}
            />
          </div>
        </div>

        {/* Three Column Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <PendingApproval
            appointments={pendingAppointments}
            selectedId={selectedAppointmentId}
            onSelect={setSelectedAppointmentId}
            onReject={handleReject}
          />
          <ApprovedAppointments
            appointments={approvedAppointments}
            onDelete={handleCancelApproved}
            onComplete={handleMarkCompleted}
            onReschedule={applyAppointmentToSchedulePanel}
          />
          <AppointmentHistory 
            appointments={historyAppointments}
            onDelete={handleDeleteHistoryAppointment}
            onCreatePlan={handleCreatePlanFromHistory}
          />
        </div>
      </main>
    </div>
  );
};

export default DoctorCalendar;
