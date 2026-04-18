import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { motion } from 'framer-motion';

const Layout = () => {
  return (
    <div className="flex min-h-screen text-gray-100 overflow-hidden font-sans relative">
      <Sidebar />
      <main className="flex-1 overflow-y-auto w-full relative h-screen flex flex-col bg-gray-50 dark:bg-transparent">
        <Topbar />
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 1.02, y: -10 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="flex-1 overflow-y-auto"
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
};

export default Layout;
