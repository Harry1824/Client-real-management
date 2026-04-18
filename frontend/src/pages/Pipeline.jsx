import React, { useState, useEffect } from 'react';
import { Plus, GripVertical, Fingerprint, X } from 'lucide-react';
import { DndContext, useDraggable, useDroppable, closestCorners } from '@dnd-kit/core';
import api from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import { io } from 'socket.io-client';

const STAGES = ['New', 'Contacted', 'Negotiation', 'Closed'];
const colorMap = { 'New': '#0ea5e9', 'Contacted': '#f59e0b', 'Negotiation': '#a855f7', 'Closed': '#10b981' };

const DraggableDeal = ({ deal, stageColor }) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: deal._id,
    data: { deal }
  });

  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`, zIndex: 50 } : undefined;

  return (
    <div 
      ref={setNodeRef} 
      {...listeners} 
      {...attributes}
      className="bg-dark-800 p-4 border border-white/5 rounded-xl cursor-grab active:cursor-grabbing hover:border-white/20 transition-colors shadow-md relative group mb-4"
      style={{ ...style, borderLeftColor: stageColor, borderLeftWidth: '4px' }}
    >
      <div className="flex justify-between items-start mb-3">
        <h4 className="font-bold text-sm text-gray-100">{deal.title}</h4>
        <GripVertical size={14} className="text-gray-500 opacity-50 group-hover:opacity-100" />
      </div>
      <div className="text-xs text-gray-400 font-medium mb-4">{deal.clientId?.name || 'Unknown Subject'}</div>
      <span className="bg-green-500/10 text-green-400 font-mono px-2 py-1 rounded border border-green-500/20 font-bold tracking-wider text-xs">
        ${deal.value?.toLocaleString() || '0'}
      </span>
    </div>
  );
};

const DroppableStage = ({ stage, deals, stageColor }) => {
  const { setNodeRef } = useDroppable({ id: stage });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-80 bg-dark-900/60 backdrop-blur-xl rounded-2xl p-4 border border-white/5 flex flex-col shrink-0 shadow-lg relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-1" style={{ backgroundColor: stageColor, boxShadow: `0 0 15px ${stageColor}` }}></div>
      <div className="flex items-center justify-between mb-6 px-2 mt-2">
        <h3 className="font-bold text-white uppercase tracking-wider flex items-center gap-2 text-sm">
          <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: stageColor, boxShadow: `0 0 8px ${stageColor}` }}></span>
          {stage}
        </h3>
        <span className="bg-white/10 text-white text-xs px-2.5 py-1 rounded font-bold">{deals.length}</span>
      </div>
      
      <div ref={setNodeRef} className="flex-1 overflow-y-auto px-1 custom-scrollbar min-h-[200px]">
        {deals.map(deal => <DraggableDeal key={deal._id} deal={deal} stageColor={stageColor} />)}
        {deals.length === 0 && (
          <div className="border border-dashed border-white/10 rounded-xl p-8 text-center text-gray-500 text-xs tracking-widest uppercase">
            Empty Sector
          </div>
        )}
      </div>
    </motion.div>
  );
};

const Pipeline = () => {
  const [deals, setDeals] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newDeal, setNewDeal] = useState({ title: '', clientId: '', value: 0 });

  useEffect(() => {
    Promise.all([
      api.get('/deals'),
      api.get('/clients')
    ]).then(([dealsRes, clientsRes]) => {
      setDeals(dealsRes.data);
      setClients(clientsRes.data);
      setLoading(false);
    }).catch(console.error);

    const socket = io('http://localhost:5000');
    socket.on('dealUpdated', (updatedDeal) => {
      setDeals(currentDeals => 
        currentDeals.map(d => d._id === updatedDeal._id ? updatedDeal : d)
      );
    });

    return () => socket.disconnect();
  }, []);

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (!over) return;
    
    const dealId = active.id;
    const newStatus = over.id;
    const deal = deals.find(d => d._id === dealId);

    if (deal.status !== newStatus) {
      // Optimistic Update
      setDeals(deals.map(d => d._id === dealId ? { ...d, status: newStatus } : d));
      try {
        await api.patch(`/deals/${dealId}/status`, { status: newStatus });
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleCreateDeal = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/deals', { ...newDeal, status: 'New' });
      // Event logic will populate this from dealUpdated via socket, but we can optimistically add it too
      // However the backend might not populate clientId right away or send 'dealAdded'.
      // For now, let's just close modal.
      setShowModal(false);
      setNewDeal({ title: '', clientId: '', value: 0 });
      // Manually fetch deals to get populated data
      const refetch = await api.get('/deals');
      setDeals(refetch.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-8 h-full flex flex-col relative z-10 w-full overflow-hidden">
      <div className="flex justify-between items-center mb-10 shrink-0">
        <div>
          <h1 className="text-4xl font-bold text-white tracking-tight flex items-center gap-3">
            <Fingerprint className="text-primary-500" size={32} /> Pipeline Nexus
          </h1>
          <p className="text-gray-400 mt-2">True Dnd-Kit Drag & Drop mechanics operational.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-dark-800 border border-white/10 text-white rounded-xl hover:bg-dark-700 transition-colors font-bold uppercase tracking-wider text-sm"
        >
          <Plus size={18} className="text-primary-400" /> Initialize
        </button>
      </div>

      <div className="flex-1 overflow-x-auto pb-4 pt-2 custom-scrollbar">
        <DndContext collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
          <div className="flex gap-6 min-w-max h-full">
            {STAGES.map((stage) => (
              <DroppableStage key={stage} stage={stage} deals={deals.filter(d => d.status === stage)} stageColor={colorMap[stage]} />
            ))}
          </div>
        </DndContext>
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="bg-white dark:bg-dark-900 border border-gray-200 dark:border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white">Initialize Deal</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-800 dark:hover:text-gray-200">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleCreateDeal} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Deal Title</label>
                  <input required value={newDeal.title} onChange={e => setNewDeal({...newDeal, title: e.target.value})} type="text" className="w-full bg-gray-50 dark:bg-dark-800 border border-gray-200 dark:border-white/10 rounded-xl p-3 text-sm focus:ring-1 focus:ring-primary-500 outline-none dark:text-white" placeholder="e.g. Downtown Penthouse" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Target Client</label>
                  <select required value={newDeal.clientId} onChange={e => setNewDeal({...newDeal, clientId: e.target.value})} className="w-full bg-gray-50 dark:bg-dark-800 border border-gray-200 dark:border-white/10 rounded-xl p-3 text-sm focus:ring-1 focus:ring-primary-500 outline-none dark:text-white">
                    <option value="">Select a Client...</option>
                    {clients.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Estimated Value ($)</label>
                  <input required value={newDeal.value} onChange={e => setNewDeal({...newDeal, value: Number(e.target.value)})} type="number" min="0" className="w-full bg-gray-50 dark:bg-dark-800 border border-gray-200 dark:border-white/10 rounded-xl p-3 text-sm focus:ring-1 focus:ring-primary-500 outline-none dark:text-white" />
                </div>

                <button type="submit" className="w-full py-3 bg-primary-600 hover:bg-primary-500 text-white font-bold rounded-xl transition-colors mt-6 uppercase tracking-wider text-sm">
                  Initialize
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Pipeline;
