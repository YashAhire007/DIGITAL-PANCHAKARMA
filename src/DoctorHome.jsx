import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { supabase } from './supabaseClient';
import { formatDisplayDateDdMmYyyy } from './formatDisplayDate';
import { 
  X, User, Phone, MapPin, Heart, Leaf, Flame, Moon, 
  Utensils, Pill, FileText, UserCircle, Bell, Menu, Clock
} from 'lucide-react';

const DoctorHome = ({ setActiveTab, openScheduleForAppointment, isSidebarOpen, setIsSidebarOpen }) => {
  const [expandedCard, setExpandedCard] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPatientProfile, setSelectedPatientProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const fetchAppointments = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    
    setCurrentUser(user);

    const { data, error } = await supabase
      .from('doctor_appointments_view')
      .select('*')
      .eq('doctor_id', user.id);

    if (error) {
      console.error('Error fetching appointments:', error);
    } else {
      setAppointments(data || []);
    }
  };

  useEffect(() => {
    void fetchAppointments();
  }, []);

  const pendingRequests = appointments.filter((a) => a.status?.toLowerCase() === 'pending');
  const approvedAppointments = appointments.filter((a) => a.status?.toLowerCase() === 'approved');

  const handleReject = async (appointmentId) => {
    if (!appointmentId) return;
    const { error } = await supabase
      .from('appointments')
      .update({ status: 'rejected' })
      .eq('id', appointmentId);

    if (error) {
      console.error('Error rejecting appointment:', error);
      toast.error(error.message || 'Could not reject appointment.');
      return;
    }
    toast.success('Appointment Rejected');
    setExpandedCard(null);
    void fetchAppointments();
  };

  const toggleExpand = (id) => {
    setExpandedCard(expandedCard === id ? null : id);
  };

  const fetchPatientProfile = async (patientName) => {
    setLoadingProfile(true);
    setIsModalOpen(true);
    
    const { data, error } = await supabase
      .from('patient_profiles')
      .select('*')
      .eq('patient_name', patientName)
      .single();

    if (error) {
      console.log('No profile found:', error);
      setSelectedPatientProfile(null);
    } else {
      setSelectedPatientProfile(data);
    }
    setLoadingProfile(false);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedPatientProfile(null);
  };

  // Fix for "Dr. Dr." 
  let displayName = currentUser?.user_metadata?.full_name || 'Doctor';
  if (!displayName.toLowerCase().startsWith('dr')) {
    displayName = `Dr. ${displayName}`;
  }

  return (
    <div className="w-full min-h-screen bg-[#e8f5e9] p-6">
      
      {/* Header */}
      <header className="flex items-start justify-between gap-4 mb-8">
        {/* Toggle Sidebar Button - shown when collapsed */}
        {!isSidebarOpen && setIsSidebarOpen && (
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="flex-shrink-0 text-[#2d5a3d] bg-white shadow-sm hover:bg-[#d4e8d4] p-2.5 rounded-lg transition-colors border border-[#2d5a3d]/10 mt-1"
            title="Expand sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        
        {/* Welcome Text */}
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-[#2d5a3d]">
            Welcome back, {displayName}
          </h1>
          <p className="text-[#2d5a3d]/80 text-sm mt-1">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
          <p className="text-[#2d5a3d] mt-1 font-medium">Ready to review your schedule and consult with patients?</p>
        </div>

        {/* Notification Bell */}
        <div className="flex-shrink-0 flex items-start gap-3 mt-1">
          <button className="text-[#2d5a3d] bg-white shadow-sm hover:bg-[#d4e8d4] p-2.5 rounded-full transition-colors border border-[#2d5a3d]/10">
            <Bell className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Professional Profile Banner */}
      <div className="bg-[#d4e8d4] rounded-3xl p-6 mb-8 border border-[#2d5a3d]/10 shadow-sm">
        <div className="flex items-center gap-4 mb-5">
          <div className="flex gap-1">
            <div className="w-6 h-10 bg-[#2d5a3d] rounded-full" />
            <div className="w-4 h-6 bg-[#4caf50] rounded-full mt-4" />
          </div>
          <div>
            <h2 className="text-[#2d5a3d] font-bold text-lg">YOUR PROFESSIONAL PROFILE IS VISIBLE TO PATIENTS</h2>
            <p className="text-[#2d5a3d]/80 text-sm">Keep your professional profile updated to attract more patients.</p>
          </div>
        </div>
        <button className="w-full py-3 border-2 border-[#2d5a3d] bg-white rounded-full text-[#2d5a3d] font-bold hover:bg-[#2d5a3d] hover:text-white transition-all flex items-center justify-center gap-2">
          VIEW MY PUBLIC PROFILE <span>→</span>
        </button>
      </div>

      {/* Today's Consultations */}
      <div className="bg-[#d4e8d4] rounded-3xl p-6 mb-8 border border-[#2d5a3d]/10 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-4 h-4 bg-[#2d5a3d] rounded-full" />
          <h2 className="text-[#2d5a3d] font-bold text-lg uppercase">Today's Consultations</h2>
        </div>
        
        {approvedAppointments.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center border border-[#2d5a3d]/10">
            <p className="text-[#2d5a3d] font-medium">No confirmed consultations scheduled.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {approvedAppointments.map((consult, index) => {
              const timeString = consult.scheduled_time 
                ? new Date(`2000-01-01T${consult.scheduled_time}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
                : 'TBD';

              return (
                <div key={index} className="bg-white rounded-2xl p-5 border border-[#2d5a3d]/10 shadow-sm flex flex-col h-full">
                  <div className="flex items-center gap-2 mb-5">
                    <div className="w-3 h-3 bg-[#4caf50] rounded-full" />
                    <span className="px-4 py-1.5 border border-[#2d5a3d]/20 rounded-full text-[#2d5a3d] text-sm font-bold uppercase tracking-wide truncate w-full text-center">
                      {consult.patient_name || 'Unknown Patient'}
                    </span>
                  </div>
                  <div className="space-y-3 mb-6 flex-1">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-[#2d5a3d] rounded-full flex-shrink-0" />
                      <span className="text-[#2d5a3d] text-sm">
                        <span className="font-bold">Time:</span> {timeString}
                      </span>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-[#4caf50] rounded-full mt-1.5 flex-shrink-0" />
                      <span className="text-[#2d5a3d] text-sm line-clamp-2">
                        <span className="font-bold">Notes:</span> {consult.notes || 'No description provided.'}
                      </span>
                    </div>
                  </div>
                  <button className="w-full py-2.5 border-2 border-[#2d5a3d] rounded-full text-[#2d5a3d] font-bold hover:bg-[#2d5a3d] hover:text-white transition-all text-sm">
                    VIEW DETAILS
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* New/Pending Requests */}
      <div className="bg-[#d4e8d4] rounded-3xl p-6 border border-[#2d5a3d]/10 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-4 h-4 bg-[#FFD700] rounded-full" />
          <h2 className="text-[#2d5a3d] font-bold text-lg uppercase">New / Pending Requests ({pendingRequests.length})</h2>
        </div>
        
        {pendingRequests.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center border border-[#2d5a3d]/10">
            <p className="text-[#2d5a3d] font-medium">No pending requests at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pendingRequests.map((request, index) => {
              const timeString = request.scheduled_time 
                ? new Date(`2000-01-01T${request.scheduled_time}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
                : 'TBD';

              return (
                <div key={request.id} className="bg-white rounded-2xl p-5 border border-[#2d5a3d]/10 shadow-sm transition-all duration-300">
                  <div className="space-y-3 mb-5">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-[#4caf50] rounded-full flex-shrink-0" />
                      <span className="text-[#2d5a3d] text-sm font-medium">
                        <span className="font-bold">Date:</span> {formatDisplayDateDdMmYyyy(request.scheduled_date || request.appointment_date) || '—'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-[#4caf50] rounded-full flex-shrink-0" />
                      <span className="text-[#2d5a3d] text-sm font-medium">
                        <span className="font-bold">Time:</span> {timeString}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-[#4caf50] rounded-full flex-shrink-0" />
                      <span className="text-[#2d5a3d] text-sm font-medium truncate">
                        <span className="font-bold">Patient:</span> {request.patient_name || 'Unknown Patient'}
                      </span>
                    </div>
                  </div>

                  <button 
                    onClick={() => toggleExpand(request.id)}
                    className="w-full py-2.5 bg-[#e8f5e9] border border-[#2d5a3d]/20 rounded-full text-[#2d5a3d] font-bold hover:bg-[#c5e1a5] transition-colors text-sm"
                  >
                    {expandedCard === request.id ? 'HIDE DETAILS' : 'INSPECT'}
                  </button>

                  {/* Expanded Action Area */}
                  {expandedCard === request.id && (
                    <div className="mt-4 pt-4 border-t border-[#2d5a3d]/10 animate-fade-in">
                      <p className="text-[#2d5a3d]/80 text-sm italic mb-4 bg-gray-50 p-3 rounded-lg">
                        "{request.notes || 'No specific notes provided.'}"
                      </p>
                      
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          fetchPatientProfile(request.patient_name);
                        }}
                        className="w-full mb-2 bg-white text-[#2d5a3d] border border-[#2d5a3d] font-bold py-2 rounded-full hover:bg-gray-50 transition-all text-xs tracking-wide"
                      >
                        VIEW MEDICAL PROFILE
                      </button>
                      
                      <div className="flex gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleReject(request.id);
                          }}
                          className="flex-1 bg-white border border-rose-500 text-rose-600 font-bold py-2 rounded-full hover:bg-rose-50 transition-all text-xs"
                        >
                          REJECT
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (openScheduleForAppointment) {
                              openScheduleForAppointment(request.id);
                            } else {
                              setActiveTab('All Appointments');
                            }
                          }}
                          className="flex-1 bg-[#2d5a3d] text-white font-bold py-2 rounded-full shadow-sm hover:bg-[#4caf50] transition-all text-xs"
                        >
                          ACCEPT
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Patient Profile Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={closeModal}>
          <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-gradient-to-r from-emerald-600 to-emerald-800 text-white p-6 flex items-center justify-between z-10">
              <div className="flex items-center gap-3">
                <UserCircle className="w-8 h-8 text-emerald-100" />
                <h2 className="text-2xl font-bold tracking-wide">Patient Profile</h2>
              </div>
              <button onClick={closeModal} className="text-white hover:bg-white/20 rounded-full p-2 transition">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 md:p-8">
              {loadingProfile ? (
                <div className="text-center py-16">
                  <div className="animate-pulse text-[#2d5a3d] text-lg font-semibold">Retrieving secure medical records...</div>
                </div>
              ) : !selectedPatientProfile ? (
                <div className="text-center py-16 bg-gray-50 rounded-2xl border border-gray-200">
                  <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-800 text-lg font-bold">Incomplete Profile</p>
                  <p className="text-gray-500 text-sm mt-2 max-w-md mx-auto">This patient has not completed their holistic intake form yet. Please advise them to do so before confirming the consultation.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  
                  {/* Demographics Section */}
                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 border border-blue-100">
                    <div className="flex items-center gap-2 mb-5 pb-3 border-b border-blue-200/50">
                      <User className="w-5 h-5 text-blue-600" />
                      <h3 className="text-lg font-bold text-gray-800 uppercase tracking-wide">Demographics</h3>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Name</p>
                        <p className="text-gray-900 font-semibold">{selectedPatientProfile.patient_name}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Age</p>
                        <p className="text-gray-900 font-semibold">{selectedPatientProfile.age} years</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Gender</p>
                        <p className="text-gray-900 font-semibold">{selectedPatientProfile.gender}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1 flex items-center gap-1">
                          <Phone className="w-3 h-3" /> Phone
                        </p>
                        <p className="text-gray-900 font-semibold">{selectedPatientProfile.phone}</p>
                      </div>
                    </div>
                  </div>

                  {/* Primary Concern */}
                  {selectedPatientProfile.primary_concern && (
                    <div className="bg-gradient-to-br from-rose-50 to-pink-50 rounded-2xl p-6 border border-rose-100">
                      <div className="flex items-center gap-2 mb-3 pb-3 border-b border-rose-200/50">
                        <Heart className="w-5 h-5 text-rose-600" />
                        <h3 className="text-lg font-bold text-gray-800 uppercase tracking-wide">Primary Concern</h3>
                      </div>
                      <p className="text-gray-800 leading-relaxed font-medium">{selectedPatientProfile.primary_concern}</p>
                    </div>
                  )}

                  {/* Ayurvedic Profile */}
                  <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-2xl p-6 border border-emerald-100">
                    <div className="flex items-center gap-2 mb-5 pb-3 border-b border-emerald-200/50">
                      <Leaf className="w-5 h-5 text-emerald-600" />
                      <h3 className="text-lg font-bold text-gray-800 uppercase tracking-wide">Ayurvedic Profile</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {selectedPatientProfile.prakriti && (
                        <div>
                          <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1 flex items-center gap-1">
                            <Leaf className="w-3 h-3" /> Prakriti
                          </p>
                          <p className="text-gray-900 font-semibold">{selectedPatientProfile.prakriti}</p>
                        </div>
                      )}
                      {selectedPatientProfile.agni && (
                        <div>
                          <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1 flex items-center gap-1">
                            <Flame className="w-3 h-3" /> Agni
                          </p>
                          <p className="text-gray-900 font-semibold">{selectedPatientProfile.agni}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 bg-white p-4 border-t border-gray-100 flex justify-end rounded-b-3xl">
              <button
                onClick={closeModal}
                className="bg-gray-100 text-gray-700 font-bold py-2.5 px-8 rounded-full hover:bg-gray-200 transition-all text-sm tracking-wide"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorHome;