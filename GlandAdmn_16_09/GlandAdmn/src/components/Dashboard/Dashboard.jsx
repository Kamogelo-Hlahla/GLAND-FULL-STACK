

// components/Dashboard/Dashboard.js
import React from 'react';
import StatsGrid from '../StatsGrid/StatsGrid';
import JewelrySales from '../ChartsTables/JewelrySales';
import TransactionTable from '../TransactionTable/TransactionTable';
import Footer from '../Footer/Footer';


const Dashboard = () => {
  return (
    <>
      <StatsGrid />
      <JewelrySales />
      <TransactionTable />
      <Footer />
    </>
  );
};

export default Dashboard;