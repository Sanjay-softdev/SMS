import React from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  UserSquare2, 
  TrendingUp, 
  AlertCircle,
  ArrowUpRight,
  Plus
} from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, trend, color }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="glass-card p-6 rounded-2xl relative overflow-hidden"
  >
    <div className={`absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 rounded-full blur-[80px] opacity-20 ${color}`} />
    <div className="flex items-start justify-between">
      <div>
        <p className="text-gray-400 text-sm font-medium">{title}</p>
        <h3 className="text-3xl font-bold mt-2">{value}</h3>
        <div className="flex items-center mt-2 text-primary text-xs font-bold">
          <TrendingUp className="w-3 h-3 mr-1" />
          <span>+{trend}% since last month</span>
        </div>
      </div>
      <div className={`p-3 rounded-xl ${color.replace('bg-', 'bg-')}/20 border border-${color.replace('bg-', 'border-')}/30`}>
        <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} />
      </div>
    </div>
  </motion.div>
);

const Dashboard = () => {
  return (
    <div className="space-y-8 animate-fade-in">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Welcome back, Admin</h2>
          <p className="text-gray-400 mt-1">Here's what's happening in the BCA department today.</p>
        </div>
        <button className="bg-primary hover:bg-primary-dark text-black font-bold px-4 py-2 rounded-xl flex items-center gap-2 transition-all">
          <Plus className="w-5 h-5" />
          Add Student
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Students" value="482" icon={Users} trend="12" color="bg-emerald-500" />
        <StatCard title="Total Faculty" value="24" icon={UserSquare2} trend="2" color="bg-blue-500" />
        <StatCard title="Avg Attendance" value="88%" icon={TrendingUp} trend="5" color="bg-purple-500" />
        <StatCard title="Pending Actions" value="7" icon={AlertCircle} trend="0" color="bg-orange-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold">Recent Activities</h3>
            <button className="text-primary text-sm font-bold flex items-center gap-1">
              View All <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                    <Plus className="text-primary w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">New student registered: Sanjay Kumar</p>
                    <p className="text-xs text-gray-400">Added by Prof. Sharma • 2 hours ago</p>
                  </div>
                </div>
                <span className="text-[10px] uppercase font-bold text-gray-500 bg-white/5 px-2 py-1 rounded">Update</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl">
          <h3 className="text-xl font-bold mb-6">Department Status</h3>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">Semester 2 Marks Upload</span>
                <span className="text-white font-medium">85%</span>
              </div>
              <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-primary w-[85%] rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">Staff Documentation</span>
                <span className="text-white font-medium">40%</span>
              </div>
              <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 w-[40%] rounded-full" />
              </div>
            </div>
            <div className="pt-4 mt-4 border-t border-white/10 text-center">
              <p className="text-sm text-gray-400">System Uptime: <span className="text-primary">99.9%</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
