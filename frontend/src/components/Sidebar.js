import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { path:'/dashboard',        icon:'⊞', label:'Dashboard' },
  { path:'/routes',           icon:'↗', label:'Routes' },
  { path:'/route-map',        icon:'◎', label:'Route Map' },
  { path:'/schedules',        icon:'◷', label:'Schedules' },
  { path:'/drivers',          icon:'⊙', label:'Drivers' },
  { path:'/vehicles',         icon:'▣', label:'Vehicles' },
  { path:'/fuel-maintenance', icon:'⊛', label:'Fuel & Maintenance' },
  { path:'/reporting',        icon:'⊟', label:'Reporting' },
];

const avatarColors = ['blue','green','amber','purple','red','teal'];
function getInitials(name) { return name?name.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2):'U'; }
function getColor(name)    { return avatarColors[(name?.charCodeAt(0)||0)%avatarColors.length]; }

const roleBadgeStyle = {
  'Administrator':    { background:'rgba(240,180,41,0.2)', color:'#F0B429' },
  'Supervisor':       { background:'rgba(212,160,23,0.2)', color:'#FDE68A' },
  'Operational Staff':{ background:'rgba(255,255,255,0.1)', color:'rgba(255,255,255,0.6)' },
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const initials  = getInitials(user?.fullName||'');
  const avatarColor = getColor(user?.fullName||'');
  const badgeStyle = roleBadgeStyle[user?.role]||{ background:'rgba(255,255,255,0.1)', color:'#fff' };

  return (
    <div className="sidebar">
      <div className="sidebar-brand">
        <h1>SR<span>MSS</span></h1>
        <p>Depot Management</p>
      </div>
      <nav className="sidebar-nav">
        <div className="nav-section">Navigation</div>
        {navItems.map(item=>(
          <button key={item.path}
            className={`nav-item ${location.pathname===item.path?'active':''}`}
            onClick={()=>navigate(item.path)}>
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="user-avatar-wrap">
          <div className={`d-avatar ${avatarColor}`}>{initials}</div>
          <div className="user-info-text">
            <strong>{user?.fullName}</strong>
            <span style={{ display:'inline-block', marginTop:3, padding:'1px 8px', borderRadius:20, fontSize:'0.68rem', fontWeight:700, ...badgeStyle }}>{user?.role}</span>
          </div>
        </div>
        <button className="logout-btn" onClick={logout}>← Logout</button>
      </div>
    </div>
  );
}
