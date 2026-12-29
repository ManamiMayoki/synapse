import React, { useState, useMemo } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLabData } from '../../context/LabDataContext';
import {
  LayoutDashboard,
  Box,
  Package,
  Wrench,
  Users,
  LogOut,
  Search,
  Bell,
  Menu,
  X,
  Leaf,
} from 'lucide-react';

export default function AppLayout({ children, fullBleed = false }) {
  const { user, role, logout } = useAuth();
  const { tickets, workstations, inventory, rooms, setActiveRoomId } = useLabData();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const openTickets = useMemo(
    () => (tickets || []).filter((t) => t.status !== 'resolved'),
    [tickets]
  );

  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return [];

    const results = [];
    (rooms || []).forEach((r) => {
      if (
        r.roomCode?.toLowerCase().includes(q) ||
        r.name?.toLowerCase().includes(q)
      ) {
        results.push({
          type: 'Lab',
          title: `${r.roomCode} — ${r.shortName || r.name}`,
          subtitle: r.floor,
          action: () => {
            setActiveRoomId(r.roomId || r.id);
            navigate('/lab3d');
          },
        });
      }
    });

    (workstations || [])
      .filter((w) => w.pcId?.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((w) => {
        results.push({
          type: 'Workstation',
          title: w.pcId,
          subtitle: `${w.roomName || w.roomId} • ${w.status}`,
          action: () => {
            setActiveRoomId(w.roomId);
            navigate('/lab3d');
          },
        });
      });

    (inventory || [])
      .filter(
        (i) =>
          i.name?.toLowerCase().includes(q) ||
          i.sku?.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .forEach((i) => {
        results.push({
          type: 'Asset',
          title: i.name,
          subtitle: `${i.sku} • ${i.availableQty}/${i.totalQty} available`,
          action: () => navigate('/inventory'),
        });
      });

    (tickets || [])
      .filter(
        (t) =>
          t.id?.toLowerCase().includes(q) ||
          t.title?.toLowerCase().includes(q) ||
          t.workstationId?.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .forEach((t) => {
        results.push({
          type: 'Ticket',
          title: `${t.id} — ${t.title}`,
          subtitle: `${t.workstationId} • ${t.status}`,
          action: () => navigate('/tickets'),
        });
      });

    return results.slice(0, 6);
  }, [globalSearch, rooms, workstations, inventory, tickets, navigate, setActiveRoomId]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/lab3d', label: 'Labs', icon: Box },
    { to: '/inventory', label: 'Assets', icon: Package },
    {
      to: '/tickets',
      label: 'Tickets',
      icon: Wrench,
      badge: openTickets.length > 0 ? openTickets.length : null,
    },
    { to: '/users', label: 'Users', icon: Users },
  ];

  const userInitials = (user?.name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between py-6">
      <div className="space-y-8">
        {/* Brand */}
        <div className="px-6 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="flex items-center space-x-2.5 text-left group"
          >
            <span className="w-8 h-8 rounded-xl bg-[#1B4332] text-white flex items-center justify-center shadow-xs">
              <Leaf className="w-4 h-4" />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-[#111827]">
              SYNAPSE
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F6F8F7]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="space-y-2">
          <p className="px-6 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
            Menu
          </p>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname.startsWith(item.to);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`relative flex items-center justify-between px-6 py-2.5 text-sm transition-colors ${
                    isActive
                      ? 'font-semibold text-[#111827]'
                      : 'font-medium text-[#6B7280] hover:text-[#111827] hover:bg-[#F6F8F7]'
                  }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1.5 bottom-1.5 w-1.5 rounded-r-full bg-[#1B4332]" />
                  )}
                  <span className="flex items-center space-x-3">
                    <Icon
                      className={`w-[18px] h-[18px] ${
                        isActive ? 'text-[#1B4332]' : 'text-[#6B7280]'
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#1B4332] text-white">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom General Section */}
      <div className="space-y-2 pt-6 border-t border-[#E2E8E5]">
        <p className="px-6 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
          General
        </p>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-6 py-2.5 text-sm font-medium text-[#6B7280] hover:text-[#111827] hover:bg-[#F6F8F7] transition-colors"
        >
          <LogOut className="w-[18px] h-[18px]" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-screen w-screen bg-[#F6F8F7] text-[#111827] flex overflow-hidden font-sans">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-60 shrink-0 bg-white border-r border-[#E2E8E5]">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-[#111827]/30 backdrop-blur-xs"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] bg-white h-full border-r border-[#E2E8E5] shadow-xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Header Bar */}
        <header className="h-16 shrink-0 bg-white border-b border-[#E2E8E5] px-4 sm:px-6 flex items-center justify-between gap-4 z-30">
          {/* Left: Mobile Menu + Global Pill Search Bar */}
          <div className="flex items-center gap-3 flex-1 max-w-md relative">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-full bg-[#F6F8F7] border border-[#E2E8E5] text-[#111827]"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#6B7280] absolute left-4 top-2.5" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search..."
                className="w-full pl-10 pr-4 py-2 rounded-full bg-[#F6F8F7] border border-[#E2E8E5] text-sm text-[#111827] placeholder:text-[#6B7280] focus:outline-none focus:bg-white focus:border-[#1B4332] transition-colors"
              />

              {searchResults.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-2 rounded-2xl bg-white border border-[#E2E8E5] shadow-lg py-2 z-50">
                  {searchResults.map((res, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        res.action();
                        setGlobalSearch('');
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-[#F6F8F7] flex items-center justify-between gap-2 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#111827] truncate">
                          {res.title}
                        </p>
                        <p className="text-[11px] text-[#6B7280] truncate">
                          {res.subtitle}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#eef5f0] text-[#1B4332] shrink-0">
                        {res.type}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Notification Icon & User Profile Summary */}
          <div className="flex items-center space-x-3">
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen((prev) => !prev)}
                aria-label="Notifications"
                className="w-10 h-10 rounded-full bg-[#F6F8F7] border border-[#E2E8E5] hover:border-forest-300 flex items-center justify-center text-[#111827] transition-colors relative"
              >
                <Bell className="w-4 h-4" />
                {openTickets.length > 0 && (
                  <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-[#40916C]" />
                )}
              </button>

              {notificationsOpen && (
                <div
                  onMouseLeave={() => setNotificationsOpen(false)}
                  className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-[#E2E8E5] shadow-xl py-2 z-50"
                >
                  <div className="px-4 py-2 border-b border-[#E2E8E5] flex items-center justify-between">
                    <span className="text-xs font-bold text-[#111827]">
                      Open Tickets
                    </span>
                    <span className="text-[11px] font-semibold text-[#1B4332]">
                      {openTickets.length} active
                    </span>
                  </div>
                  {openTickets.length === 0 ? (
                    <p className="px-4 py-4 text-xs text-[#6B7280] text-center">
                      All incidents resolved.
                    </p>
                  ) : (
                    <div className="max-h-60 overflow-y-auto divide-y divide-[#E2E8E5]">
                      {openTickets.slice(0, 4).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setNotificationsOpen(false);
                            navigate('/tickets');
                          }}
                          className="w-full text-left px-4 py-2.5 hover:bg-[#F6F8F7] transition-colors"
                        >
                          <p className="text-xs font-semibold text-[#111827] truncate">
                            {t.title}
                          </p>
                          <p className="text-[11px] text-[#6B7280] font-mono">
                            {t.workstationId}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Logout"
              title="Logout"
              className="w-10 h-10 rounded-full bg-[#F6F8F7] border border-[#E2E8E5] hover:border-forest-300 flex items-center justify-center text-[#111827] transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>

            <div className="flex items-center space-x-2.5 pl-2">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-9 h-9 rounded-full object-cover border border-[#E2E8E5]"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-[#1B4332] text-white flex items-center justify-center text-xs font-bold">
                  {userInitials}
                </div>
              )}

              <div className="hidden sm:block text-left leading-tight">
                <p className="text-sm font-semibold text-[#111827]">
                  {user?.name || 'User'}
                </p>
                <p className="text-xs text-[#6B7280]">
                  {user?.email || role}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable or Full-Bleed Main Workspace */}
        <main className="flex-1 min-h-0 relative overflow-hidden">
          {fullBleed ? (
            children
          ) : (
            <div className="w-full h-full overflow-y-auto">
              <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                {children}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
