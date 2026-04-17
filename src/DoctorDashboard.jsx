import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Home, Calendar, BarChart3, User, LogOut, Menu, X, Leaf, ClipboardList, MessageCircle } from 'lucide-react';
import { supabase } from './supabaseClient';
import DoctorHome from './DoctorHome';
import DoctorCalendar from './DoctorCalendar';
import DoctorDashboards from './DoctorDashboards';
import DoctorProfile from './DoctorProfile';
import DoctorPlanner from './DoctorPlanner';
import ChatInterface from './ChatInterface';

const DoctorDashboard = () => {
  const [activeTab, setActiveTab] = useState('Home');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [calendarScheduleIntent, setCalendarScheduleIntent] = useState(null);
  const [doctorName, setDoctorName] = useState('Doctor');
  const [patientIdForPlan, setPatientIdForPlan] = useState(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Fetch the doctor's name for the sidebar profile
  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        let name = user.user_metadata?.full_name || 'Doctor';
        setDoctorName(name);
      }
    };
    fetchUser();
  }, []);

  const clearCalendarScheduleIntent = useCallback(() => {
    setCalendarScheduleIntent(null);
  }, []);

  const handleCreatePlanClick = useCallback((patientId) => {
    setPatientIdForPlan(patientId);
    setActiveTab('All Plans');
    // Update URL with patientId parameter so it persists
    navigate(`?patientId=${patientId}`);
  }, [navigate]);

  const tabs = [
    { name: 'Home', icon: Home },
    { name: 'All Appointments', icon: Calendar },
    { name: 'All Plans', icon: ClipboardList },
    { name: 'Messages', icon: MessageCircle },
    { name: 'Dashboard', icon: BarChart3 },
    { name: 'Profile', icon: User },
  ];

  // Auto-switch to Messages tab if doctorId/planId params are present
  useEffect(() => {
    const doctorId = searchParams.get('doctorId');
    const planId = searchParams.get('planId');
    if (doctorId && planId) {
      setActiveTab('Messages');
    }
  }, [searchParams]);

  const renderContent = () => {
    switch (activeTab) {
      case 'Home':
        return (
          <DoctorHome
            setActiveTab={setActiveTab}
            openScheduleForAppointment={(appointmentId) => {
              setCalendarScheduleIntent({ appointmentId });
              setActiveTab('All Appointments');
            }}
            // Passing down the sidebar state in case DoctorHome needs it for anything
            isSidebarOpen={isSidebarOpen}
            setIsSidebarOpen={setIsSidebarOpen}
          />
        );
      case 'All Appointments':
        return (
          <DoctorCalendar
            scheduleIntent={calendarScheduleIntent}
            onScheduleIntentConsumed={clearCalendarScheduleIntent}
            onCreatePlan={handleCreatePlanClick}
          />
        );
      case 'All Plans':
        return <DoctorPlanner patientId={patientIdForPlan} />;
      case 'Messages':
        return <ChatInterface isCollapsed={!isSidebarOpen} />;
      case 'Dashboard':
        return <DoctorDashboards />;
      case 'Profile':
        return <DoctorProfile />;
      default:
        return <DoctorHome setActiveTab={setActiveTab} />;
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-[#e8f5e9] overflow-hidden">
      
      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen bg-[#d4e8d4] flex flex-col transition-all duration-300 ease-in-out z-50 shadow-sm ${
          isSidebarOpen ? 'w-64' : 'w-20'
        }`}
      >
        {/* Header & Toggle */}
        <div className={`p-4 flex items-center ${isSidebarOpen ? 'justify-between' : 'justify-center'} mb-4`}>
          {isSidebarOpen && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#2d5a3d] flex items-center justify-center flex-shrink-0">
                <Leaf className="w-5 h-5 text-[#90EE90]" />
              </div>
              <div>
                <p className="text-[#2d5a3d] font-bold text-xs leading-tight">DIGITAL</p>
                <p className="text-[#2d5a3d] font-bold text-xs leading-tight">PANCHAKARMA</p>
              </div>
            </div>
          )}
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="text-[#2d5a3d] hover:bg-[#c5e1a5] p-1.5 rounded-lg transition-colors flex-shrink-0"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Profile Section */}
        {isSidebarOpen && (
          <div className="flex flex-col items-center mb-8 px-4 animate-fade-in">
            <div className="w-20 h-20 rounded-full border-2 border-[#2d5a3d] flex items-center justify-center mb-2 bg-[#e8f5e9]">
              <User className="w-10 h-10 text-[#2d5a3d]" strokeWidth={1.5} />
            </div>
            <p className="text-[#2d5a3d] font-bold uppercase text-sm text-center line-clamp-1">
              {doctorName.toLowerCase().startsWith('dr') ? doctorName : `DR. ${doctorName}`}
            </p>
            <p className="text-[#2d5a3d]/70 text-xs font-bold tracking-wider">DOCTOR</p>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 px-3 space-y-2 overflow-y-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.name;
            return (
              <button
                key={tab.name}
                onClick={() => setActiveTab(tab.name)}
                title={!isSidebarOpen ? tab.name : undefined}
                className={`flex items-center w-full gap-3 p-3 rounded-xl transition-colors ${
                  isSidebarOpen ? 'justify-start' : 'justify-center'
                } ${
                  active
                    ? 'bg-[#2d5a3d] text-white shadow-md'
                    : 'text-[#2d5a3d] hover:bg-[#c5e1a5]'
                }`}
              >
                <Icon size={20} className="flex-shrink-0" />
                {isSidebarOpen && <span className="font-semibold text-sm">{tab.name}</span>}
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 mt-auto border-t border-[#2d5a3d]/10">
          <button
            onClick={handleLogout}
            title={!isSidebarOpen ? 'Log Out' : undefined}
            className={`flex items-center w-full gap-3 text-[#2d5a3d] hover:bg-[#c5e1a5] p-3 rounded-xl transition-colors ${
              isSidebarOpen ? 'justify-start' : 'justify-center'
            }`}
          >
            <LogOut size={20} className="flex-shrink-0" />
            {isSidebarOpen && <span className="font-semibold text-sm">Log Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className={`flex-1 transition-all duration-300 ease-in-out w-full ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}>
        {renderContent()}
      </main>

    </div>
  );
};

export default DoctorDashboard;