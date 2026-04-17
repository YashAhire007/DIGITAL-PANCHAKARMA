import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Home, Calendar, BarChart3, User, FileText, MessageCircle } from 'lucide-react';
import { supabase } from './supabaseClient';
import Sidebar from './Sidebar';
import PatientHome from './PatientHome';
import MyAppointments from './MyAppointments';
import PatientHealthDashboard from './PatientHealthDashboard';
import PatientProfile from './PatientProfile';
import PatientPlan from './PatientPlan';
import ChatInterface from './ChatInterface';

const PatientDashboard = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('Home');
  const [preSelectedDoctor, setPreSelectedDoctor] = useState(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const navItems = [
    { name: 'Home', icon: Home, href: '#' },
    { name: 'My Appointments', icon: Calendar, href: '#' },
    { name: 'My Plans', icon: FileText, href: '#' },
    { name: 'Messages', icon: MessageCircle, href: '#' },
    { name: 'My Dashboard', icon: BarChart3, href: '#' },
    { name: 'Profile', icon: User, href: '#' },
  ];

  // Auto-switch to Messages tab if doctorId/planId params are present
  useEffect(() => {
    const doctorId = searchParams.get('doctorId');
    const planId = searchParams.get('planId');
    if (doctorId && planId) {
      setActiveTab('Messages');
    }
  }, [searchParams]);

  const handleBookNow = (doctor) => {
    setPreSelectedDoctor(doctor);
    setActiveTab('My Appointments');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#e8f5e9] relative">
      <Sidebar 
        isCollapsed={isCollapsed} 
        setIsCollapsed={setIsCollapsed} 
        setActiveTab={setActiveTab} 
        handleLogout={handleLogout} 
        navItems={navItems}
        userRole="patient"
      />
      
      {activeTab === 'Home' && <PatientHome isCollapsed={isCollapsed} handleBookNow={handleBookNow} />}
      {activeTab === 'My Appointments' && <MyAppointments isCollapsed={isCollapsed} preSelectedDoctor={preSelectedDoctor} setPreSelectedDoctor={setPreSelectedDoctor} />}
      {activeTab === 'My Plans' && <PatientPlan isCollapsed={isCollapsed} />}
      {activeTab === 'Messages' && <ChatInterface isCollapsed={isCollapsed} />}
      {activeTab === 'My Dashboard' && <PatientHealthDashboard isCollapsed={isCollapsed} />}
      {activeTab === 'Profile' && <PatientProfile isCollapsed={isCollapsed} />}
    </div>
  );
};

export default PatientDashboard;