import { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import toast from 'react-hot-toast';
import { User, Phone, MapPin, Heart, Leaf, Flame, Moon, Utensils, Pill, FileText, Sparkles, Save } from 'lucide-react';

const PatientProfile = ({ isCollapsed }) => {
  const [formData, setFormData] = useState({
    patient_name: '',
    age: '',
    gender: '',
    phone: '',
    location: '',
    primary_concern: '',
    prakriti: '',
    agni: '',
    sleep_pattern: '',
    diet: '',
    current_medications: '',
    past_medical_history: '',
    panchakarma_experience: ''
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileExists, setProfileExists] = useState(false);
  const [profileId, setProfileId] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        // Get authenticated user
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        
        if (userError || !user) {
          console.error('Error fetching user:', userError);
          toast.error('Please log in to view your profile');
          setLoading(false);
          return;
        }
        
        setCurrentUser(user);
        
        // Get patient name from user metadata or email
        const patientName = user.user_metadata?.full_name || user.email;
        
        // Fetch existing profile
        const { data: profile, error: profileError } = await supabase
          .from('patient_profiles')
          .select('*')
          .eq('patient_name', patientName)
          .single();
        
        if (profile) {
          // Profile exists - populate form
          setFormData({
            patient_name: profile.patient_name || '',
            age: profile.age || '',
            gender: profile.gender || '',
            phone: profile.phone || '',
            location: profile.location || '',
            primary_concern: profile.primary_concern || '',
            prakriti: profile.prakriti || '',
            agni: profile.agni || '',
            sleep_pattern: profile.sleep_pattern || '',
            diet: profile.diet || '',
            current_medications: profile.current_medications || '',
            past_medical_history: profile.past_medical_history || '',
            panchakarma_experience: profile.panchakarma_experience || ''
          });
          setProfileExists(true);
          setProfileId(profile.id);
        } else {
          // No profile yet - set default name
          setFormData(prev => ({
            ...prev,
            patient_name: patientName
          }));
          setProfileExists(false);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
        toast.error('Error loading profile');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (profileExists && profileId) {
        // Update existing profile
        const { error } = await supabase
          .from('patient_profiles')
          .update({
            patient_name: formData.patient_name,
            age: parseInt(formData.age),
            gender: formData.gender,
            phone: formData.phone,
            location: formData.location,
            primary_concern: formData.primary_concern,
            prakriti: formData.prakriti,
            agni: formData.agni,
            sleep_pattern: formData.sleep_pattern,
            diet: formData.diet,
            current_medications: formData.current_medications,
            past_medical_history: formData.past_medical_history,
            panchakarma_experience: formData.panchakarma_experience
          })
          .eq('id', profileId);

        if (error) throw error;
        toast.success('Profile updated successfully! 🌿');
      } else {
        // Create new profile if it doesn't exist
        const { data, error } = await supabase
          .from('patient_profiles')
          .insert([{
            patient_name: formData.patient_name,
            age: parseInt(formData.age),
            gender: formData.gender,
            phone: formData.phone,
            location: formData.location,
            primary_concern: formData.primary_concern,
            prakriti: formData.prakriti,
            agni: formData.agni,
            sleep_pattern: formData.sleep_pattern,
            diet: formData.diet,
            current_medications: formData.current_medications,
            past_medical_history: formData.past_medical_history,
            panchakarma_experience: formData.panchakarma_experience
          }])
          .select()
          .single();

        if (error) throw error;
        setProfileExists(true);
        setProfileId(data.id);
        toast.success('Profile created successfully! 🌿');
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      toast.error('Failed to save profile: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className={`transition-all duration-300 ${isCollapsed ? 'ml-20' : 'ml-64'} p-8 flex items-center justify-center min-h-screen`}>
        <div className="animate-pulse text-emerald-600 text-xl">Loading your profile...</div>
      </div>
    );
  }

  return (
    <div className={`transition-all duration-300 ${isCollapsed ? 'ml-20' : 'ml-64'} p-8 bg-gradient-to-br from-emerald-50 via-white to-cyan-50 min-h-screen`}>
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Leaf className="w-10 h-10 text-emerald-600" />
            <h1 className="text-4xl font-bold text-gray-800">My Profile</h1>
          </div>
          <p className="text-gray-600">
            {profileExists ? 'Update your wellness profile information' : 'Complete your wellness profile'}
          </p>
        </div>

        <form onSubmit={handleUpdate} className="space-y-6">
          
          {/* Personal Information Section */}
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-emerald-100">
            <div className="flex items-center gap-2 mb-6">
              <User className="w-6 h-6 text-emerald-600" />
              <h2 className="text-2xl font-semibold text-gray-800">Personal Information</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                <input
                  type="text"
                  name="patient_name"
                  value={formData.patient_name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Age *</label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  required
                  min="1"
                  max="120"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                  placeholder="Enter your age"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Gender *</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Phone Number *
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                  placeholder="Enter your phone number"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Location
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                  placeholder="City, State"
                />
              </div>
            </div>
          </div>

          {/* Health Concerns Section */}
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-emerald-100">
            <div className="flex items-center gap-2 mb-6">
              <Heart className="w-6 h-6 text-rose-500" />
              <h2 className="text-2xl font-semibold text-gray-800">Health Concerns</h2>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Primary Concern *</label>
              <textarea
                name="primary_concern"
                value={formData.primary_concern}
                onChange={handleChange}
                required
                rows="4"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                placeholder="Describe your main health concerns or goals..."
              />
            </div>
          </div>

          {/* Ayurvedic Profile Section */}
          <div className="bg-gradient-to-br from-emerald-50 to-cyan-50 rounded-2xl shadow-lg p-8 border border-emerald-200">
            <div className="flex items-center gap-2 mb-6">
              <Sparkles className="w-6 h-6 text-emerald-600" />
              <h2 className="text-2xl font-semibold text-gray-800">Ayurvedic Profile</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Leaf className="w-4 h-4 text-green-600" />
                  Prakriti (Constitution)
                </label>
                <select
                  name="prakriti"
                  value={formData.prakriti}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition bg-white"
                >
                  <option value="">Select your prakriti</option>
                  <option value="Vata">Vata (Air & Space)</option>
                  <option value="Pitta">Pitta (Fire & Water)</option>
                  <option value="Kapha">Kapha (Earth & Water)</option>
                  <option value="Vata-Pitta">Vata-Pitta</option>
                  <option value="Vata-Kapha">Vata-Kapha</option>
                  <option value="Pitta-Kapha">Pitta-Kapha</option>
                  <option value="Tridoshic">Tridoshic (Balanced)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Flame className="w-4 h-4 text-orange-600" />
                  Agni (Digestive Fire)
                </label>
                <select
                  name="agni"
                  value={formData.agni}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition bg-white"
                >
                  <option value="">Select your agni</option>
                  <option value="Sama (Balanced)">Sama (Balanced)</option>
                  <option value="Vishama (Irregular)">Vishama (Irregular)</option>
                  <option value="Tikshna (Sharp)">Tikshna (Sharp)</option>
                  <option value="Manda (Slow)">Manda (Slow)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Moon className="w-4 h-4 text-indigo-600" />
                  Sleep Pattern
                </label>
                <select
                  name="sleep_pattern"
                  value={formData.sleep_pattern}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition bg-white"
                >
                  <option value="">Select sleep pattern</option>
                  <option value="Excellent (7-8 hours, deep)">Excellent (7-8 hours, deep)</option>
                  <option value="Good (6-7 hours, restful)">Good (6-7 hours, restful)</option>
                  <option value="Fair (5-6 hours, light)">Fair (5-6 hours, light)</option>
                  <option value="Poor (Less than 5 hours)">Poor (Less than 5 hours)</option>
                  <option value="Irregular">Irregular</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-amber-600" />
                  Diet Type
                </label>
                <select
                  name="diet"
                  value={formData.diet}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition bg-white"
                >
                  <option value="">Select diet type</option>
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="Vegan">Vegan</option>
                  <option value="Non-Vegetarian">Non-Vegetarian</option>
                  <option value="Sattvic">Sattvic</option>
                  <option value="Mixed">Mixed</option>
                </select>
              </div>
            </div>
          </div>

          {/* Medical History Section */}
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-emerald-100">
            <div className="flex items-center gap-2 mb-6">
              <FileText className="w-6 h-6 text-blue-600" />
              <h2 className="text-2xl font-semibold text-gray-800">Medical History</h2>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Pill className="w-4 h-4" />
                  Current Medications
                </label>
                <textarea
                  name="current_medications"
                  value={formData.current_medications}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                  placeholder="List any medications you are currently taking..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Past Medical History</label>
                <textarea
                  name="past_medical_history"
                  value={formData.past_medical_history}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                  placeholder="Any previous medical conditions, surgeries, or treatments..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Panchakarma Experience</label>
                <textarea
                  name="panchakarma_experience"
                  value={formData.panchakarma_experience}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                  placeholder="Have you undergone Panchakarma before? Describe your experience..."
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-center">
            <button
              type="submit"
              disabled={saving}
              className="bg-gradient-to-r from-emerald-500 to-emerald-700 text-white font-semibold px-12 py-4 rounded-xl shadow-lg hover:from-emerald-600 hover:to-emerald-800 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center gap-3"
            >
              <Save className="w-5 h-5" />
              {saving ? 'Saving...' : profileExists ? 'Save Changes' : 'Create Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PatientProfile;
