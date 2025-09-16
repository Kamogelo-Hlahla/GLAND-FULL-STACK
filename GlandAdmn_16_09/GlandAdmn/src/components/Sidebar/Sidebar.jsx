// components/Sidebar/Sidebar.js
import React from 'react';
import '../../../public/Styles/Sidebar.scss';

const Sidebar = ({ isActive, currentView, changeView, onLogout }) => {
  const menuItems = [
    { id: 'dashboard', icon: 'fas fa-home', label: 'Dashboard', category: 'Main' },
    { id: 'analytics', icon: 'fas fa-chart-line', label: 'Analytics', category: 'Main' },
    { id: 'orders', icon: 'fas fa-shopping-cart', label: 'Orders', category: 'Main' },
    { id: 'users', icon: 'fas fa-users', label: 'Users', category: 'Management' },
    { id: 'products', icon: 'fas fa-box', label: 'Products', category: 'Management' },
    { id: 'sales management', icon:"fas fa-layer-group", label: 'Sales Management', category: 'Management'}
  ];

  const categories = [...new Set(menuItems.map(item => item.category))];

  return (
    <div className={`sidebar ${isActive ? 'active' : ''}`}>
      <div className="sidebar-header">
        <div className="logo">
          <i className="fas fa-cube"></i>
          <span>Glanderous<span>OS</span></span>
        </div>
      </div>
      
      <div className="sidebar-menu">
        {categories.map(category => (
          <div key={category}>
            <div className="menu-category">{category}</div>
            {menuItems
              .filter(item => item.category === category)
              .map(item => (
                <div
                  key={item.id}
                  className={`menu-item ${currentView === item.id ? 'active' : ''}`}
                  onClick={() => changeView(item.id)}
                >
                  <i className={item.icon}></i>
                  <span>{item.label}</span>
                </div>
              ))
            }
          </div>
        ))}
      </div>
      
      <div className="sidebar-footer">
        <div className="menu-category">Account</div>
        <div className="menu-item logout-button" onClick={onLogout}>
          <i className="fas fa-sign-out-alt"></i>
          <span>Logout</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;