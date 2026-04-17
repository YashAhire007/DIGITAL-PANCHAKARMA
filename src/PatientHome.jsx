import React, { useState, useEffect } from 'react';
import { Star, MapPin, Award, GraduationCap, X, Search, AlertCircle, Bell, Menu, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from './supabaseClient';

const PatientHome = ({ isCollapsed, handleBookNow }) => {
  const [doctors, setDoctors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [hasProfile, setHasProfile] = useState(true);
  const [checkingProfile, setCheckingProfile] = useState(true);
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const navigate = useNavigate();
  
  // State for filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpeciality, setSelectedSpeciality] = useState('All');

  useEffect(() => {
    const fetchUserAndProfile = async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) {
        console.error('Error fetching user:', userError);
        setCheckingProfile(false);
        return;
      }
      
      setCurrentUser(user);
      
      const { data: profile, error: profileError } = await supabase
        .from('patient_profiles')
        .select('*')
        .eq('patient_name', user.user_metadata?.full_name || user.email)
        .single();
      
      if (profileError && profileError.code !== 'PGRST116') {
        console.error('Error checking profile:', profileError);
      }
      
      setHasProfile(!!profile);
      setCheckingProfile(false);

      // Fetch upcoming appointments
      const { data: appointmentsData, error: appointmentsError } = await supabase
        .from('appointments')
        .select('*, doctors(name)')
        .eq('patient_id', user.id)
        .eq('status', 'approved');
        
      if (appointmentsError) {
        console.error('Error fetching appointments:', appointmentsError);
      } else {
        setUpcomingAppointments(appointmentsData || []);
      }
    };

    fetchUserAndProfile();
  }, []);

  useEffect(() => {
    const fetchDoctors = async () => {
      setIsLoading(true);
      const { data, error } = await supabase.from('doctors').select('*');
      if (error) {
        console.error('Error fetching doctors:', error);
        setDoctors([]);
      } else {
        setDoctors(data || []);
      }
      setIsLoading(false);
    };

    fetchDoctors();
  }, []);

  const handleCardClick = (doctor) => {
    setSelectedDoctor(doctor);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedDoctor(null);
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={14}
        className={i < Math.floor(rating) ? 'text-[#ffc107] fill-[#ffc107]' : 'text-gray-300'}
      />
    ));
  };

  // Filter logic
  const filteredDoctors = doctors.filter(doctor => {
    const searchLower = searchTerm.toLowerCase();
    const nameMatch = doctor.name?.toLowerCase().includes(searchLower) || false;
    const specialityMatch = doctor.speciality?.toLowerCase().includes(searchLower) || false;
    const matchesSearch = nameMatch || specialityMatch;
    
    const matchesSpeciality = selectedSpeciality === 'All' || 
                              doctor.speciality?.toLowerCase() === selectedSpeciality.toLowerCase();
                              
    return matchesSearch && matchesSpeciality;
  });

  return (
    // Main Container with dynamic sidebar margin and v0 green background
    <div className={`h-screen overflow-y-auto bg-[#e8f5e9] p-6 transition-all duration-300 ${isCollapsed ? 'ml-20' : 'ml-64'}`}>
      
      {/* Header Section */}
      <header className="flex flex-col xl:flex-row xl:items-start justify-between mb-8 gap-4">
        {/* Welcome Section */}
        <div className="flex items-start gap-3">
          <div className="w-4 h-4 rounded-full bg-[#c5e1a5] mt-1 flex-shrink-0" />
          <div>
            <h1 className="text-[#2d5a3d] font-semibold text-lg md:text-xl">
              Welcome back, {currentUser?.user_metadata?.full_name || currentUser?.email?.split('@')[0] || 'Guest'}
            </h1>
            <p className="text-[#2d5a3d] text-sm">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
            <p className="text-[#2d5a3d] text-sm mt-1">Ready to continue your wellness journey?</p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="flex items-center bg-white rounded-full px-4 py-2 shadow-sm border border-[#2d5a3d]/20 w-full sm:w-80">
            <Search className="w-5 h-5 text-[#2d5a3d]" />
            <input
              type="text"
              placeholder="Search doctors, specialties..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="ml-2 bg-transparent outline-none text-sm text-[#2d5a3d] placeholder:text-[#2d5a3d]/60 flex-1"
            />
          </div>
          <select 
            value={selectedSpeciality}
            onChange={(e) => setSelectedSpeciality(e.target.value)}
            className="w-full sm:w-auto px-4 py-2 bg-white border border-[#2d5a3d]/20 rounded-full text-sm text-[#2d5a3d] shadow-sm focus:outline-none cursor-pointer"
          >
            <option value="All">All Specialities</option>
            <option value="vamana">Vamana</option>
            <option value="virechana">Virechana</option>
            <option value="nasya">Nasya</option>
            <option value="basti">Basti</option>
          </select>
        </div>
      </header>

      {/* Onboarding Banner (Restyled to match theme) */}
      {!checkingProfile && !hasProfile && (
        <div className="bg-[#2d5a3d] text-white rounded-3xl shadow-sm p-6 mb-6">
          <div className="flex items-start gap-4">
            <AlertCircle className="w-8 h-8 flex-shrink-0 mt-1 text-[#c5e1a5]" />
            <div className="flex-1">
              <h3 className="text-xl font-bold mb-2">🌿 Complete Your Holistic Profile</h3>
              <p className="text-white/80 mb-4 text-sm max-w-3xl">
                To personalize your wellness journey and help our doctors provide the best care, please complete your intake profile.
              </p>
              <button
                onClick={() => navigate('/intake-form')}
                className="bg-white text-[#2d5a3d] font-bold px-6 py-2 rounded-full hover:bg-[#e8f5e9] transition-colors shadow-sm text-sm"
              >
                Complete Profile Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Nearby Ayurvedic Doctors */}
      <section className="bg-[#d4e8d4] rounded-3xl p-6 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-5 h-5 rounded-full bg-[#4caf50]" />
          <h2 className="text-[#2d5a3d] font-bold text-lg uppercase">
            Nearby Ayurvedic Doctors
          </h2>
        </div>

        {isLoading ? (
          <div className="text-[#2d5a3d] p-4 font-medium">Loading doctors...</div>
        ) : filteredDoctors.length === 0 ? (
          <div className="text-[#2d5a3d] p-4 font-medium">No doctors found matching your search criteria.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDoctors.map((doctor) => (
              <div 
                key={doctor.id} 
                onClick={() => handleCardClick(doctor)}
                className="bg-white rounded-2xl p-5 shadow-sm border border-[#2d5a3d]/10 cursor-pointer hover:shadow-md transition-all transform hover:-translate-y-1"
              >
                {/* Card Header */}
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-4 h-4 rounded-full bg-[#a5d6a7]" />
                  <h3 className="text-[#2d5a3d] font-semibold text-lg truncate">{doctor.name}</h3>
                </div>

                {/* Card Details */}
                <div className="space-y-3 mb-6">
                  <div className="flex items-start gap-2 text-sm">
                    <div className="w-3 h-3 rounded-full bg-[#4caf50] mt-1 flex-shrink-0" />
                    <p className="text-[#2d5a3d] line-clamp-1">
                      <span className="font-semibold">Speciality:</span> {doctor.speciality}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="flex">
                      {renderStars(doctor.rating)}
                    </div>
                    <p className="text-[#2d5a3d]">
                      {doctor.rating} | {doctor.experience} Years Exp.
                    </p>
                  </div>
                  <div className="flex items-start gap-2 text-sm">
                    <div className="w-3 h-3 rounded-full bg-[#81c784] mt-1 flex-shrink-0" />
                    <p className="text-[#2d5a3d] line-clamp-1">{doctor.clinic_address}</p>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-3 h-3 rounded-full bg-[#66bb6a] flex-shrink-0" />
                    <p className="text-[#2d5a3d]">({doctor.distance || "Distance unavailable"})</p>
                  </div>
                </div>

                {/* Book Button */}
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleBookNow(doctor);
                  }}
                  className="w-full py-2.5 border border-[#2d5a3d] rounded-full text-[#2d5a3d] font-semibold hover:bg-[#2d5a3d] hover:text-white transition-colors text-sm"
                >
                  BOOK NOW
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
      
      {/* Upcoming Appointments */}
      <section className="bg-[#d4e8d4] rounded-3xl p-6 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-5 h-5 rounded-full bg-[#4caf50]" />
          <h2 className="text-[#2d5a3d] font-bold text-lg uppercase">
            Upcoming Appointments
          </h2>
        </div>

        {upcomingAppointments.length === 0 ? (
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#2d5a3d]/10 text-center text-[#2d5a3d] font-medium">
            No upcoming appointments scheduled.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {upcomingAppointments.map((appointment) => {
              const formattedDate = appointment.scheduled_date ? appointment.scheduled_date.split('-').reverse().join('-') : 'TBD';
              let formattedTime = 'TBD';
              if (appointment.scheduled_time) {
                const parts = appointment.scheduled_time.split(':');
                if (parts.length >= 2) {
                  const h = parseInt(parts[0], 10);
                  const m = parseInt(parts[1], 10);
                  const ampm = h >= 12 ? 'PM' : 'AM';
                  const h12 = h % 12 || 12;
                  formattedTime = `${h12}:${m.toString().padStart(2, '0')} ${ampm}`;
                }
              }
              return (
                <div key={appointment.id} className="bg-white rounded-2xl p-5 shadow-sm border border-[#2d5a3d]/10">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-[#4caf50]" />
                      <p className="text-[#2d5a3d] text-sm font-medium">Date: {formattedDate}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-[#4caf50]" />
                      <p className="text-[#2d5a3d] text-sm font-medium">Time: {formattedTime}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-[#4caf50]" />
                      <p className="text-[#2d5a3d] text-sm font-medium">Doctor: {appointment.doctors?.name || 'Unknown'}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Track Your Wellness Journey Banner */}
      <section className="bg-[#d4e8d4] rounded-3xl p-6 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-5 h-5 rounded-full bg-[#4caf50]" />
          <h2 className="text-[#2d5a3d] font-bold text-lg uppercase">
            Track Your Holistic Wellness Journey
          </h2>
        </div>

        <p className="text-[#2d5a3d] mb-6 max-w-3xl text-sm md:text-base">
          Dive deeper into your health profile. Visit your personalized dashboard to monitor your Dosha balance,
          review past Panchakarma treatments, and access your custom Ayurvedic dietary guidelines.
        </p>

        <button 
          onClick={() => navigate('/dashboard')} // Added routing here
          className="w-full sm:w-auto px-8 py-3 border border-[#2d5a3d] rounded-full text-[#2d5a3d] font-semibold hover:bg-[#2d5a3d] hover:text-white transition-colors flex items-center justify-center gap-2 bg-white text-sm"
        >
          GO TO MY DASHBOARD <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* Doctor Details Modal (Kept exactly as your original logic, just touched up colors) */}
      {showModal && selectedDoctor && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#e8f5e9] border-2 border-[#2d5a3d] rounded-2xl p-6 md:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center mb-6 border-b border-[#2d5a3d]/20 pb-4">
              <h2 className="text-2xl font-bold text-[#2d5a3d]">{selectedDoctor.name}</h2>
              <button onClick={closeModal} className="text-[#2d5a3d] hover:text-[#4caf50] transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-[#2d5a3d] mb-2 flex items-center gap-2">
                  <MapPin size={18} /> Clinic Address
                </h3>
                <p className="text-[#2d5a3d]/80 pl-6">{selectedDoctor.full_address || selectedDoctor.clinic_address}</p>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-[#2d5a3d] mb-2 flex items-center gap-2">
                  <Award size={18} /> Specialties
                </h3>
                <ul className="list-disc list-inside text-[#2d5a3d]/80 pl-6">
                  {selectedDoctor.detailed_specialties?.length > 0 
                    ? selectedDoctor.detailed_specialties.map((spec, index) => <li key={index}>{spec}</li>)
                    : <li>{selectedDoctor.speciality}</li>
                  }
                </ul>
              </div>
              
              <div className="bg-white rounded-xl p-4 border border-[#2d5a3d]/10">
                <h3 className="text-lg font-semibold text-[#2d5a3d] mb-3">Experience & Education</h3>
                <p className="text-[#2d5a3d]/80 mb-2"><strong>Experience:</strong> {selectedDoctor.experience} Years</p>
                <p className="text-[#2d5a3d]/80"><strong>Education:</strong> {selectedDoctor.education}</p>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-[#2d5a3d] mb-2">Rating</h3>
                <div className="flex items-center pl-1">
                  {renderStars(selectedDoctor.rating)}
                  <span className="ml-2 text-[#2d5a3d] font-medium">{selectedDoctor.rating}</span>
                </div>
              </div>
              
              {selectedDoctor.reviews && selectedDoctor.reviews.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-[#2d5a3d] mb-3">Reviews</h3>
                  <div className="space-y-3">
                    {selectedDoctor.reviews.map((review, index) => (
                      <div key={index} className="bg-white rounded-xl p-4 border border-[#2d5a3d]/10">
                        <div className="flex items-center mb-2">
                          <span className="font-semibold text-[#2d5a3d] mr-2">{review.user}</span>
                          <div className="flex">{renderStars(review.rating)}</div>
                        </div>
                        <p className="text-[#2d5a3d]/80 text-sm">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            <div className="mt-8 pt-6 border-t border-[#2d5a3d]/20 text-center">
              <button 
                className="bg-[#2d5a3d] text-white font-bold py-3 px-8 rounded-full hover:bg-[#4caf50] transition-colors shadow-md" 
                onClick={() => {
                  closeModal();
                  handleBookNow(selectedDoctor);
                }}
              >
                Book an Appointment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientHome;
