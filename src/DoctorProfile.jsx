import { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import toast from 'react-hot-toast';
import { Building2, MapPin, GraduationCap, Award, Stethoscope, FileText, Save, User } from 'lucide-react';

const DoctorProfile = () => {
  const [formData, setFormData] = useState({
    name: '',
    clinic_address: '',
    full_address: '',
    speciality: '',
    detailed_specialties: [],
    experience: '',
    education: '',
    rating: 0
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [doctorId, setDoctorId] = useState(null);

  const specialtiesOptions = ['Vamana', 'Virechana', 'Basti', 'Nasya', 'Raktamokshana'];

  useEffect(() => {
    const fetchDoctorProfile = async () => {
      try {
        // Get authenticated user
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        
        if (userError || !user) {
          console.error('Error fetching user:', userError);
          toast.error('Please log in to view your profile');
          setLoading(false);
          return;
        }
        
        // Fetch doctor profile using user ID
        const { data: doctor, error: doctorError } = await supabase
          .from('doctors')
          .select('*')
          .eq('id', user.id)
          .single();
        
        if (doctorError) {
          console.error('Error fetching doctor profile:', doctorError);
          toast.error('Could not load profile');
          setLoading(false);
          return;
        }

        if (doctor) {
          setFormData({
            name: doctor.name || '',
            clinic_address: doctor.clinic_address || '',
            full_address: doctor.full_address || '',
            speciality: doctor.speciality || '',
            detailed_specialties: doctor.detailed_specialties || [],
            experience: doctor.experience || '',
            education: doctor.education || '',
            rating: doctor.rating || 0
          });
          setDoctorId(doctor.id);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
        toast.error('Error loading profile');
      } finally {
        setLoading(false);
      }
    };

    fetchDoctorProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSpecialtyToggle = (specialty) => {
    setFormData(prev => {
      const currentSpecialties = prev.detailed_specialties || [];
      const isSelected = currentSpecialties.includes(specialty);
      
      const newSpecialties = isSelected
        ? currentSpecialties.filter(s => s !== specialty)
        : [...currentSpecialties, specialty];
      
      return {
        ...prev,
        detailed_specialties: newSpecialties,
        speciality: newSpecialties.join(', ')
      };
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const { error } = await supabase
        .from('doctors')
        .update({
          name: formData.name,
          clinic_address: formData.clinic_address,
          full_address: formData.full_address,
          speciality: formData.speciality,
          detailed_specialties: formData.detailed_specialties,
          experience: formData.experience,
          education: formData.education
        })
        .eq('id', doctorId);

      if (error) throw error;
      toast.success('Profile updated successfully! 🩺');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <div className="animate-pulse text-teal-600 text-xl">Loading your profile...</div>
      </div>
    );
  }

  return (
    <div className="p-8 bg-gradient-to-br from-slate-50 via-white to-teal-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Stethoscope className="w-10 h-10 text-teal-600" />
            <h1 className="text-4xl font-bold text-gray-800">Doctor Profile</h1>
          </div>
          <p className="text-gray-600">Update your professional information and clinic details</p>
        </div>

        <form onSubmit={handleUpdate} className="space-y-6">
          
          {/* Professional Information */}
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-teal-100">
            <div className="flex items-center gap-2 mb-6">
              <User className="w-6 h-6 text-teal-600" />
              <h2 className="text-2xl font-semibold text-gray-800">Professional Information</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition"
                  placeholder="Dr. Your Name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4" />
                  Education *
                </label>
                <input
                  type="text"
                  name="education"
                  value={formData.education}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition"
                  placeholder="e.g., BAMS from Ayurvedic University"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Award className="w-4 h-4" />
                  Years of Experience *
                </label>
                <input
                  type="text"
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition"
                  placeholder="e.g., 10 Years"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                <input
                  type="number"
                  name="rating"
                  value={formData.rating}
                  readOnly
                  disabled
                  step="0.1"
                  min="0"
                  max="5"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
                />
                <p className="text-xs text-gray-500 mt-1">Rating is calculated from patient reviews</p>
              </div>
            </div>
          </div>

          {/* Clinic Information */}
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-teal-100">
            <div className="flex items-center gap-2 mb-6">
              <Building2 className="w-6 h-6 text-teal-600" />
              <h2 className="text-2xl font-semibold text-gray-800">Clinic Information</h2>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Clinic Address (Short) *
                </label>
                <input
                  type="text"
                  name="clinic_address"
                  value={formData.clinic_address}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition"
                  placeholder="e.g., Wellness Clinic, Nashik"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Clinic Address *</label>
                <textarea
                  name="full_address"
                  value={formData.full_address}
                  onChange={handleChange}
                  required
                  rows="3"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition"
                  placeholder="Complete address with landmarks, city, state, and pincode"
                />
              </div>
            </div>
          </div>

          {/* Specialties */}
          <div className="bg-gradient-to-br from-teal-50 to-emerald-50 rounded-2xl shadow-lg p-8 border border-teal-200">
            <div className="flex items-center gap-2 mb-6">
              <FileText className="w-6 h-6 text-teal-600" />
              <h2 className="text-2xl font-semibold text-gray-800">Panchakarma Specialties</h2>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
              {specialtiesOptions.map(specialty => (
                <label 
                  key={specialty} 
                  className="flex items-center gap-2 p-3 bg-white rounded-lg border border-teal-200 hover:bg-teal-50 transition cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={formData.detailed_specialties?.includes(specialty) || false}
                    onChange={() => handleSpecialtyToggle(specialty)}
                    className="w-4 h-4 text-teal-600 focus:ring-teal-500 rounded"
                  />
                  <span className="text-gray-700 font-medium">{specialty}</span>
                </label>
              ))}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Speciality Summary</label>
              <input
                type="text"
                name="speciality"
                value={formData.speciality}
                readOnly
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                placeholder="Select specialties above"
              />
              <p className="text-xs text-gray-500 mt-1">This is auto-generated from your selected specialties</p>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-center">
            <button
              type="submit"
              disabled={saving}
              className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white font-semibold px-12 py-4 rounded-xl shadow-lg hover:from-teal-700 hover:to-emerald-700 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center gap-3"
            >
              <Save className="w-5 h-5" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DoctorProfile;
