import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLabData } from '../../context/LabDataContext';
import { 
  Box, 
  LayoutDashboard, 
  Cpu, 
  Wrench, 
  LogOut, 
  Shield,
  LogIn,
  UserPlus
} from 'lucide-react';

export default function Navbar() {
  const { user, role, isAuthenticated, logout } = useAuth();
  const { tickets } = useLabData();
  const navigate = useNavigate();
  const location = useLocation();

  const openTicketsCount = (tickets || []).filter((t) => t.status !== 'resolved').length;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { to: '/lab3d', label: '3D Lab Floor', icon: Box },
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/inventory', label: 'Hardware Checkout', icon: Cpu },
    { to: '/tickets', label: 'Tickets Queue', icon: Wrench, badge: openTicketsCount },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        
        {/* Brand Logo & Name */}
        <div 
          onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
          className="flex items-center cursor-pointer group"
        >
          <span className="font-extrabold text-xl tracking-tight text-slate-900 group-hover:text-forest-700 transition-colors">
            SYNAPSE
          </span>
        </div>

        {/* Central Navigation Pills (Only when authenticated) */}
        {isAuthenticated ? (
          <nav className="hidden md:flex items-center space-x-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname.startsWith(link.to);
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={`relative flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-white text-forest-800 shadow-xs border border-slate-200/80'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-forest-700' : 'text-slate-500'}`} />
                  <span>{link.label}</span>
                  {link.badge > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 rounded-full text-xs font-bold bg-rose-600 text-white">
                      {link.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        ) : null}

        {/* Right Section: Sign In / Register OR Role Switcher & Profile */}
        <div className="flex items-center space-x-3">
          {!isAuthenticated ? (
            <div className="flex items-center space-x-2">
              <NavLink
                to="/login"
                className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  location.pathname === '/login'
                    ? 'bg-slate-100 text-forest-800 font-bold border border-slate-300'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <LogIn className="w-4 h-4 text-forest-700" />
                <span>Sign In</span>
              </NavLink>
              <NavLink
                to="/register"
                className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-forest-700 hover:bg-forest-800 text-white shadow-sm transition-all"
              >
                <UserPlus className="w-4 h-4" />
                <span>Register</span>
              </NavLink>
            </div>
          ) : (
            <>
              {/* Role Badge */}
              <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-[#eef5f0] border border-[#d8e9de] text-xs text-[#1B4332]">
                <Shield className="w-3.5 h-3.5 text-[#1B4332]" />
                <span className="font-semibold capitalize">{role}</span>
              </div>

              {/* User Profile & Sign Out */}
              <div className="flex items-center space-x-2.5 pl-2 border-l border-slate-200">
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-slate-200"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-forest-100 border border-forest-200 flex items-center justify-center text-xs font-bold text-forest-800">
                    {user?.name?.charAt(0) || 'U'}
                  </div>
                )}

                <div className="hidden lg:block text-left">
                  <p className="text-sm font-bold text-slate-900 leading-tight">{user?.name || 'User'}</p>
                  <p className="text-xs text-slate-500 capitalize">{role}</p>
                </div>

                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </div>

      </div>

      {/* Mobile Nav strip (Only when authenticated) */}
      {isAuthenticated && (
        <div className="md:hidden flex items-center justify-around border-t border-slate-200 py-2 px-2 bg-white text-xs">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname.startsWith(link.to);
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={`flex flex-col items-center space-y-1 py-1 px-3 rounded-lg ${
                  isActive ? 'text-forest-800 font-bold bg-forest-50' : 'text-slate-600'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-xs">{link.label}</span>
              </NavLink>
            );
          })}
        </div>
      )}
    </header>
  );
}
