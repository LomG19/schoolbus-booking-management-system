import React from 'react';
import { Home, Users, Bus, MapPin, LogOut, ChevronRight, LayoutDashboard, Ticket, Calendar } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = ({ isOpen }) => {
    const location = useLocation();
    
    const rawRole = localStorage.getItem("role");
    const role = (rawRole === 'Admin' || rawRole === 'ROLE_Admin') ? 'Admin' : 'Student';

    const handleLogout = () => {
        if(window.confirm("Are you sure you want to log out?")) {
            localStorage.clear();
            window.location.href = '/'; 
        }
    };

    const studentMenu = [
        { icon: Home, label: 'Dashboard', path: '/Student_Dashboard' },
        { icon: Ticket, label: 'My Tickets', path: '/bookings' },
        { icon: MapPin, label: 'Book Ride', path: '/book' },
        { icon: Calendar, label: 'School Events', path: '/Student_Dashboard/events' }, 
    ];

    const adminMenu = [
        { icon: LayoutDashboard, label: 'Overview', path: '/Admin_Dashboard' },
        
        // ✅ ADDED THIS MISSING LINK
        { icon: Ticket, label: 'All Bookings', path: '/Admin_Dashboard/bookings' },
        
        { icon: Bus, label: 'Manage Buses', path: '/Admin_Dashboard/buses' },
        { icon: MapPin, label: 'Locations', path: '/Admin_Dashboard/locations' },
        { icon: Users, label: 'Users', path: '/Admin_Dashboard/users' },
        { icon: Calendar, label: 'Manage Events', path: '/Admin_Dashboard/events' }, 
    ];

    const menuItems = role === 'Admin' ? adminMenu : studentMenu;

    return (
        <aside 
            className={`
                fixed left-0 top-16 h-[calc(100vh-4rem)] 
                bg-white/40 backdrop-blur-xl border-r border-white/50 
                transition-all duration-300 z-40
                ${isOpen ? 'w-64' : 'w-20'}
            `}
        >
            <div className="flex flex-col h-full p-4 gap-2">
                
                {isOpen && (
                    <div className={`px-3 py-1 text-xs font-bold uppercase rounded-full mb-2 w-fit
                        ${role === 'Admin' ? 'bg-orange-100 text-orange-600' : 'bg-violet-100 text-violet-600'}`}>
                        {role} View
                    </div>
                )}

                {menuItems.map((item, idx) => (
                    <Link to={item.path} key={idx}>
                        <div
                            className={`
                                flex items-center gap-3 p-3 rounded-xl transition-all duration-300 cursor-pointer
                                ${location.pathname === item.path 
                                    ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-violet-200' 
                                    : 'text-gray-600 hover:bg-white/50'}
                            `}
                        >
                            <item.icon size={20} />
                            <span className={`font-medium ${!isOpen && 'hidden'}`}>{item.label}</span>
                            
                            {location.pathname === item.path && isOpen && (
                                <ChevronRight className="ml-auto" size={18} />
                            )}
                        </div>
                    </Link>
                ))}

                <button 
                    onClick={handleLogout} 
                    className="mt-auto flex items-center gap-3 p-3 rounded-xl text-red-500 hover:bg-red-50 transition-all"
                >
                    <LogOut size={20} />
                    <span className={`font-medium ${!isOpen && 'hidden'}`}>Log Out</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;