import React, { useEffect, useState } from 'react';
import { Users, TrendingUp, Pickaxe, Building2 } from 'lucide-react';
import api from '../utils/api';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis } from 'recharts';

const StatCard = ({ title, value, icon: Icon, colorClass, delay }) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ type: "spring", damping: 15, delay }}
    whileHover={{ y: -5, scale: 1.02 }}
    className="glass-panel p-6 overflow-hidden relative group"
  >
    <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-20 blur-2xl group-hover:opacity-40 transition-opacity duration-700`} style={{ backgroundColor: colorClass }}></div>
    <div className="flex items-center justify-between relative z-10">
      <div>
        <p className="text-sm font-medium text-gray-400 mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-white drop-shadow-md">{value}</h3>
      </div>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg border border-white/10`} style={{ backgroundColor: `${colorClass}20`, color: colorClass }}>
        <Icon size={24} style={{ filter: `drop-shadow(0 0 8px ${colorClass})` }} />
      </div>
    </div>
  </motion.div>
);

const COLORS = ['#0ea5e9', '#a855f7'];

const Dashboard = () => {
  const [data, setData] = useState({
    totals: { clients: 0, activeDeals: 0, closedDeals: 0, expectedRevenue: 0 },
    distribution: [],
    interactions: []
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/analytics');
        setData(res.data);
      } catch (error) {
        console.error("Error fetching analytics", error);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="p-8">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold text-white tracking-tight">System Analytics</h1>
        <p className="text-gray-400 mt-2 font-light">Real-time Top-Tier performance metrics.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <StatCard title="Total Network" value={data.totals.clients} icon={Users} colorClass="#0ea5e9" delay={0.1} />
        <StatCard title="Active Operations" value={data.totals.activeDeals} icon={TrendingUp} colorClass="#a855f7" delay={0.2} />
        <StatCard title="Secured Contracts" value={data.totals.closedDeals} icon={Building2} colorClass="#10b981" delay={0.3} />
        <StatCard title="Proj. Revenue" value={'$' + data.totals.expectedRevenue.toLocaleString()} icon={Pickaxe} colorClass="#f59e0b" delay={0.4} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="lg:col-span-2 glass-panel p-6 h-[400px]"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Interaction Density</h2>
          </div>
          <ResponsiveContainer width="100%" height="80%">
            <BarChart data={data.interactions}>
              <XAxis dataKey="_id" stroke="#71717a" />
              <YAxis stroke="#71717a" />
              <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a' }} />
              <Bar dataKey="count" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="glass-panel p-6 h-[400px]"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Market Distribution</h2>
          </div>
          <ResponsiveContainer width="100%" height="80%">
            <PieChart>
              <Pie
                data={data.distribution}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {data.distribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-6 mt-4 text-sm text-gray-400 font-bold uppercase">
            <span className="flex items-center gap-2"><div className="w-3 h-3 bg-[#0ea5e9] rounded-full"></div> Buyers</span>
            <span className="flex items-center gap-2"><div className="w-3 h-3 bg-[#a855f7] rounded-full"></div> Sellers</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
