
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { ProjectUpdates } from './components/ProjectUpdates';
import { Attendance } from './components/Attendance';
import { Issues } from './components/Issues';
import { Dossier } from './components/Dossier';
import { ContextChat } from './components/ContextChat';
import { Login } from './components/Login';
import { Inventory } from './components/Inventory';
import { TeamManagement } from './components/TeamManagement';
import { Projects } from './components/Projects';
import { GanttChart } from './components/GanttChart';
import { Profile } from './components/Profile';
import { SystemDatabase } from './components/SystemDatabase';
import { SplashScreen } from './components/SplashScreen';
import { User, Company } from './types';
import { db } from './services/db';

const App = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('projects');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [showSplash, setShowSplash] = useState(true);
  
  // Multi-Company State
  const [userCompanies, setUserCompanies] = useState<Company[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');

  useEffect(() => {
    db.init();
    // Default to dark mode
    document.documentElement.classList.add('dark');
    setIsDarkMode(true);
  }, []);

  useEffect(() => {
    if (currentUser) {
        if (currentUser.role === 'OWNER') {
            const ownedCompanies = db.getCompaniesByOwner(currentUser.id);
            setUserCompanies(ownedCompanies);
            
            // Auto-select first company or valid one
            if (ownedCompanies.length > 0 && !selectedCompanyId) {
                setSelectedCompanyId(ownedCompanies[0].id);
            }
        } else {
            // Non-owners are bound to one company
            if (currentUser.companyId) {
                setSelectedCompanyId(currentUser.companyId);
                const company = db.getCompanyById(currentUser.companyId);
                if (company) setUserCompanies([company]);
            }
        }
    }
  }, [currentUser, selectedCompanyId]);

  const toggleTheme = () => {
      const newMode = !isDarkMode;
      setIsDarkMode(newMode);
      if (newMode) {
          document.documentElement.classList.add('dark');
      } else {
          document.documentElement.classList.remove('dark');
      }
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    if (user.forceChangePassword) {
        setActiveTab('profile'); // Force profile page
    } else {
        setActiveTab('projects');
    }
  };

  const handleUserUpdate = (updatedUser: User) => {
      const wasLocked = currentUser?.forceChangePassword;
      setCurrentUser(updatedUser);
      // Auto-redirect if user just unlocked their account (changed forceChangePassword from true to false)
      if (wasLocked && !updatedUser.forceChangePassword) {
          setActiveTab('projects');
      }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('projects'); 
    setSelectedCompanyId('');
    setUserCompanies([]);
  };

  const handleCreateCompany = (name: string) => {
      if (!currentUser) return;
      const newCompany = db.registerCompany(name, currentUser.id);
      setUserCompanies([...userCompanies, newCompany]);
      setSelectedCompanyId(newCompany.id); // Auto switch to new company
  };

  const renderContent = () => {
    // SECURITY ENFORCEMENT
    if (currentUser?.forceChangePassword && activeTab !== 'profile') {
        // Guard clause: If attempting to access other tabs while locked, force Profile
        // Note: We use the Profile component return here to visually block access without triggering a render loop
        return <Profile currentUser={currentUser} onUpdate={handleUserUpdate} />;
    }

    switch (activeTab) {
      case 'projects':
        return <Projects currentUser={currentUser!} companyId={selectedCompanyId} />;
      case 'updates':
        return <ProjectUpdates companyId={selectedCompanyId} />;
      case 'gantt':
        return <GanttChart companyId={selectedCompanyId} />;
      case 'attendance':
        return <Attendance currentUser={currentUser!} />;
      case 'issues':
        return <Issues currentUser={currentUser!} />;
      case 'dossier':
        return <Dossier />;
      case 'tasks':
        return <ContextChat currentUser={currentUser!} />;
      case 'inventory':
        return <Inventory companyId={selectedCompanyId} />;
      case 'team':
        return <TeamManagement companyId={selectedCompanyId} />;
      case 'database':
        return <SystemDatabase currentUser={currentUser!} />;
      case 'profile':
        return <Profile currentUser={currentUser!} onUpdate={handleUserUpdate} />;
      default:
        return <Projects currentUser={currentUser!} companyId={selectedCompanyId} />;
    }
  };

  if (showSplash) {
      return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Layout 
      currentUser={currentUser} 
      activeTab={activeTab} 
      onTabChange={setActiveTab}
      onLogout={handleLogout}
      isDarkMode={isDarkMode}
      onToggleTheme={toggleTheme}
      companies={userCompanies}
      selectedCompanyId={selectedCompanyId}
      onSelectCompany={setSelectedCompanyId}
      onCreateCompany={handleCreateCompany}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;
