import React, { useState, createContext } from 'react';
import Sidebar from './SideBar';
import Topbar from './TopBar';
import Footer from './Footer';

// ✅ THIS IS THE MISSING LINE CAUSING YOUR ERROR
// It must be exactly here: Outside the component, and exported.
export const SearchContext = createContext();

const Layout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    return (
        <SearchContext.Provider value={{ searchTerm, setSearchTerm }}>
            <div className="min-h-screen bg-gray-50 flex flex-col">
                {/* Background Blobs */}
                <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
                    <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-orange-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>
                    <div className="absolute top-[20%] right-[-10%] w-[400px] h-[400px] bg-violet-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>
                </div>
        
                <Topbar 
                    sidebarOpen={sidebarOpen} 
                    setSidebarOpen={setSidebarOpen} 
                    setSearchTerm={setSearchTerm} 
                />
                
                <Sidebar isOpen={sidebarOpen} />
        
                <div className={`flex flex-col min-h-screen transition-all duration-300 relative z-10 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
                    <main className="flex-1 pt-24 px-8 pb-8">
                        {children}
                    </main>
                    <Footer />
                </div>
            </div>
        </SearchContext.Provider>
    );
};

export default Layout;