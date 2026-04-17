import { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Activity, Heart, Moon, Zap, TrendingUp, Scale, Droplet, Leaf } from 'lucide-react';

const PatientHealthDashboard = ({ isCollapsed }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get authenticated user
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        
        if (userError || !user) {
          console.error('Error fetching user:', userError);
          setLoading(false);
          return;
        }
        
        setCurrentUser(user);
        
        // Get patient name from patient_profiles or use fallback
        let patientName = user.user_metadata?.full_name || user.email;
        
        const { data: profile } = await supabase
          .from('patient_profiles')
          .select('patient_name')
          .eq('patient_name', patientName)
          .single();
        
        if (profile && profile.patient_name) {
          patientName = profile.patient_name;
        }
        
        // Fetch consultation records for THIS patient only
        const { data: record, error } = await supabase
          .from('consultation_records')
          .select('*')
          .eq('patient_name', patientName)
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        if (!error && record) {
          setData(record);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className={`transition-all duration-300 ${isCollapsed ? 'ml-20' : 'ml-64'} p-8 flex items-center justify-center min-h-screen`}>
        <div className="animate-pulse text-cyan-600 text-xl">Loading your wellness data...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className={`transition-all duration-300 ${isCollapsed ? 'ml-20' : 'ml-64'} p-8 flex items-center justify-center min-h-screen`}>
        <div className="max-w-2xl w-full">
          <div className="bg-gradient-to-br from-emerald-50 to-cyan-50 border-2 border-emerald-200 rounded-2xl shadow-xl p-12 text-center">
            <div className="mb-6">
              <Leaf className="w-20 h-20 text-emerald-500 mx-auto mb-4" />
              <h2 className="text-3xl font-bold text-gray-800 mb-3">🌿 Welcome to Your Wellness Dashboard</h2>
              <p className="text-lg text-gray-600 leading-relaxed">
                Complete your first appointment to unlock your holistic health insights!
              </p>
            </div>
            <div className="bg-white/60 rounded-xl p-6 mt-6">
              <p className="text-sm text-gray-600">
                Your personalized Ayurvedic health data will appear here after your doctor completes your consultation.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const doshaData = [
    { name: 'Vata', value: data.dosha_vata, color: '#7DD3FC' },
    { name: 'Pitta', value: data.dosha_pitta, color: '#FCD34D' },
    { name: 'Kapha', value: data.dosha_kapha, color: '#86EFAC' }
  ];

  const vitalityData = [
    { name: 'Agni', value: data.vital_agni, icon: Activity },
    { name: 'Sleep', value: data.vital_sleep, icon: Moon },
    { name: 'Stress', value: data.vital_stress, icon: Heart },
    { name: 'Energy', value: data.vital_energy, icon: Zap }
  ];

  const phases = ['Initial Assessment', 'Purification', 'Rejuvenation', 'Maintenance'];
  const currentPhaseIndex = phases.indexOf(data.treatment_phase);

  return (
    <div className={`transition-all duration-300 ${isCollapsed ? 'ml-20' : 'ml-64'} p-8 bg-gradient-to-br from-cyan-50 via-mint-50 to-emerald-50 min-h-screen`}>
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-cyan-100">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <Leaf className="w-8 h-8 text-emerald-500" />
            Your Ayurvedic Wellness Dashboard
          </h1>
          <p className="text-gray-600 mt-2">Holistic insights into your mind-body balance</p>
        </div>

        {/* Dosha Balance & Vitality Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Dosha Balance Chart */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-cyan-100">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Droplet className="w-6 h-6 text-cyan-500" />
              Dosha Balance
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={doshaData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {doshaData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Vitality Metrics */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-cyan-100">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-emerald-500" />
              Vitality Metrics
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={vitalityData}>
                <XAxis dataKey="name" />
                <YAxis domain={[0, 10]} />
                <Tooltip />
                <Bar dataKey="value" fill="#10B981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Treatment Progress */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-cyan-100">
          <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
            <Activity className="w-6 h-6 text-purple-500" />
            Treatment Progress
          </h2>
          <div className="flex items-center justify-between">
            {phases.map((phase, index) => (
              <div key={phase} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                    index <= currentPhaseIndex 
                      ? 'bg-gradient-to-br from-emerald-400 to-cyan-500 text-white' 
                      : 'bg-gray-200 text-gray-500'
                  }`}>
                    {index + 1}
                  </div>
                  <p className={`mt-2 text-sm font-medium text-center ${
                    index <= currentPhaseIndex ? 'text-emerald-600' : 'text-gray-400'
                  }`}>
                    {phase}
                  </p>
                </div>
                {index < phases.length - 1 && (
                  <div className={`h-1 flex-1 mx-2 ${
                    index < currentPhaseIndex ? 'bg-gradient-to-r from-emerald-400 to-cyan-500' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Vitals & Notes */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Weight */}
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl shadow-lg p-6 border border-cyan-200">
            <div className="flex items-center gap-3 mb-2">
              <Scale className="w-6 h-6 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-800">Weight</h3>
            </div>
            <p className="text-3xl font-bold text-blue-600">{data.weight_kg} kg</p>
          </div>

          {/* Blood Pressure */}
          <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-2xl shadow-lg p-6 border border-red-200">
            <div className="flex items-center gap-3 mb-2">
              <Heart className="w-6 h-6 text-red-600" />
              <h3 className="text-lg font-semibold text-gray-800">Blood Pressure</h3>
            </div>
            <p className="text-3xl font-bold text-red-600">{data.blood_pressure}</p>
          </div>

          {/* Diet Notes */}
          <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-2xl shadow-lg p-6 border border-amber-200">
            <div className="flex items-center gap-3 mb-2">
              <Leaf className="w-6 h-6 text-amber-600" />
              <h3 className="text-lg font-semibold text-gray-800">Diet Notes</h3>
            </div>
            <p className="text-sm text-gray-700 line-clamp-3">{data.diet_notes || 'No notes available'}</p>
          </div>

          {/* Herb Notes */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl shadow-lg p-6 border border-green-200">
            <div className="flex items-center gap-3 mb-2">
              <Droplet className="w-6 h-6 text-green-600" />
              <h3 className="text-lg font-semibold text-gray-800">Herb Notes</h3>
            </div>
            <p className="text-sm text-gray-700 line-clamp-3">{data.herb_notes || 'No notes available'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientHealthDashboard;
