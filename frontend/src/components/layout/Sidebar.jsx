import React, { useContext, useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Kanban, Settings, Sun, Moon, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import { AuthContext } from '../../context/AuthContext';

const Sidebar = () => {
  const location = useLocation();
  const { logout, user } = useContext(AuthContext) || {};
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    if (isDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDark]);

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Clients', path: '/clients', icon: Users },
    { name: 'Pipeline', path: '/pipeline', icon: Kanban },
    { name: 'Calendar', path: '/calendar', icon: Calendar },
  ];

  return (
    <motion.aside 
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: 'spring', damping: 20, stiffness: 100 }}
      className="w-64 bg-white/60 dark:bg-dark-900/40 backdrop-blur-3xl border-r border-gray-200/50 dark:border-white/5 text-gray-800 dark:text-gray-300 min-h-screen p-5 flex flex-col pt-8 z-10"
    >
      <div className="flex items-center gap-3 px-3 mb-10">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-500 to-purple-600 flex items-center justify-center text-xl font-bold text-white shadow-[0_0_20px_rgba(14,165,233,0.5)] border border-white/20"
        >
          C
        </motion.div>
        <div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-500 dark:from-white dark:to-gray-400 drop-shadow-md">CRM Pro</h1>
          <p className="text-[10px] text-primary-500 dark:text-primary-400 uppercase tracking-widest font-bold">Role: {user?.role || 'Agent'}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-3">
        {navItems.map((item, idx) => {
          const isActive = location.pathname === item.path || 
                           (item.path !== '/' && location.pathname.startsWith(item.path));
          
          return (
            <Link
              key={item.name}
              to={item.path}
              className={clsx(
                "relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium group overflow-hidden",
                isActive 
                  ? "text-primary-700 dark:text-white" 
                  : "hover:text-primary-600 dark:hover:text-primary-400"
              )}
            >
              {isActive && (
                <motion.div 
                  layoutId="activeNavIndicator"
                  className="absolute inset-0 bg-gradient-to-r from-primary-100 to-transparent dark:from-primary-600/40 dark:to-transparent border-l-2 border-primary-500 dark:border-primary-400 rounded-xl"
                  initial={false}
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              
              <div className="relative z-10 flex items-center gap-3">
                <item.icon size={20} className={isActive ? "text-primary-600 dark:text-primary-400 drop-shadow-[0_0_8px_rgba(14,165,233,0.3)] dark:drop-shadow-[0_0_8px_rgba(14,165,233,0.8)]" : "text-gray-400 dark:text-gray-500 group-hover:text-primary-500 dark:group-hover:text-primary-400"} />
                {item.name}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-2">
        <button onClick={() => setIsDark(!isDark)} className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white w-full text-left font-medium">
          {isDark ? <Sun size={20} /> : <Moon size={20} />} {isDark ? 'Light Mode' : 'Dark Mode'}
        </button>
        <button className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white w-full text-left font-medium">
          <Settings size={20} /> Settings
        </button>
        <button onClick={logout} className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:bg-red-50 dark:hover:bg-red-500/20 text-red-500 hover:text-red-600 dark:hover:text-red-400 w-full text-left font-medium">
          Log Out Access
        </button>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
