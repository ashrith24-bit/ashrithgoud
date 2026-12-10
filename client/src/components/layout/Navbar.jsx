import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Compass,
  FolderCheck,
  LogOut,
  PlusCircle,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNotifications } from '../../context/NotificationContext.jsx';
import { formatTimeAgo } from '../../utils/formatters.js';

export default function Navbar({ onOpenAuthModal }) {
  const { user, isFirebaseEnabled, demoUsers, serverStatus, switchDemoUser, signOut } =
    useAuth();
  const { notifications, unreadCount, markAsRead, markAllRead } = useNotifications();
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
      isActive
        ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
        : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
    }`;

  const handleNotifClick = async (notif) => {
    if (!notif.read) {
      await markAsRead(notif.id);
    }
    setNotifOpen(false);
    if (notif.type === 'claim_submitted') {
      navigate('/cases');
    } else if (notif.type === 'claim_approved') {
      navigate('/recovered');
    } else {
      navigate('/matches');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur border-b border-slate-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Search className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight">FindIt AI</span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-amber-300 border border-slate-700">
                  <Sparkles className="w-3 h-3" />
                  {serverStatus.geminiEnabled ? 'Gemini Live' : 'Detective Mode'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-none">
                The Lost &amp; Found Detective
              </p>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="flex items-center gap-1 overflow-x-auto">
            <NavLink to="/" end className={navLinkClass}>
              <Compass className="w-4 h-4" />
              <span>Board</span>
            </NavLink>
            <NavLink to="/report" className={navLinkClass}>
              <PlusCircle className="w-4 h-4" />
              <span>Report</span>
            </NavLink>
            <NavLink to="/matches" className={navLinkClass}>
              <Sparkles className="w-4 h-4" />
              <span>Matches</span>
            </NavLink>
            <NavLink to="/cases" className={navLinkClass}>
              <ShieldCheck className="w-4 h-4" />
              <span>My Cases</span>
            </NavLink>
            <NavLink to="/recovered" className={navLinkClass}>
              <FolderCheck className="w-4 h-4" />
              <span>Recovered</span>
            </NavLink>
          </nav>

          {/* Right Controls: Notifications & User */}
          <div className="flex items-center gap-2.5">
            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Notifications"
                className="relative p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 transition"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-slate-950 text-[11px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-white text-slate-900 shadow-2xl border border-slate-200 overflow-hidden z-50">
                  <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200">
                    <span className="font-semibold text-sm">
                      Case Alerts ({unreadCount} unread)
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-900"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <p className="p-5 text-sm text-slate-500 text-center">
                        No alerts yet. We will notify you when AI spots a match or claim.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => handleNotifClick(n)}
                          className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition ${
                            !n.read ? 'bg-amber-50/70' : 'bg-white'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-xs text-slate-900">
                              {n.title}
                            </span>
                            <span className="text-[11px] text-slate-400 shrink-0">
                              {formatTimeAgo(n.createdAt)}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-1 line-clamp-2">{n.message}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Auth / Demo Persona Selector */}
            {!isFirebaseEnabled ? (
              <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5">
                <UserCheck className="w-4 h-4 text-amber-400 shrink-0" />
                <select
                  aria-label="Active Demo Persona"
                  value={user?.uid || ''}
                  onChange={(e) => switchDemoUser(e.target.value)}
                  className="bg-transparent text-xs font-medium text-slate-100 focus:outline-none cursor-pointer"
                >
                  {demoUsers.map((u) => (
                    <option key={u.uid} value={u.uid} className="bg-slate-900 text-white">
                      {u.displayName} ({u.roleLabel})
                    </option>
                  ))}
                </select>
              </div>
            ) : user ? (
              <div className="flex items-center gap-2">
                <span className="hidden md:inline text-xs text-slate-300 font-medium">
                  {user.displayName}
                </span>
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
