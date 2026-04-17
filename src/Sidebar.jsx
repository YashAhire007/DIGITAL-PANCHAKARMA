import React, { useState, useEffect } from 'react';
import { Home, Calendar, BarChart3, User, Menu, X, LogOut } from 'lucide-react';
import { supabase } from './supabaseClient';

const Sidebar = ({ isCollapsed, setIsCollapsed, setActiveTab, navItems, handleLogout, userRole = 'patient' }) => {
  const defaultNavItems = [
    { name: 'Home', icon: Home, href: '#' },
    { name: 'My Appointments', icon: Calendar, href: '#' },
    { name: 'My Dashboard', icon: BarChart3, href: '#' },
    { name: 'Profile', icon: User, href: '#' },
  ];

  const items = navItems || defaultNavItems;

  const [userName, setUserName] = useState('Loading...');
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  // Fetch current user's name
  useEffect(() => {
    const fetchUserName = async () => {
      try {
        setIsLoadingUser(true);
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          // Try to get name from user metadata first
          let name = user.user_metadata?.full_name;
          
          // If not in metadata, fetch from profiles table
          if (!name) {
            const { data: profileData } = await supabase
              .from('profiles')
              .select('full_name')
              .eq('id', user.id)
              .single();
            
            name = profileData?.full_name;
          }
          
          setUserName(name || (userRole === 'doctor' ? 'Doctor' : 'Patient'));
        } else {
          setUserName(userRole === 'doctor' ? 'Doctor' : 'Patient');
        }
      } catch (error) {
        console.error('Error fetching user name:', error);
        setUserName(userRole === 'doctor' ? 'Doctor' : 'Patient');
      } finally {
        setIsLoadingUser(false);
      }
    };

    fetchUserName();
  }, [userRole]);

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-[#d4e8d4] flex flex-col transition-all duration-300 ease-in-out z-50 p-4 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Header & Toggle */}
      <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} mb-8`}>
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#2d5a3d] flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-xs">DP</span>
            </div>
            <div>
              <p className="text-[#2d5a3d] font-bold text-xs leading-tight">DIGITAL</p>
              <p className="text-[#2d5a3d] font-bold text-xs leading-tight">PANCHAKARMA</p>
            </div>
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="text-[#2d5a3d] hover:bg-[#c5e1a5] p-1.5 rounded-lg transition-colors"
        >
          {isCollapsed ? <Menu size={24} /> : <X size={20} />}
        </button>
      </div>

      {/* Profile Section */}
      {!isCollapsed && (
        <div className="flex flex-col items-center mb-8">
          <div className="w-20 h-20 rounded-full border-2 border-[#2d5a3d] flex items-center justify-center mb-2 bg-[#e8f5e9]">
            <User className="w-10 h-10 text-[#2d5a3d]" strokeWidth={1.5} />
          </div>
          <p className="text-[#2d5a3d] font-semibold uppercase text-sm text-center px-2">
            {isLoadingUser ? 'Loading...' : userName}
          </p>
          <p className="text-[#2d5a3d]/70 text-xs font-medium tracking-wider uppercase">{userRole}</p>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 mt-2">
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.name}>
              <button
                onClick={() => setActiveTab(item.name)}
                className={`flex items-center w-full gap-3 text-[#2d5a3d] hover:bg-[#c5e1a5] p-3 rounded-xl transition-colors ${
                  isCollapsed ? 'justify-center' : 'justify-start'
                }`}
              >
                {item.icon && <item.icon size={20} className="flex-shrink-0" />}
                {!isCollapsed && <span className="font-medium text-sm">{item.name}</span>}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Logout */}
      <div className="mt-auto pt-4 border-t border-[#2d5a3d]/10">
        <button 
          onClick={handleLogout}
          className={`flex items-center w-full gap-3 text-[#2d5a3d] hover:bg-[#c5e1a5] p-3 rounded-xl transition-colors ${
            isCollapsed ? 'justify-center' : 'justify-start'
          }`}
        >
          <LogOut size={20} className="flex-shrink-0" />
          {!isCollapsed && <span className="font-medium text-sm">Log Out</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;