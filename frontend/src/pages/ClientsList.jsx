import React, { useState, useEffect } from 'react';
import { Search, Plus, Filter, MoreVertical } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  show: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 100 } }
};

const ClientsList = () => {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', type: 'Buyer', address: ''
  });

  const fetchClients = async () => {
    try {
      const res = await api.get('/clients');
      setClients(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const handleAddClient = async (e) => {
    e.preventDefault();
    try {
      await api.post('/clients', formData);
      setShowAddModal(false);
      setFormData({ name: '', email: '', phone: '', type: 'Buyer', address: '' });
      fetchClients();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8"
      >
        <div>
          <h1 className="text-4xl font-bold text-white tracking-tight">Client Directory</h1>
          <p className="text-primary-400 mt-1 drop-shadow-[0_0_8px_rgba(14,165,233,0.5)] font-bold">{clients.length} Total Monitored</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search data banks..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2 bg-dark-900/50 border border-white/10 rounded-xl focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-white w-64 shadow-[inset_0_0_10px_rgba(0,0,0,0.5)] transition-all placeholder-gray-600"
            />
          </div>
          <button className="p-2 border border-white/10 rounded-xl bg-dark-800 text-gray-400 hover:text-white hover:bg-dark-700 hover:border-primary-500/50 transition-all">
            <Filter size={20} />
          </button>
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl hover:from-primary-500 hover:to-primary-400 transition-all shadow-[0_0_20px_rgba(14,165,233,0.4)] font-bold border border-primary-400/30"
          >
            <Plus size={18} />
            New Client
          </motion.button>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel overflow-hidden"
      >
        <table className="w-full text-left">
          <thead className="bg-dark-800/80">
            <tr className="text-gray-400 text-xs uppercase tracking-wider border-b border-white/5">
              <th className="px-6 py-4 font-medium">Identity / Address</th>
              <th className="px-6 py-4 font-medium">Contact Module</th>
              <th className="px-6 py-4 font-medium">Class</th>
              <th className="px-6 py-4 font-medium">Status Signal</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <motion.tbody 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="divide-y divide-white/5"
          >
            {filteredClients.map((client) => (
              <motion.tr variants={itemVariants} key={client._id} className="hover:bg-primary-900/10 transition-colors group">
                <td className="px-6 py-4">
                  <Link to={`/clients/${client._id}`} className="font-bold text-gray-200 group-hover:text-primary-400 transition-colors block text-lg">
                    {client.name}
                  </Link>
                  <p className="text-xs text-gray-500 mt-1">{client.address || 'Location unknown'}</p>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-gray-300">{client.email}</div>
                  <div className="text-xs text-gray-500 mt-1">{client.phone}</div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded border text-xs font-bold uppercase tracking-wider ${client.type === 'Buyer' ? 'bg-blue-900/40 text-blue-400 border-blue-500/30 shadow-[0_0_10px_rgba(59,130,246,0.3)]' : 'bg-purple-900/40 text-purple-400 border-purple-500/30 shadow-[0_0_10px_rgba(168,85,247,0.3)]'}`}>
                    {client.type}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full shadow-[0_0_8px_currentColor] ${client.status === 'active' ? 'bg-green-500 text-green-500' : 'bg-gray-500 text-gray-500'}`}></div>
                    <span className="text-xs text-gray-400 uppercase tracking-wider">{client.status}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="text-gray-500 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
                    <MoreVertical size={18} />
                  </button>
                </td>
              </motion.tr>
            ))}
            {filteredClients.length === 0 && (
              <tr>
                <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                  Data empty. Initialize new client records above.
                </td>
              </tr>
            )}
          </motion.tbody>
        </table>
      </motion.div>

      {/* Add Client Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 20, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-dark-800 border border-white/10 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary-500 to-purple-500"></div>
              <div className="p-6 border-b border-white/5">
                <h2 className="text-xl font-bold text-white">Initialize Client Protocol</h2>
              </div>
              <form onSubmit={handleAddClient} className="p-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Full Name *</label>
                    <input required type="text" className="w-full bg-dark-900 border border-white/10 rounded-lg p-2.5 text-white focus:ring-1 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all placeholder-gray-600" placeholder="e.g. John Doe" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Email *</label>
                      <input required type="email" className="w-full bg-dark-900 border border-white/10 rounded-lg p-2.5 text-white focus:ring-1 focus:ring-primary-500 outline-none placeholder-gray-600" placeholder="data@stream.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Comms Link *</label>
                      <input required type="text" className="w-full bg-dark-900 border border-white/10 rounded-lg p-2.5 text-white focus:ring-1 focus:ring-primary-500 outline-none placeholder-gray-600" placeholder="+1..." value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Designation</label>
                    <select className="w-full bg-dark-900 border border-white/10 rounded-lg p-2.5 text-white focus:ring-1 focus:ring-primary-500 outline-none" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                      <option value="Buyer">Buyer</option>
                      <option value="Seller">Seller</option>
                    </select>
                  </div>
                </div>
                <div className="mt-8 flex gap-3 justify-end">
                  <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 text-gray-400 font-medium hover:bg-white/5 hover:text-white rounded-lg transition-colors">Abort</button>
                  <button type="submit" className="px-5 py-2 bg-primary-600 text-white font-bold rounded-lg hover:bg-primary-500 transition-colors shadow-[0_0_15px_rgba(14,165,233,0.3)]">Inject Data</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ClientsList;
