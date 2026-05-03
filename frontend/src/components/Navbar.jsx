import React from 'react';
import { Bell, Search, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user } = useAuth();

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 glass-nav border-b border-white/10 flex items-center justify-between px-6 z-30">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center border border-primary/30">
          <span className="text-primary font-bold text-xl">B</span>
        </div>
        <h1 className="text-xl font-bold tracking-tight hidden md:block">
          Sri Balaji Arts & Science <span className="text-primary">BCA</span>
        </h1>
      </div>

      <div className="flex-1 max-w-xl px-12 hidden md:block">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
          <input 
            type="text" 
            placeholder="Search students, faculty, logs..." 
            className="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-primary/50 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="p-2 text-gray-400 hover:text-white relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full" />
        </button>
        
        <div className="h-8 w-[1px] bg-white/10 mx-2" />

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-white">{user?.email?.split('@')[0]}</p>
            <p className="text-[10px] text-primary uppercase tracking-widest font-bold">Administrator</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
            <User className="text-primary w-6 h-6" />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
