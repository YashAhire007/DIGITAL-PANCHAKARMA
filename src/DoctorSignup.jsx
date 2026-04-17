import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from './supabaseClient';
import { ArrowLeft } from 'lucide-react';

const DoctorSignup = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    education: '',
    yearsExperience: '',
    clinicName: '',
    clinicAddress: '',
    city: '',
    specialties: [],
    bio: ''
  });
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

  const specialtiesOptions = ['Vamana', 'Virechana', 'Basti', 'Nasya', 'Raktamokshana'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSpecialtyChange = (specialty) => {
    setFormData({
      ...formData,
      specialties: formData.specialties.includes(specialty)
        ? formData.specialties.filter(s => s !== specialty)
        : [...formData.specialties, specialty]
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    try {
      // Sign up the user
      const { data, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.fullName,
            role: 'doctor'
          }
        }
      });

      if (authError) {
        alert(authError.message);
        return;
      }

      if (!data.user) {
        alert('Signup failed to return user data.');
        return;
      }

      const userId = data.user.id;
      const fullClinicAddress = formData.clinicAddress;
      const selectedSpecialities = formData.specialties;
      const experience = formData.yearsExperience;

      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
          id: userId,
          email: formData.email,
          full_name: formData.fullName,
          role: 'doctor',
          city: formData.city
        });

      if (profileError) throw profileError;

      const { error: doctorError } = await supabase
        .from('doctors')
        .upsert({
          id: userId,
          name: formData.fullName,
          clinic_address: `${formData.clinicName}, ${formData.city}`,
          distance: 'Distance calculated dynamically',
          speciality: selectedSpecialities.join(', '),
          experience: `${experience} Years`,
          education: formData.education,
          rating: 0,
          full_address: fullClinicAddress,
          detailed_specialties: selectedSpecialities,
          reviews: []
        });

      if (doctorError) throw doctorError;

      alert('Professional Profile Created! Please log in to access your dashboard.');
      navigate('/');
    } catch (error) {
      setErrorMessage(error.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#05110c] flex items-center justify-center p-4">
      <div
        className="bg-[#0a1f14] border border-emerald-500/30 rounded-2xl p-8 w-full max-w-4xl relative"
        style={{ boxShadow: '0 0 40px rgba(16, 185, 129, 0.1)' }}
      >
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 text-emerald-400 hover:text-emerald-300 transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <h2
          className="text-white text-2xl font-bold text-center mb-6"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          Doctor Registration
        </h2>
        {errorMessage && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {errorMessage}
          </div>
        )}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Account Info */}
          <div className="md:col-span-2">
            <h3 className="text-xl font-semibold text-emerald-300 mb-4">Account Information</h3>
          </div>
          <div>
            <label className="block text-emerald-400 text-xs uppercase tracking-wider mb-1.5">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full bg-[#e8f0fe] border border-gray-300 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-sm"
            />
          </div>
          <div>
            <label className="block text-emerald-400 text-xs uppercase tracking-wider mb-1.5">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full bg-[#e8f0fe] border border-gray-300 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-sm"
            />
          </div>

          {/* Professional Info */}
          <div className="md:col-span-2">
            <h3 className="text-xl font-semibold text-emerald-300 mb-4">Professional Information</h3>
          </div>
          <div>
            <label className="block text-emerald-400 text-xs uppercase tracking-wider mb-1.5">Full Name</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              required
              className="w-full bg-[#e8f0fe] border border-gray-300 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-sm"
            />
          </div>
          <div>
            <label className="block text-emerald-400 text-xs uppercase tracking-wider mb-1.5">Education</label>
            <input
              type="text"
              name="education"
              value={formData.education}
              onChange={handleChange}
              required
              className="w-full bg-[#e8f0fe] border border-gray-300 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-sm"
            />
          </div>
          <div>
            <label className="block text-emerald-400 text-xs uppercase tracking-wider mb-1.5">Years of Experience</label>
            <input
              type="number"
              name="yearsExperience"
              value={formData.yearsExperience}
              onChange={handleChange}
              required
              className="w-full bg-[#e8f0fe] border border-gray-300 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-sm"
            />
          </div>

          {/* Clinical Info */}
          <div className="md:col-span-2">
            <h3 className="text-xl font-semibold text-emerald-300 mb-4">Clinical Information</h3>
          </div>
          <div>
            <label className="block text-emerald-400 text-xs uppercase tracking-wider mb-1.5">Clinic Name</label>
            <input
              type="text"
              name="clinicName"
              value={formData.clinicName}
              onChange={handleChange}
              required
              className="w-full bg-[#e8f0fe] border border-gray-300 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-sm"
            />
          </div>
          <div>
            <label className="block text-emerald-400 text-xs uppercase tracking-wider mb-1.5">City</label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              required
              className="w-full bg-[#e8f0fe] border border-gray-300 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-emerald-400 text-xs uppercase tracking-wider mb-1.5">Full Clinic Address</label>
            <textarea
              name="clinicAddress"
              value={formData.clinicAddress}
              onChange={handleChange}
              required
              rows="3"
              className="w-full bg-[#e8f0fe] border border-gray-300 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-sm"
            />
          </div>

          {/* Specialties */}
          <div className="md:col-span-2">
            <h3 className="text-xl font-semibold text-emerald-300 mb-4">Panchakarma Specialties</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {specialtiesOptions.map(specialty => (
                <label key={specialty} className="flex items-center text-white">
                  <input
                    type="checkbox"
                    checked={formData.specialties.includes(specialty)}
                    onChange={() => handleSpecialtyChange(specialty)}
                    className="mr-2 text-emerald-600 focus:ring-emerald-500"
                  />
                  {specialty}
                </label>
              ))}
            </div>
          </div>

          {/* Biography */}
          <div className="md:col-span-2">
            <label className="block text-emerald-400 text-xs uppercase tracking-wider mb-1.5">Biography</label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              required
              rows="4"
              className="w-full bg-[#e8f0fe] border border-gray-300 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-400 hover:to-teal-500 text-white font-semibold py-3.5 rounded-xl transition-all duration-200 shadow-lg shadow-emerald-900/50 text-sm tracking-wide hover:scale-105"
            >
              Create Professional Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DoctorSignup;