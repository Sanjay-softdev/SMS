import React, { useState, useEffect } from 'react';
import { Search, Filter, Plus, MoreVertical, Edit2, Trash2, Eye } from 'lucide-react';
import { motion } from 'framer-motion';

const Students = () => {
  const [students, setStudents] = useState([
    { id: 1, name: 'Sanjay Kumar', reg: '22BCA101', batch: '2022-2025', year: '2nd', status: 'Active' },
    { id: 2, name: 'Ananya S', reg: '22BCA105', batch: '2022-2025', year: '2nd', status: 'Active' },
    { id: 3, name: 'Vikram Singh', reg: '21BCA042', batch: '2021-2024', year: '3rd', status: 'Active' },
  ]);

  return (
    <div className="space-y-6 animate-fade-in">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">BCA Students</h2>
          <p className="text-gray-400 mt-1">Manage and track student profiles and records.</p>
        </div>
        <button className="bg-primary hover:bg-primary-dark text-black font-bold px-6 py-3 rounded-xl flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)]">
          <Plus className="w-5 h-5" />
          Enroll New Student
        </button>
      </header>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search by name, register number..." 
            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-primary/50 transition-all"
          />
        </div>
        <button className="flex items-center gap-2 bg-white/5 border border-white/10 px-6 py-3 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-all">
          <Filter className="w-5 h-5" />
          Filter
        </button>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden border border-white/10">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-white/5 text-gray-400 text-sm uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-semibold">Student</th>
                <th className="px-6 py-4 font-semibold">Register No</th>
                <th className="px-6 py-4 font-semibold">Batch</th>
                <th className="px-6 py-4 font-semibold">Year</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {students.map((student) => (
                <motion.tr 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  key={student.id} 
                  className="hover:bg-white/5 transition-colors group"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                        {student.name.charAt(0)}
                      </div>
                      <span className="font-medium text-white">{student.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-300 font-mono">{student.reg}</td>
                  <td className="px-6 py-4 text-gray-300">{student.batch}</td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-bold border border-blue-500/20">
                      {student.year} Year
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_#10b981]" />
                      <span className="text-sm text-gray-300">{student.status}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 text-gray-400 hover:text-primary transition-all"><Eye className="w-5 h-5" /></button>
                      <button className="p-2 text-gray-400 hover:text-blue-400 transition-all"><Edit2 className="w-5 h-5" /></button>
                      <button className="p-2 text-gray-400 hover:text-red-400 transition-all"><Trash2 className="w-5 h-5" /></button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 bg-white/5 text-center text-sm text-gray-500 border-t border-white/5">
          Showing {students.length} students
        </div>
      </div>
    </div>
  );
};

export default Students;
