import React, { useState, useEffect } from 'react';
import { Search, Bell, X } from 'lucide-react';
import { io } from 'socket.io-client';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../utils/api';

const Topbar = () => {
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  useEffect(() => {
    const socket = io('http://localhost:5000');
    
    socket.on('clientAdded', (client) => {
      setNotifications(prev => [{ id: Date.now(), msg: `New Client Added: ${client.name}`, type: 'success' }, ...prev]);
    });

    socket.on('dealUpdated', (deal) => {
      setNotifications(prev => [{ id: Date.now(), msg: `Deal Update: Status changed to ${deal.status}`, type: 'info' }, ...prev]);
    });

    return () => socket.disconnect();
  }, []);

  const handleSearch = async (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (val.length > 2) {
      try {
        const res = await api.get('/clients');
        const filtered = res.data.filter(c => c.name.toLowerCase().includes(val.toLowerCase()) || (c.tags && c.tags.includes(val)));
        setSearchResults(filtered);
      } catch (err) {
        console.error(err);
      }
    } else {
      setSearchResults([]);
    }
  };

  return (
    <div className="h-16 border-b border-gray-200/50 dark:border-white/10 flex items-center justify-between px-8 bg-white/60 dark:bg-dark-900/60 backdrop-blur-md relative z-20">
      <div className="relative w-96 flex items-center">
        <Search className="absolute left-3 text-gray-400" size={18} />
        <input 
          type="text" 
          value={searchQuery}
          onChange={handleSearch}
          placeholder="Smart Search clients globally..." 
          className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-dark-800 border-none rounded-xl text-sm outline-none text-gray-800 dark:text-gray-100 focus:ring-1 focus:ring-primary-500 transition-all font-medium"
        />
        <AnimatePresence>
          {searchQuery.length > 2 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
              className="absolute top-12 left-0 w-full bg-white dark:bg-dark-800 border border-gray-200 dark:border-white/10 rounded-xl shadow-2xl p-2 max-h-64 overflow-y-auto"
            >
              <h4 className="text-[10px] text-gray-400 font-bold uppercase tracking-widest pl-2 mb-2 pt-1">Results</h4>
              {searchResults.length === 0 ? (
                <p className="text-gray-500 text-sm pl-2 pb-2">No intelligence matches found.</p>
              ) : (
                searchResults.map(res => (
                  <div key={res._id} className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg cursor-pointer transition-colors">
                    <p className="text-sm font-bold text-gray-800 dark:text-white">{res.name}</p>
                    <div className="flex gap-1 mt-1">
                      {res.tags?.map(t => <span key={t} className="text-[9px] bg-primary-100 text-primary-700 dark:bg-primary-500/20 dark:text-primary-300 px-1.5 py-0.5 rounded">{t}</span>)}
                    </div>
                  </div>
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="relative">
        <button 
          onClick={() => setShowNotifications(!showNotifications)}
          className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-dark-800 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:text-primary-500 transition-colors relative"
        >
          <Bell size={20} />
          {notifications.length > 0 && <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-ping"></span>}
          {notifications.length > 0 && <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></span>}
        </button>

        <AnimatePresence>
          {showNotifications && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute top-12 right-0 w-80 bg-white dark:bg-dark-800 border border-gray-200 dark:border-white/10 shadow-2xl rounded-2xl p-4 origin-top-right"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-800 dark:text-gray-200">System Alerts</h3>
                <button onClick={() => setNotifications([])} className="text-xs text-primary-500 hover:text-primary-400">Clear</button>
              </div>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-4">No active broadcasts.</p>
                ) : (
                  notifications.map(n => (
                    <div key={n.id} className="p-3 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/5 relative group">
                      <p className="text-xs text-gray-700 dark:text-gray-300 pr-4">{n.msg}</p>
                      <button onClick={() => setNotifications(prev => prev.filter(x => x.id !== n.id))} className="absolute top-3 right-2 text-gray-400 hover:text-gray-200 opacity-0 group-hover:opacity-100 transition-opacity">
                        <X size={14} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Topbar;
