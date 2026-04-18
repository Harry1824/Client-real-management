import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { User, Phone, Mail, MapPin, Calendar, Clock, ArrowLeft, Send } from 'lucide-react';
import api from '../utils/api';
import { motion } from 'framer-motion';

const ClientProfile = () => {
  const { id } = useParams();
  const [client, setClient] = useState(null);
  const [interactions, setInteractions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [interactForm, setInteractForm] = useState({ type: 'call', notes: '' });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const [clientRes, interactRes] = await Promise.all([
          api.get(`/clients/${id}`),
          api.get(`/interactions/client/${id}`)
        ]);
        setClient(clientRes.data);
        setInteractions(interactRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);

  const handleAddInteraction = async (e) => {
    e.preventDefault();
    if (!interactForm.notes) return;
    try {
      const res = await api.post('/interactions', { ...interactForm, clientId: id });
      setInteractions([res.data, ...interactions]);
      setInteractForm({ type: 'call', notes: '' });
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="p-8 text-center text-primary-500 animate-pulse">Accessing Data Bank...</div>;
  if (!client) return <div className="p-8 text-center text-red-500">Record Anomaly. Client missing.</div>;

  return (
    <div className="p-8 z-10 relative h-full">
      <Link to="/clients" className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-primary-400 hover:text-primary-300 mb-8 font-bold transition-colors">
        <ArrowLeft size={14} /> Return to Directory
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Profile Card */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: "spring", stiffness: 100 }}
          className="glass-panel p-8 lg:col-span-1 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
          
          <div className="flex flex-col items-center text-center relative z-10">
            <motion.div 
              whileHover={{ scale: 1.1, rotate: 5 }}
              className="w-28 h-28 rounded-full border border-white/20 bg-dark-800 text-primary-400 flex items-center justify-center text-4xl font-black mb-6 shadow-[0_0_30px_rgba(14,165,233,0.3)] relative"
            >
              <div className="absolute inset-0 rounded-full border border-primary-500/50 animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite]"></div>
              {client.name.charAt(0)}
            </motion.div>
            <h2 className="text-2xl font-bold text-white tracking-wide">{client.name}</h2>
            <span className={`mt-3 px-3 py-1 rounded border text-xs font-bold uppercase tracking-widest ${client.type === 'Buyer' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-purple-500/10 text-purple-400 border-purple-500/20'}`}>
              {client.type}
            </span>
            <div className="mt-4 flex flex-col items-center">
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Lead Score</span>
              <div className="bg-dark-800 border border-white/10 px-4 py-1.5 rounded-full shadow-inner flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${client.score > 50 ? 'bg-green-400' : 'bg-orange-400'}`}></span>
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${client.score > 50 ? 'bg-green-500' : 'bg-orange-500'}`}></span>
                </span>
                <span className={`font-black text-sm ${client.score > 50 ? 'text-green-400' : 'text-orange-400'}`}>{client.score || 0}</span>
              </div>
            </div>
          </div>

          <div className="mt-10 space-y-5 relative z-10">
            <div className="flex items-center gap-4 text-gray-300 border-b border-white/5 pb-4">
              <Phone size={18} className="text-primary-500" />
              <span className="text-sm font-medium tracking-wide">{client.phone}</span>
            </div>
            <div className="flex items-center gap-4 text-gray-300 border-b border-white/5 pb-4">
              <Mail size={18} className="text-primary-500" />
              <span className="text-sm font-medium tracking-wide">{client.email}</span>
            </div>
            <div className="flex items-center gap-4 text-gray-300 border-b border-white/5 pb-4">
              <MapPin size={18} className="text-primary-500" />
              <span className="text-sm font-medium tracking-wide">{client.address || 'Location Unknown'}</span>
            </div>
            <div className="flex items-center gap-4 text-gray-400">
              <Calendar size={18} className="text-gray-600" />
              <span className="text-xs uppercase tracking-wider">Logged: {new Date(client.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </motion.div>

        {/* Timeline & Interaction */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="lg:col-span-2 space-y-8"
        >
          {/* Quick Action Logging */}
          <div className="glass-panel p-6 border-l-4 border-l-primary-500">
            <h3 className="text-sm font-bold text-gray-300 uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-500 animate-pulse"></span> Log Event Stream
            </h3>
            <form onSubmit={handleAddInteraction} className="flex gap-4">
              <select 
                className="bg-dark-800 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-primary-500 transition-colors"
                value={interactForm.type}
                onChange={e => setInteractForm({...interactForm, type: e.target.value})}
              >
                <option value="call">Comms</option>
                <option value="email">Transmit</option>
                <option value="meeting">Rendezvous</option>
                <option value="site_visit">Recon</option>
              </select>
              <input 
                type="text" 
                placeholder="Enter event details..." 
                className="flex-1 bg-dark-800 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary-500 transition-colors placeholder-gray-600 shadow-inner"
                value={interactForm.notes}
                onChange={e => setInteractForm({...interactForm, notes: e.target.value})}
              />
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="submit" 
                className="bg-primary-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 font-bold hover:bg-primary-500 transition-colors shadow-[0_0_15px_rgba(14,165,233,0.3)] shadow-primary-500/20"
              >
                <Send size={16} /> Execute
              </motion.button>
            </form>
          </div>

          {/* Timeline Feed */}
          <div className="glass-panel p-8">
            <h3 className="text-sm font-bold text-gray-300 uppercase tracking-widest mb-8">Interaction Log</h3>
            <div className="relative pl-6 space-y-10 before:absolute before:inset-0 before:ml-[1.4rem] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-px before:bg-gradient-to-b before:from-primary-500 before:via-white/10 before:to-transparent">
              
              {interactions.length === 0 ? (
                <p className="text-gray-600 text-sm py-4">No events in database.</p>
              ) : (
                interactions.map((interaction, i) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={interaction._id} 
                    className="relative flex justify-between md:justify-normal md:odd:flex-row-reverse group"
                  >
                    
                    <div className="flex items-center justify-center w-8 h-8 rounded-full border-2 border-dark-900 bg-primary-900 text-primary-400 shadow-[0_0_10px_rgba(14,165,233,0.5)] md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 absolute left-[-8px] md:left-1/2">
                      <Clock size={12} />
                    </div>

                    <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2.5rem)] bg-dark-800 p-5 rounded-2xl ml-4 md:ml-0 shadow-lg border border-white/5 group-hover:border-primary-500/50 group-hover:shadow-[0_0_20px_rgba(14,165,233,0.1)] transition-all relative">
                      <div className="absolute top-5 md:group-even:-right-3 md:group-odd:-left-3 w-4 h-4 bg-dark-800 border-t border-r border-white/5 transform rotate-45 hidden md:block"></div>
                      
                      <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
                        <span className="font-bold text-primary-400 uppercase tracking-wider text-xs">{interaction.type}</span>
                        <time className="text-[10px] text-gray-500 font-mono tracking-widest">
                          {new Date(interaction.date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                        </time>
                      </div>
                      <p className="text-gray-300 text-sm leading-relaxed">{interaction.notes}</p>
                    </div>

                  </motion.div>
                ))
              )}
            </div>
            {/* Document Storage */}
            <div className="glass-panel p-6 border-l-4 border-l-purple-500 mt-8">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold text-gray-300 uppercase tracking-widest flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse"></span> Encrypted Files
                </h3>
                <label className="cursor-pointer bg-dark-800 border border-white/10 hover:bg-dark-700 hover:border-purple-500/50 text-xs px-3 py-1.5 rounded text-gray-300 font-bold transition-all">
                  Upload Document
                  <input 
                    type="file" 
                    className="hidden" 
                    onChange={async (e) => {
                      if (!e.target.files[0]) return;
                      const formData = new FormData();
                      formData.append('document', e.target.files[0]);
                      try {
                        const res = await api.post(`/upload/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' }});
                        setClient({ ...client, documents: [...(client.documents || []), res.data] });
                      } catch (err) { console.error(err); }
                    }} 
                  />
                </label>
              </div>
              <div className="space-y-2">
                {!client.documents || client.documents.length === 0 ? (
                  <p className="text-xs text-gray-600">No documents on file.</p>
                ) : (
                  client.documents.map((doc, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-dark-800 p-3 rounded-lg border border-white/5">
                      <span className="text-sm text-gray-300 font-medium truncate">{doc.fileName}</span>
                      <a href={`http://localhost:5000${doc.url}`} target="_blank" rel="noreferrer" className="text-xs text-purple-400 hover:text-purple-300 font-bold">VIEW</a>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ClientProfile;
