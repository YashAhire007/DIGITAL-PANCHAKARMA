import React, { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { Clock, CheckCircle, History, Calendar as CalendarIcon, User, FileText } from 'lucide-react';
import { supabase } from './supabaseClient';
import { formatDisplayDateDdMmYyyy } from './formatDisplayDate';

/** Monday–Friday clinic: 9:00 AM–5:00 PM, 30-minute slots (last slot 5:00 PM). */
const CLINIC_TIME_OPTIONS = (() => {
  const slots = [];
  for (let h = 9; h <= 17; h++) {
    for (const m of [0, 30]) {
      if (h === 17 && m === 30) break;
      const hh = String(h).padStart(2, '0');
      const mm = m === 0 ? '00' : '30';
      slots.push(`${hh}:${mm}:00`);
    }
  }
  return slots;
})();

const DEFAULT_TIME = CLINIC_TIME_OPTIONS[0];

const isWeekendYmd = (ymd) => {
  if (!ymd || typeof ymd !== 'string') return false;
  const [y, mo, d] = ymd.split('-').map(Number);
  if (Number.isNaN(y) || Number.isNaN(mo) || Number.isNaN(d)) return false;
  const dt = new Date(y, mo - 1, d);
  const day = dt.getDay();
  return day === 0 || day === 6;
};

const formatTimeAmPmFromDb = (value) => {
  if (value == null || value === '' || typeof value !== 'string') return '';
  const parts = value.split(':');
  const h = Number.parseInt(parts[0], 10);
  const min = Number.parseInt(parts[1], 10);
  if (Number.isNaN(h) || Number.isNaN(min)) return '';
  const d = new Date(2000, 0, 1, h, min, 0);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
};

const formatSlotLabel = (dbTime) => formatTimeAmPmFromDb(dbTime) || dbTime;

const buildPatientUpdateToast = (oldRow, newRow, doctorName) => {
  const timeNice = formatTimeAmPmFromDb(newRow.scheduled_time);
  const status = newRow.status?.toLowerCase() ?? '';

  if (status === 'approved') {
    return { type: 'success', msg: `${doctorName} approved your appointment${timeNice ? ` for ${timeNice}` : ''}!` };
  }
  if (status === 'rejected') {
    return { type: 'error', msg: `${doctorName} could not approve your appointment request.` };
  }
  if (status === 'cancelled') {
    return { type: 'custom', msg: `Your appointment with ${doctorName} was cancelled.` };
  }
  if (status === 'completed') {
    return { type: 'success', msg: `Your visit with ${doctorName} is marked complete.` };
  }
  const timeChanged =
    oldRow?.scheduled_time !== newRow.scheduled_time || oldRow?.scheduled_date !== newRow.scheduled_date;
  if (oldRow?.status === 'approved' && timeChanged && timeNice) {
    return { type: 'success', msg: `${doctorName} updated your appointment time to ${timeNice}.` };
  }
  return { type: 'success', msg: 'Your appointment was updated.' };
};

const MyAppointments = ({ isCollapsed, preSelectedDoctor, setPreSelectedDoctor }) => {
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [appointmentDate, setAppointmentDate] = useState('');
  const [appointmentTime, setAppointmentTime] = useState(DEFAULT_TIME);
  const [problemDescription, setProblemDescription] = useState('');
  const suppressNextRealtimeToastRef = useRef(false);

  const fetchAppointments = useCallback(async ({ silent } = {}) => {
    if (!silent) setIsLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from('appointments')
          .select('*, doctors(name, speciality)')
          .eq('patient_id', user.id)
          .order('created_at', { ascending: false });
        if (error) {
          console.error('Error fetching appointments:', error);
        } else {
          setAppointments(data || []);
        }
      }
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAppointments();
  }, [fetchAppointments]);

  useEffect(() => {
    let channel;
    let cancelled = false;

    const run = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || cancelled) return;

      const handleUpdate = async (payload) => {
        const oldRow = payload.old;
        const newRow = payload.new;
        if (!newRow) return;

        if (
          oldRow?.status === newRow.status &&
          oldRow?.scheduled_time === newRow.scheduled_time &&
          oldRow?.scheduled_date === newRow.scheduled_date
        ) {
          return;
        }

        await fetchAppointments({ silent: true });

        if (suppressNextRealtimeToastRef.current) {
          suppressNextRealtimeToastRef.current = false;
          return;
        }

        const { data: doc } = await supabase
          .from('doctors')
          .select('name')
          .eq('id', newRow.doctor_id)
          .maybeSingle();
        const doctorName = doc?.name ?? 'Your doctor';

        const { type, msg } = buildPatientUpdateToast(oldRow, newRow, doctorName);
        if (type === 'success') toast.success(msg);
        else if (type === 'error') toast.error(msg);
        else toast(msg, { icon: 'ℹ️' });
      };

      channel = supabase
        .channel(`patient-appointments-${user.id}`)
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'appointments',
            filter: `patient_id=eq.${user.id}`,
          },
          (payload) => {
            void handleUpdate(payload);
          }
        )
        .subscribe();
    };

    void run();

    return () => {
      cancelled = true;
      if (channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, [fetchAppointments]);

  const handleDateChange = (e) => {
    const v = e.target.value;
    if (!v) {
      setAppointmentDate('');
      return;
    }
    if (isWeekendYmd(v)) {
      toast.error('Clinic is open Monday–Friday only. Please pick a weekday.');
      setAppointmentDate('');
      return;
    }
    setAppointmentDate(v);
  };

  const isValidUUID = (value) => {
    return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
  };

  const handleBookAppointment = async () => {
    if (!appointmentDate || !problemDescription) {
      toast.error('Please fill in all fields.');
      return;
    }

    if (isWeekendYmd(appointmentDate)) {
      toast.error('Please choose a weekday (Monday–Friday).');
      return;
    }

    if (!CLINIC_TIME_OPTIONS.includes(appointmentTime)) {
      toast.error('Please choose a valid clinic time slot.');
      return;
    }

    if (!preSelectedDoctor || !preSelectedDoctor.id) {
      toast.error('No doctor selected. Please choose a doctor first.');
      return;
    }

    if (!isValidUUID(preSelectedDoctor.id)) {
      toast.error('Invalid doctor selected.');
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user || !user.id) {
      toast.error('Please log in to book an appointment.');
      return;
    }

    let patientName = user.user_metadata?.full_name || user.email;
    
    const { data: profile } = await supabase
      .from('patient_profiles')
      .select('patient_name')
      .eq('patient_name', user.user_metadata?.full_name || user.email)
      .single();
    
    if (profile && profile.patient_name) {
      patientName = profile.patient_name;
    }

    const appointmentData = {
      patient_id: user.id,
      patient_name: patientName,
      doctor_id: preSelectedDoctor.id,
      scheduled_date: appointmentDate,
      scheduled_time: appointmentTime,
      status: 'pending',
      problems_description: problemDescription,
    };

    const { error } = await supabase.from('appointments').insert(appointmentData);
    if (error) {
      console.error('Error booking appointment:', error);
      toast.error('Error: ' + error.message);
    } else {
      toast.success('Appointment requested successfully!');
      setPreSelectedDoctor(null);
      setAppointmentDate('');
      setAppointmentTime(DEFAULT_TIME);
      setProblemDescription('');
      void fetchAppointments();
    }
  };

  const handleCancelAppointment = async (e, appointmentId) => {
    e.stopPropagation(); // Added to prevent any card click events
    if (!appointmentId) return;
    const isConfirmed = window.confirm('Are you sure you want to cancel this appointment request?');
    if (!isConfirmed) return;

    suppressNextRealtimeToastRef.current = true;

    const { error } = await supabase
      .from('appointments')
      .update({ status: 'cancelled' })
      .eq('id', appointmentId);

    if (error) {
      suppressNextRealtimeToastRef.current = false;
      console.error('Error cancelling appointment:', error);
      toast.error('Unable to cancel appointment. Please try again.');
      return;
    }
    toast.success('Appointment cancelled.');
    void fetchAppointments();
  };

  const pendingAppointments = appointments.filter((app) => app.status?.toLowerCase() === 'pending');
  const approvedAppointments = appointments.filter((app) => app.status?.toLowerCase() === 'approved');
  const historyAppointments = appointments.filter(
    (app) =>
      app.status?.toLowerCase() === 'completed' ||
      app.status?.toLowerCase() === 'cancelled' ||
      app.status?.toLowerCase() === 'rejected'
  );

  return (
    <div className={`min-h-screen bg-[#e8f5e9] p-6 transition-all duration-300 ${isCollapsed ? 'ml-20' : 'ml-64'}`}>
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-[#2d5a3d]">My Appointments</h1>
      </header>

      {/* Request Form Section */}
      <section className="bg-[#d4e8d4] rounded-3xl p-6 mb-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-5 h-5 rounded-full bg-[#4caf50]" />
          <h2 className="text-[#2d5a3d] font-bold text-lg uppercase">
            Request New Appointment
          </h2>
        </div>

        <div className="bg-white shadow-sm border border-[#2d5a3d]/10 rounded-2xl p-6">
          <p className="text-sm text-[#2d5a3d]/70 mb-6 bg-[#e8f5e9] p-3 rounded-lg border border-[#c5e1a5]">
            Clinic hours: Monday–Friday, 9:00 AM–5:00 PM (30-minute slots). Weekends are not available.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="flex items-center text-[#2d5a3d] font-semibold mb-2 text-sm">
                  <User size={14} className="mr-2" /> Doctor Name
                </label>
                <input
                  type="text"
                  value={preSelectedDoctor ? preSelectedDoctor.name : ''}
                  readOnly
                  placeholder="Select a doctor from the home page"
                  className="w-full px-3 py-2 text-sm border border-[#2d5a3d]/20 rounded-xl bg-[#e8f5e9]/50 text-[#2d5a3d] focus:outline-none"
                />
              </div>
              
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="flex items-center text-[#2d5a3d] font-semibold mb-2 text-sm">
                    <CalendarIcon size={14} className="mr-2" /> Date
                  </label>
                  <input
                    type="date"
                    value={appointmentDate}
                    onChange={handleDateChange}
                    className="w-full px-3 py-2 text-sm border border-[#2d5a3d]/20 rounded-xl bg-white text-[#2d5a3d] focus:outline-none focus:ring-2 focus:ring-[#4caf50]"
                  />
                </div>
                <div className="flex-1">
                  <label className="flex items-center text-[#2d5a3d] font-semibold mb-2 text-sm">
                    <Clock size={14} className="mr-2" /> Time
                  </label>
                  <select
                    value={appointmentTime}
                    onChange={(e) => setAppointmentTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#2d5a3d]/20 rounded-xl bg-white text-[#2d5a3d] focus:outline-none focus:ring-2 focus:ring-[#4caf50] cursor-pointer"
                  >
                    {CLINIC_TIME_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {formatSlotLabel(t)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex flex-col h-full">
              <label className="flex items-center text-[#2d5a3d] font-semibold mb-2 text-sm">
                <FileText size={14} className="mr-2" /> Problem Description
              </label>
              <textarea
                value={problemDescription}
                onChange={(e) => setProblemDescription(e.target.value)}
                placeholder="Describe your concerns briefly..."
                className="w-full flex-1 min-h-[90px] px-3 py-2 text-sm border border-[#2d5a3d]/20 rounded-xl bg-white text-[#2d5a3d] focus:outline-none focus:ring-2 focus:ring-[#4caf50] resize-none"
              />
            </div>
          </div>
          
          <div className="mt-6 pt-4 border-t border-[#2d5a3d]/10 flex justify-end">
            <button
              type="button"
              onClick={handleBookAppointment}
              className="bg-[#2d5a3d] text-white text-sm font-bold px-6 py-2 rounded-full hover:bg-[#4caf50] transition-colors shadow-sm w-full md:w-auto"
            >
              Request Appointment
            </button>
          </div>
        </div>
      </section>

      {/* Appointments Lists */}
      {isLoading ? (
        <div className="text-[#2d5a3d] font-medium p-4">Loading appointments...</div>
      ) : (
        <div className="space-y-8">
          
          {/* Pending Section */}
          <section className="bg-[#d4e8d4] rounded-3xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-4 h-4 rounded-full bg-[#f59e0b]" />
              <h3 className="text-[#2d5a3d] font-bold text-base uppercase flex items-center gap-2">
                Pending Requests ({pendingAppointments.length})
              </h3>
            </div>
            
            {pendingAppointments.length === 0 ? (
              <div className="bg-white rounded-xl p-4 shadow-sm border border-[#2d5a3d]/10 text-center text-[#2d5a3d] text-sm font-medium">
                No pending requests.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {pendingAppointments.map((app) => {
                  const formattedDate = formatDisplayDateDdMmYyyy(app.scheduled_date) || 'TBD';
                  const timeNice = formatTimeAmPmFromDb(app.scheduled_time) || 'TBD';
                  return (
                    <div key={app.id} className="bg-white rounded-xl p-4 shadow-sm border border-[#2d5a3d]/10 flex flex-col relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-full h-1 bg-[#f59e0b]"></div>
                      <div className="flex justify-between items-start mb-3">
                        <span className="bg-[#fef3c7] text-[#b45309] text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Pending</span>
                      </div>
                      <div className="space-y-2 flex-1 mb-4">
                        <p className="text-[#2d5a3d] font-semibold text-sm line-clamp-1">{app.doctors?.name ?? 'Unknown Doctor'}</p>
                        <p className="text-[#2d5a3d]/80 text-xs flex items-center gap-2">
                          <CalendarIcon size={12} /> {formattedDate}
                        </p>
                        <p className="text-[#2d5a3d]/80 text-xs flex items-center gap-2">
                          <Clock size={12} /> {timeNice}
                        </p>
                        {app.problems_description && (
                           <p className="text-[#2d5a3d]/60 text-xs italic truncate mt-1">"{app.problems_description}"</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleCancelAppointment(e, app.id)}
                        className="w-full py-1.5 border border-[#ef4444] rounded-full text-[#ef4444] font-semibold hover:bg-[#fee2e2] transition-colors text-[11px]"
                      >
                        CANCEL
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Approved Section */}
          <section className="bg-[#d4e8d4] rounded-3xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-4 h-4 rounded-full bg-[#4caf50]" />
              <h3 className="text-[#2d5a3d] font-bold text-base uppercase flex items-center gap-2">
                Confirmed Appointments ({approvedAppointments.length})
              </h3>
            </div>
            
            {approvedAppointments.length === 0 ? (
              <div className="bg-white rounded-xl p-4 shadow-sm border border-[#2d5a3d]/10 text-center text-[#2d5a3d] text-sm font-medium">
                No confirmed appointments.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {approvedAppointments.map((app) => {
                  const formattedDate = formatDisplayDateDdMmYyyy(app.scheduled_date) || 'TBD';
                  const timeNice = formatTimeAmPmFromDb(app.scheduled_time) || 'TBD';
                  return (
                    <div key={app.id} className="bg-white rounded-xl p-4 shadow-sm border border-[#2d5a3d]/10 relative overflow-hidden flex flex-col">
                      <div className="absolute top-0 left-0 w-full h-1 bg-[#4caf50]"></div>
                      <div className="flex justify-between items-start mb-3">
                        <span className="bg-[#dcfce7] text-[#166534] text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Confirmed</span>
                      </div>
                      <div className="space-y-2 flex-1">
                        <p className="text-[#2d5a3d] font-semibold text-sm line-clamp-1">{app.doctors?.name ?? 'Unknown Doctor'}</p>
                        <p className="text-[#2d5a3d]/80 text-xs flex items-center gap-2">
                          <CalendarIcon size={12} /> {formattedDate}
                        </p>
                        <p className="text-[#2d5a3d]/80 text-xs flex items-center gap-2">
                          <Clock size={12} /> {timeNice}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* History Section */}
          <section className="bg-[#d4e8d4] rounded-3xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-4 h-4 rounded-full bg-[#9ca3af]" />
              <h3 className="text-[#2d5a3d] font-bold text-base uppercase flex items-center gap-2">
                History ({historyAppointments.length})
              </h3>
            </div>
            
            {historyAppointments.length === 0 ? (
              <div className="bg-white rounded-xl p-4 shadow-sm border border-[#2d5a3d]/10 text-center text-[#2d5a3d] text-sm font-medium">
                No past appointments.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {historyAppointments.map((app) => {
                  const formattedDate = formatDisplayDateDdMmYyyy(app.scheduled_date) || 'TBD';
                  const isCompleted = app.status?.toLowerCase() === 'completed';
                  return (
                    <div key={app.id} className="bg-white rounded-xl p-4 shadow-sm border border-[#2d5a3d]/10 opacity-75 hover:opacity-100 transition-opacity flex flex-col">
                      <div className="flex justify-between items-start mb-3">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          isCompleted ? 'bg-[#dcfce7] text-[#166534]' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {app.status}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[#2d5a3d] font-semibold text-sm line-clamp-1">{app.doctors?.name ?? 'Unknown Doctor'}</p>
                        <p className="text-[#2d5a3d]/70 text-xs flex items-center gap-2">
                          <CalendarIcon size={12} /> {formattedDate}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

        </div>
      )}
    </div>
  );
};

export default MyAppointments;