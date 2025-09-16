// App.js (updated)
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar/Sidebar';
import Header from './components/Header/Header';
import Dashboard from './components/Dashboard/Dashboard';
import Products from './components/Products/Products';
import Login from './components/Log in/Login';
import MenuToggle from './components/MenuToggle/MenuToggle';
import Overlay from './components/Overlay/Overlay';
import '../public/Styles/App.scss';
import Orders from './components/Order/Order';
import Analytics from './components/Analytics/Analytics';
import SalesManagement from './components/SalesManagement/SalesManagement';

function App() {
  const [sidebarActive, setSidebarActive] = useState(false);
  const [currentView, setCurrentView] = useState('dashboard');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  // Check for existing login on app load
  useEffect(() => {
    const savedUser = localStorage.getItem('adminUser');
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
        setIsAuthenticated(true);
      } catch (error) {
        localStorage.removeItem('adminUser');
      }
    }
  }, []);

  const toggleSidebar = () => {
    setSidebarActive(!sidebarActive);
  };

  const closeSidebar = () => {
    setSidebarActive(false);
  };

  const changeView = (view) => {
    setCurrentView(view);
    closeSidebar();
  };

  // Handle login with user data
  const handleLogin = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
    // Store user data in localStorage for persistence
    localStorage.setItem('adminUser', JSON.stringify(userData));
  };

  // Handle logout
  const handleLogout = () => {
    setUser(null);
    setIsAuthenticated(false);
    // Remove user data from localStorage
    localStorage.removeItem('adminUser');
  };

  const renderContent = () => {
    switch(currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'products':
        return <Products />;
      case 'analytics':
        return <Analytics />;
      case 'orders':
        return <Orders />;
      case 'sales management':
        return <SalesManagement />;
      default:
        return <Dashboard />;
    }
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="App">
      <div className="dashboard-container">
        <Sidebar 
          isActive={sidebarActive} 
          currentView={currentView} 
          changeView={changeView} 
          onLogout={handleLogout} 
        />
        <div className="main-content">
          <Header currentView={currentView} user={user} onLogout={handleLogout} />
          {renderContent()}
        </div>
      </div>
      <MenuToggle toggleSidebar={toggleSidebar} />
      <Overlay isActive={sidebarActive} closeSidebar={closeSidebar} />
    </div>
  );
}

export default App;