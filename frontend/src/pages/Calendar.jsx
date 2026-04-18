import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, MoveRight } from 'lucide-react';
import api from '../utils/api';
import { motion } from 'framer-motion';

const Calendar = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch specifically clients that have a nextFollowUp date set
    api.get('/clients').then(res => {
      const scheduled = res.data.filter(c => c.nextFollowUp);
      // Sort chronologically ascending
      scheduled.sort((a, b) => new Date(a.nextFollowUp) - new Date(b.nextFollowUp));
      setClients(scheduled);
      setLoading(false);
    }).catch(console.error);
  }, []);

  return (
    <div className="p-8 h-full flex flex-col relative z-10 w-full overflow-hidden">
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center gap-3">
          <CalendarIcon className="text-primary-500" size={32} /> Smart Scheduler
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">Manage follow-ups and agent meetings efficiently.</p>
      </div>

      <div className="glass-panel p-6 flex flex-col gap-4 flex-1 overflow-y-auto">
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200 border-b border-gray-200 dark:border-white/10 pb-4 mb-2">Upcoming Commitments</h2>
        
        {loading ? (
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-gray-200 dark:bg-white/5 rounded-xl w-full"></div>
            ))}
          </div>
        ) : clients.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-gray-600">
            <Clock size={48} className="mb-4 opacity-50" />
            <p className="uppercase tracking-widest text-sm font-bold">No Encounters Scheduled</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clients.map((client, idx) => {
              const dateObj = new Date(client.nextFollowUp);
              const isOverdue = dateObj < new Date();
              return (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  key={client._id}
                  className={`p-5 rounded-2xl border ${isOverdue ? 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20' : 'bg-gray-50 dark:bg-dark-800 border-gray-200 dark:border-white/10'} shadow-sm relative group`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <h3 className={`font-bold ${isOverdue ? 'text-red-700 dark:text-red-400' : 'text-gray-900 dark:text-gray-100'}`}>
                      {client.name}
                    </h3>
                    <span className={`text-xs font-bold px-2 py-1 rounded ${isOverdue ? 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-300' : 'bg-primary-100 text-primary-700 dark:bg-primary-500/20 dark:text-primary-300'}`}>
                      {isOverdue ? 'OVERDUE' : 'UPCOMING'}
                    </span>
                  </div>
                  
                  <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <p className="flex items-center gap-2">
                      <Clock size={16} /> 
                      {dateObj.toLocaleDateString()} at {dateObj.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </p>
                    <p className="font-mono text-xs opacity-70">Role: {client.type}</p>
                  </div>
                  
                  <button className="mt-4 w-full flex items-center justify-center gap-2 py-2 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 transition-colors text-sm font-medium text-gray-700 dark:text-gray-300">
                    View Profile <MoveRight size={16} />
                  </button>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Calendar;
