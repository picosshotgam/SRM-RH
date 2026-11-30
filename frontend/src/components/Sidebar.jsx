import React, { useState } from 'react';
import { LayoutDashboard, FileText, CalendarRange, UserPlus, LogOut, Sun, Moon, Briefcase } from 'lucide-react';
import ConfirmModal from './ConfirmModal';

export default function Sidebar({ activeTab, setActiveTab, user, onLogout, theme, toggleTheme }) {
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'mission', label: 'Mission', icon: FileText },
    { id: 'conge', label: 'Congé', icon: CalendarRange },
    { id: 'ajouter_emploi', label: 'Ajouter un employé', icon: UserPlus },
  ];

  const handleConfirmLogout = () => {
    setShowLogoutModal(false);
    onLogout();
  };

  return (
    <>
      <aside className="sidebar">

        <div>
          <div style={styles.brand}>
            <img src="/logo.jpg" alt="SRM Logo" style={styles.logo} />
          </div>

          <div style={styles.userProfile}>
            <div style={styles.avatar}>
              {user.user ? user.user.charAt(0) : 'R'}
            </div>
            <div style={styles.userInfo}>
              <span style={styles.userName}>{user.user || 'RH Agent'}</span>
              <span style={styles.userRole}>Ressources Humaines</span>
            </div>
          </div>

          <nav style={styles.nav}>
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`sidebar-tab-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  style={{
                    ...styles.navItem,
                    backgroundColor: isActive ? 'var(--primary)' : 'transparent',
                    color: isActive ? '#ffffff' : 'var(--text-secondary)',
                    fontWeight: isActive ? '700' : '500',
                  }}
                >
                  <Icon size={18} style={{ color: isActive ? '#ffffff' : 'var(--text-muted)' }} />
                  <span>{item.label}</span>
                  {isActive && <div style={styles.activeIndicator} />}
                </button>
              );
            })}
          </nav>
        </div>

        <div style={styles.footerControls}>

          <button
            id="theme-toggle-btn"
            onClick={toggleTheme}
            style={styles.controlButton}
            title={theme === 'dark' ? 'Passer au mode clair' : 'Passer au mode sombre'}
          >
            {theme === 'dark' ? (
              <>
                <Sun size={18} style={styles.controlIcon} />
                <span>Mode Clair</span>
              </>
            ) : (
              <>
                <Moon size={18} style={styles.controlIcon} />
                <span>Mode Sombre</span>
              </>
            )}
          </button>

          <button
            id="logout-btn"
            onClick={() => setShowLogoutModal(true)}
            style={{ ...styles.controlButton, ...styles.logoutButton }}
          >
            <LogOut size={18} style={styles.controlIcon} />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      <ConfirmModal
        isOpen={showLogoutModal}
        title="Confirmation de déconnexion"
        message="Êtes-vous sûr de vouloir vous déconnecter ?"
        confirmText="Se déconnecter"
        cancelText="Annuler"
        isDanger={true}
        onConfirm={handleConfirmLogout}
        onCancel={() => setShowLogoutModal(false)}
      />
    </>
  );
}

const styles = {
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
    paddingBottom: '0.85rem',
    borderBottom: '1px solid var(--border)',
    marginBottom: '0.85rem',
  },
  logo: {
    width: '100%',
    height: 'auto',
    maxHeight: '86px',
    objectFit: 'contain',
    padding: '0.1rem 0',
  },
  userProfile: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
    padding: '0.5rem 0.6rem',
    borderRadius: 'var(--radius-sm)',
    backgroundColor: 'var(--background)',
    border: '1px solid var(--border)',
    marginBottom: '0.9rem',
  },
  avatar: {
    width: '32px',
    height: '32px',
    borderRadius: '2px',
    backgroundColor: 'var(--primary)',
    color: '#ffffff',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontWeight: '700',
    fontSize: '0.9rem',
  },
  userInfo: {
    display: 'flex',
    flexDirection: 'column',
    textAlign: 'left',
  },
  userName: {
    fontSize: '0.8rem',
    fontWeight: '700',
    color: 'var(--text-primary)',
  },
  userRole: {
    fontSize: '0.7rem',
    color: 'var(--text-muted)',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.15rem',
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
    padding: '0.48rem 0.65rem',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid transparent',
    width: '100%',
    textAlign: 'left',
    cursor: 'pointer',
    position: 'relative',
    transition: 'background-color 0.1s ease-in-out',
  },
  activeIndicator: {
    display: 'none',
  },
  footerControls: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.2rem',
    borderTop: '1px solid var(--border)',
    paddingTop: '0.75rem',
  },
  controlButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.55rem',
    padding: '0.45rem 0.6rem',
    width: '100%',
    border: '1px solid transparent',
    backgroundColor: 'transparent',
    borderRadius: 'var(--radius-sm)',
    cursor: 'pointer',
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    transition: 'background-color 0.1s ease-in-out',
    textAlign: 'left',
  },
  controlIcon: {
    color: 'var(--text-muted)',
  },
  logoutButton: {
    color: 'var(--secondary)',
  },
};
export { styles };
