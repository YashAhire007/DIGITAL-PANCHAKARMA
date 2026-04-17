import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import toast from 'react-hot-toast';
import { Calendar, User, TrendingUp } from 'lucide-react';

const DoctorDashboards = () => {
  const [patientGroups, setPatientGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    dosha_vata: 33,
    dosha_pitta: 33,
    dosha_kapha: 33,
    vital_agni: 5,
    vital_sleep: 5,
    vital_stress: 5,
    vital_energy: 5,
    treatment_phase: 'Initial Assessment',
    weight_kg: '',
    blood_pressure: '',
    diet_notes: '',
    herb_notes: ''
  });

  useEffect(() => {
    fetchCompletedAppointments();
  }, []);

  const fetchCompletedAppointments = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .eq('status', 'completed')
        .order('scheduled_date', { ascending: false });

      if (error) throw error;
      
      // Group appointments by patient_name
      const grouped = data.reduce((acc, apt) => {
        const name = apt.patient_name || 'Unknown Patient';
        if (!acc[name]) {
          acc[name] = {
            patient_name: name,
            appointments: []
          };
        }
        acc[name].appointments.push(apt);
        return acc;
      }, {});
      
      setPatientGroups(Object.values(grouped));
    } catch (error) {
      toast.error('Error fetching appointments');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = async (patientGroup) => {
    setSelectedPatient(patientGroup);
    
    // Fetch the most recent consultation record for this patient
    const { data: previousRecord, error } = await supabase
      .from('consultation_records')
      .select('*')
      .eq('patient_name', patientGroup.patient_name)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();
    
    if (!error && previousRecord) {
      // Pre-fill form with previous data
      setFormData({
        dosha_vata: previousRecord.dosha_vata || 33,
        dosha_pitta: previousRecord.dosha_pitta || 33,
        dosha_kapha: previousRecord.dosha_kapha || 33,
        vital_agni: previousRecord.vital_agni || 5,
        vital_sleep: previousRecord.vital_sleep || 5,
        vital_stress: previousRecord.vital_stress || 5,
        vital_energy: previousRecord.vital_energy || 5,
        treatment_phase: previousRecord.treatment_phase || 'Initial Assessment',
        weight_kg: previousRecord.weight_kg || '',
        blood_pressure: previousRecord.blood_pressure || '',
        diet_notes: previousRecord.diet_notes || '',
        herb_notes: previousRecord.herb_notes || ''
      });
      toast.success('Previous data loaded for reference');
    } else {
      // Reset to defaults if no previous record
      setFormData({
        dosha_vata: 33,
        dosha_pitta: 33,
        dosha_kapha: 33,
        vital_agni: 5,
        vital_sleep: 5,
        vital_stress: 5,
        vital_energy: 5,
        treatment_phase: 'Initial Assessment',
        weight_kg: '',
        blood_pressure: '',
        diet_notes: '',
        herb_notes: ''
      });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Get the most recent appointment ID for this patient
      const mostRecentAppointment = selectedPatient.appointments[0];
      
      const { error } = await supabase
        .from('consultation_records')
        .insert([
          {
            appointment_id: mostRecentAppointment.id,
            patient_name: selectedPatient.patient_name,
            ...formData
          }
        ]);

      if (error) throw error;

      toast.success('Wellness Dashboard Updated Successfully! 🌱');
      setSelectedPatient(null);
      
      // Reset form
      setFormData({
        dosha_vata: 33, dosha_pitta: 33, dosha_kapha: 33,
        vital_agni: 5, vital_sleep: 5, vital_stress: 5, vital_energy: 5,
        treatment_phase: 'Initial Assessment', weight_kg: '', blood_pressure: '',
        diet_notes: '', herb_notes: ''
      });

    } catch (error) {
      toast.error('Failed to save dashboard');
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-teal-900 mb-2">Patient Wellness Dashboards</h1>
      <p className="text-gray-600 mb-8">Grouped by patient. Click to update their holistic wellness data.</p>

      {/* Patient Cards Grid */}
      {loading ? (
        <p>Loading records...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {patientGroups.map((group) => (
            <div key={group.patient_name} className="bg-white rounded-xl shadow-md border border-teal-100 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <User className="w-8 h-8 text-teal-600" />
                <h3 className="text-xl font-semibold text-teal-800">{group.patient_name}</h3>
              </div>
              
              <div className="mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                  <Calendar className="w-4 h-4" />
                  <span className="font-medium">Completed Appointments:</span>
                </div>
                <div className="space-y-1 ml-6">
                  {group.appointments.slice(0, 3).map((apt) => (
                    <p key={apt.id} className="text-sm text-gray-600">
                      • {apt.scheduled_date} at {apt.scheduled_time}
                    </p>
                  ))}
                  {group.appointments.length > 3 && (
                    <p className="text-xs text-gray-500 italic">
                      +{group.appointments.length - 3} more appointment(s)
                    </p>
                  )}
                </div>
              </div>
              
              <button
                onClick={() => handleOpenModal(group)}
                className="mt-4 w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-medium py-3 px-4 rounded-lg transition-all flex items-center justify-center gap-2 shadow-md"
              >
                <TrendingUp className="w-5 h-5" />
                Update Wellness Dashboard
              </button>
            </div>
          ))}
          {patientGroups.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-500">
              No completed appointments found in history.
            </div>
          )}
        </div>
      )}

      {/* The Data Entry Modal */}
      {selectedPatient && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-8 my-8 relative">
            
            <button 
              onClick={() => setSelectedPatient(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 text-2xl font-bold"
            >
              ×
            </button>

            <h2 className="text-2xl font-bold text-teal-900 mb-2">
              Update Wellness Log: {selectedPatient.patient_name}
            </h2>
            <p className="text-sm text-gray-600 mb-6">
              Total visits: {selectedPatient.appointments.length} | Last visit: {selectedPatient.appointments[0].scheduled_date}
            </p>

            <form onSubmit={handleSubmit} className="space-y-8">
              
              {/* DOSHA BALANCE SECTION */}
              <div className="bg-teal-50 p-5 rounded-xl border border-teal-100">
                <h3 className="font-semibold text-teal-800 mb-4 border-b border-teal-200 pb-2">Dosha Balance (0-100)</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Vata: {formData.dosha_vata}</label>
                    <input type="range" name="dosha_vata" min="0" max="100" value={formData.dosha_vata} onChange={handleInputChange} className="w-full accent-teal-600" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Pitta: {formData.dosha_pitta}</label>
                    <input type="range" name="dosha_pitta" min="0" max="100" value={formData.dosha_pitta} onChange={handleInputChange} className="w-full accent-teal-600" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kapha: {formData.dosha_kapha}</label>
                    <input type="range" name="dosha_kapha" min="0" max="100" value={formData.dosha_kapha} onChange={handleInputChange} className="w-full accent-teal-600" />
                  </div>
                </div>
              </div>

              {/* VITALITY SCORES */}
              <div>
                <h3 className="font-semibold text-teal-800 mb-4 border-b pb-2">Vitality Scores (1-10)</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {['agni', 'sleep', 'stress', 'energy'].map((vital) => (
                    <div key={vital}>
                      <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">{vital}: {formData[`vital_${vital}`]}</label>
                      <input type="range" name={`vital_${vital}`} min="1" max="10" value={formData[`vital_${vital}`]} onChange={handleInputChange} className="w-full accent-teal-500" />
                    </div>
                  ))}
                </div>
              </div>

              {/* CLINICAL DATA */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Treatment Phase</label>
                  <select name="treatment_phase" value={formData.treatment_phase} onChange={handleInputChange} className="w-full border-gray-300 rounded-lg shadow-sm focus:border-teal-500 focus:ring-teal-500 p-2 border">
                    <option value="Initial Assessment">Initial Assessment</option>
                    <option value="Purification">Purification</option>
                    <option value="Rejuvenation">Rejuvenation</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
                  <input type="number" step="0.1" name="weight_kg" value={formData.weight_kg} onChange={handleInputChange} className="w-full border-gray-300 rounded-lg shadow-sm p-2 border focus:ring-teal-500" placeholder="e.g. 70.5" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Blood Pressure</label>
                  <input type="text" name="blood_pressure" value={formData.blood_pressure} onChange={handleInputChange} className="w-full border-gray-300 rounded-lg shadow-sm p-2 border focus:ring-teal-500" placeholder="e.g. 120/80" />
                </div>
              </div>

              {/* NOTES */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prescribed Diet</label>
                  <textarea name="diet_notes" value={formData.diet_notes} onChange={handleInputChange} rows="3" className="w-full border-gray-300 rounded-lg shadow-sm p-2 border focus:ring-teal-500" placeholder="e.g. Pitta-pacifying diet, avoid spicy food..."></textarea>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prescribed Herbs</label>
                  <textarea name="herb_notes" value={formData.herb_notes} onChange={handleInputChange} rows="3" className="w-full border-gray-300 rounded-lg shadow-sm p-2 border focus:ring-teal-500" placeholder="e.g. Triphala before bed..."></textarea>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button 
                  type="button" 
                  onClick={() => setSelectedPatient(null)}
                  className="mr-4 px-6 py-2 text-gray-600 hover:text-gray-900 font-medium"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="bg-teal-600 hover:bg-teal-700 text-white font-medium py-2 px-8 rounded-lg shadow-md transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : 'Save New Record'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorDashboards;
