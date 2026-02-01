
import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Users, Package, ArrowLeftRight, 
  ClipboardCheck, FileText, Banknote, Receipt, 
  BarChart3, UserCircle, LogOut, Camera, Settings,
  Menu, X, ChevronLeft, ChevronRight
} from 'lucide-react';
import { UserType, Staff } from '../types';

interface DashboardLayoutProps {
  user: { type: UserType; data?: Staff };
  onLogout: () => void;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ user, onLogout }) => {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  // Handle window resize to auto-hide sidebar on mobile
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (mobile) setIsSidebarOpen(false);
      else setIsSidebarOpen(true);
    };

    window.addEventListener('resize', handleResize);
    handleResize(); // Initial check
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close sidebar when navigating on mobile
  useEffect(() => {
    if (isMobile) {
      setIsSidebarOpen(false);
    }
  }, [location.pathname, isMobile]);

  const adminMenu = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Staff', icon: Users, path: '/staff' },
    { name: 'Inventori', icon: Package, path: '/inventory' },
    { name: 'Pinjaman Barang', icon: ArrowLeftRight, path: '/loans' },
    { name: 'Assign Job', icon: ClipboardCheck, path: '/jobs' },
    { name: 'Dashboard Staff', icon: UserCircle, path: '/staff-view' },
    { name: 'Invois', icon: FileText, path: '/invoices' },
    { name: 'Gaji Staff', icon: Banknote, path: '/payroll' },
    { name: 'Claims Staff', icon: Receipt, path: '/claims' },
    { name: 'Laporan Kewangan', icon: BarChart3, path: '/finance' },
    { name: 'Tetapan Sistem', icon: Settings, path: '/settings' },
  ];

  const staffMenu = [
    { name: 'Dashboard Saya', icon: UserCircle, path: '/' },
  ];

  const menuItems = user.type === UserType.ADMIN ? adminMenu : staffMenu;

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    <div className="h-full w-full flex overflow-hidden bg-[#0a0a14] relative">
      {/* Mobile Backdrop */}
      {isMobile && isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`
          ${isMobile ? 'fixed inset-y-0 left-0 z-50 shadow-2xl' : 'relative'}
          ${isSidebarOpen ? 'w-64 translate-x-0' : 'w-0 -translate-x-full lg:w-20 lg:translate-x-0'}
          bg-[#0f0f1a] border-r border-[#2a2a4a] flex flex-col flex-shrink-0 transition-all duration-300 ease-in-out overflow-hidden
        `}
      >
        <div className={`p-6 border-b border-[#2a2a4a] flex items-center justify-between ${!isSidebarOpen && !isMobile ? 'justify-center px-2' : ''}`}>
          <div className={`flex items-center gap-3 ${!isSidebarOpen && !isMobile ? 'hidden' : 'flex'}`}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-0.5">
              <div className="w-full h-full bg-[#0a0a14] rounded-xl flex items-center justify-center">
                <Camera className="w-5 h-5 text-indigo-400" />
              </div>
            </div>
            <div>
              <h1 className="font-bold text-white whitespace-nowrap">EH Foto</h1>
              <p className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">Management</p>
            </div>
          </div>
          
          {/* Collapse Button (Desktop) */}
          {!isMobile && (
            <button 
              onClick={toggleSidebar}
              className="p-2 rounded-lg hover:bg-indigo-500/10 text-gray-400 hover:text-indigo-400 transition-colors"
            >
              {isSidebarOpen ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
            </button>
          )}

          {/* Close Button (Mobile) */}
          {isMobile && (
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="p-2 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Small Icon Logo for Collapsed Sidebar */}
        {!isSidebarOpen && !isMobile && (
          <div className="py-6 flex justify-center border-b border-[#2a2a4a]">
            <Camera className="w-6 h-6 text-indigo-400" />
          </div>
        )}

        <nav className="flex-1 py-4 overflow-y-auto px-3 space-y-1 no-scrollbar">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              title={!isSidebarOpen ? item.name : ''}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative ${
                location.pathname === item.path 
                ? 'bg-indigo-500/20 text-indigo-400 border-l-4 border-indigo-500' 
                : 'text-gray-400 hover:bg-indigo-500/10 hover:text-indigo-400'
              } ${!isSidebarOpen && !isMobile ? 'justify-center px-0' : ''}`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <span className={`font-medium whitespace-nowrap transition-opacity duration-200 ${!isSidebarOpen && !isMobile ? 'opacity-0 w-0 absolute' : 'opacity-100'}`}>
                {item.name}
              </span>
            </Link>
          ))}
        </nav>

        <div className={`p-4 border-t border-[#2a2a4a] ${!isSidebarOpen && !isMobile ? 'flex flex-col items-center px-2' : ''}`}>
          <button 
            onClick={onLogout}
            title={!isSidebarOpen ? 'Log Keluar' : ''}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-400/10 transition-all font-medium ${!isSidebarOpen && !isMobile ? 'justify-center px-0' : ''}`}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            <span className={`${!isSidebarOpen && !isMobile ? 'hidden' : 'block'} whitespace-nowrap`}>Log Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Top Header for Mobile & Collapsed State */}
        <header className="h-16 border-b border-[#2a2a4a] bg-[#0f0f1a] flex items-center px-4 justify-between lg:hidden">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2">
             <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 p-0.5">
                <div className="w-full h-full bg-[#0a0a14] rounded-lg flex items-center justify-center">
                  <Camera className="w-4 h-4 text-indigo-400" />
                </div>
              </div>
              <span className="font-bold text-white text-sm">EH Foto</span>
          </div>
          <div className="w-10"></div> {/* Spacer for alignment */}
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto bg-[#0a0a14]">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
