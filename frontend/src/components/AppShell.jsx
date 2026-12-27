import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity, Bell, BriefcaseBusiness, CalendarDays, ChartNoAxesCombined, ChevronDown, CircleHelp,
  Command, CreditCard, LayoutDashboard, LogOut, Menu, Moon, Search, Settings, Sun, Users, X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { isSampleMode } from '../services/employeeService';

const primaryLinks = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/employees', label: 'Employees', icon: Users },
  { to: '/departments', label: 'Departments', icon: BriefcaseBusiness },
  { to: '/attendance', label: 'Attendance', icon: CalendarDays },
];

const peopleLinks = [
  { to: '/leave', label: 'Leave management', icon: CalendarDays },
  { to: '/payroll', label: 'Payroll', icon: CreditCard },
  { to: '/performance', label: 'Performance', icon: Activity },
  { to: '/reports', label: 'Reports & analytics', icon: ChartNoAxesCombined },
];

function getUserName(user) {
  return user?.employeeName || user?.email?.split('@')[0] || 'User';
}

function getUserRole(user) {
  const roles = { ADMIN: 'Administrator', MANAGER: 'Manager', EMPLOYEE: 'Employee' };
  return roles[user?.role] || 'User';
}

function getInitials(name) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase();
}

function Sidebar({ close }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const userName = getUserName(user);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <aside className="sidebar">
      <NavLink to="/" className="brand" onClick={close}>
        <span className="brand-mark"><span /></span>
        <span className="brand-name">orbit<span>people</span></span>
      </NavLink>
      <button className="workspace-switcher">
        <span className="workspace-avatar">N</span>
        <span className="workspace-copy"><strong>Northstar Studio</strong><small>Workspace</small></span>
        <ChevronDown size={16} />
      </button>
      <div className="nav-scroll">
        <div className="nav-label">WORKSPACE</div>
        <nav className="side-nav">
          {primaryLinks.map((item) => <NavItem key={item.to} item={item} close={close} />)}
        </nav>
        <div className="nav-label nav-label-spaced">PEOPLE & OPERATIONS</div>
        <nav className="side-nav">
          {peopleLinks.map((item) => <NavItem key={item.to} item={item} close={close} />)}
        </nav>
        <div className="sidebar-promo">
          <div className="promo-orbit"><span /><i /></div>
          <strong>People first,<br />always.</strong>
          <p>Make work a little more human.</p>
          <Link to="/reports" onClick={close}>Explore insights <span>↗</span></Link>
        </div>
      </div>
      <div className="sidebar-bottom">
        <NavLink to="/settings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={close}><Settings size={17} />Settings</NavLink>
        <NavLink to="/settings#notifications" className="nav-link" onClick={close}><CircleHelp size={17} />Help & support</NavLink>
        <div className="sidebar-user">
          <span className="user-photo">{getInitials(userName)}</span>
          <span className="user-copy">
            <strong>{userName}</strong>
            <small>{getUserRole(user)}</small>
          </span>
          <button
            type="button"
            className="icon-button user-menu"
            onClick={handleLogout}
            aria-label="Log out"
            title="Log out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}

function NavItem({ item, close }) {
  const Icon = item.icon;
  return <NavLink to={item.to} end={item.end} onClick={close} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={17} strokeWidth={1.8} /><span>{item.label}</span></NavLink>;
}

function Topbar({ onMenu }) {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const userName = getUserName(user);
  const location = useLocation();
  const label = location.pathname === '/' ? 'Overview' : location.pathname.split('/')[1].replace(/-/g, ' ');
  return (
    <header className="topbar">
      <button className="mobile-menu icon-button" onClick={onMenu} aria-label="Open navigation"><Menu size={21} /></button>
      <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>{label.charAt(0).toUpperCase() + label.slice(1)}</strong></div>
      <div className="topbar-actions">
        {isSampleMode && <span className="preview-pill"><span />Preview mode</span>}
        <Link className="top-search" to="/employees" aria-label="Search employees"><Search size={16} /><span>Search employees</span><kbd><Command size={11} /> K</kbd></Link>
        <button className="icon-button theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>{theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}</button>
        <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><i /></button>
        <span className="user-photo top-user" title={userName}>{getInitials(userName)}</span>
      </div>
    </header>
  );
}

export default function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="app-shell">
      <Sidebar close={() => setMenuOpen(false)} />
      {menuOpen && <button className="mobile-scrim" onClick={() => setMenuOpen(false)} aria-label="Close navigation"><X size={20} /></button>}
      <div className={`sidebar-mobile ${menuOpen ? 'open' : ''}`}><Sidebar close={() => setMenuOpen(false)} /></div>
      <div className="main-column">
        <Topbar onMenu={() => setMenuOpen(true)} />
        <main className="page-content"><Outlet /></main>
        <footer className="app-footer"><span>© {new Date().getFullYear()} Orbit People</span><span>Made for people, with care <span className="footer-heart">♥</span></span></footer>
      </div>
    </div>
  );
}
