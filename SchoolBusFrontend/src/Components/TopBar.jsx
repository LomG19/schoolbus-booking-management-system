import React from 'react';
import { Menu, X, Search, Bell } from 'lucide-react';

// Change 1: Added 'setSearchTerm' to props
const Topbar = ({ sidebarOpen, setSidebarOpen, setSearchTerm }) => {
    const username = localStorage.getItem("username") || "User";

    return (
        <nav className="fixed top-0 left-0 right-0 h-16 bg-white/40 backdrop-blur-xl border-b border-white/50 z-50 px-4 shadow-sm">
            <div className="h-full flex items-center justify-between max-w-7xl mx-auto">
                {/* Left: Logo & Toggle */}
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="p-2 rounded-lg hover:bg-white/50 text-gray-600 transition-colors"
                    >
                        {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                    <h1 className="text-xl font-bold bg-gradient-to-r from-violet-600 to-orange-400 bg-clip-text text-transparent">
                        School Bus Portal 🚌
                    </h1>
                </div>

                {/* Right: Search & Profile */}
                <div className="flex items-center gap-4">
                    <div className="hidden md:flex relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input 
                            type="text" 
                            placeholder="Search..." 
                            className="pl-10 pr-4 py-2 rounded-full bg-white/50 border border-white/60 focus:outline-none focus:ring-2 focus:ring-violet-400 w-64 text-sm"
                            // Change 2: Connected the input to the Layout state
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-violet-500 to-orange-400 flex items-center justify-center text-white font-bold shadow-lg">
                        {username.charAt(0).toUpperCase()}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Topbar;