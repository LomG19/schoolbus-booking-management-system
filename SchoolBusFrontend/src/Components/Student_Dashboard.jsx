import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Layout from './Layout'; 
import { Bus, MapPin, Calendar, Clock, ArrowRight, History, Ticket, PlusCircle } from 'lucide-react';

const Student_Dashboard = () => {
    const navigate = useNavigate();
    
    // --- STATE ---
    const [nextTrip, setNextTrip] = useState(null);
    const [loading, setLoading] = useState(true);
    const [userName] = useState(localStorage.getItem("username") || "Student");

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const token = localStorage.getItem("token");
                const config = { headers: { Authorization: `Bearer ${token}` } };
                
                const res = await axios.get("http://localhost:8082/api/bookings", config);
                const bookings = res.data.content ? res.data.content : res.data;

                const now = new Date();
                const upcoming = bookings
                    .filter(b => new Date(b.bookingDateTime) > now) 
                    .sort((a, b) => new Date(a.bookingDateTime) - new Date(b.bookingDateTime));
                
                if (upcoming.length > 0) {
                    setNextTrip(upcoming[0]);
                }
            } catch (error) {
                console.error("Error loading dashboard:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const displayName = userName.charAt(0).toUpperCase() + userName.slice(1);

    return (
        <Layout>
            {/* HEADER */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Hello, {displayName}! 👋</h1>
                <p className="text-gray-500 mt-1">Ready for your journey?</p>
            </div>

            {/* 🚌 HERO CARD */}
            <div className="bg-gradient-to-r from-violet-600 to-indigo-600 rounded-3xl p-8 text-white shadow-xl mb-10 relative overflow-hidden transition-transform hover:scale-[1.01] duration-300">
                <div className="absolute right-[-20px] top-[-20px] bg-white/10 w-40 h-40 rounded-full blur-2xl"></div>

                <div className="relative z-10">
                    <div className="flex flex-col md:flex-row justify-between items-start mb-6 gap-4">
                        <div>
                            <p className="text-violet-200 font-bold uppercase tracking-wider text-xs mb-2">Next Scheduled Ride</p>
                            
                            {loading ? (
                                <h2 className="text-3xl font-bold animate-pulse">Loading schedule...</h2>
                            ) : nextTrip ? (
                                <>
                                    <h2 className="text-3xl md:text-4xl font-bold mb-3">
                                        {nextTrip.location?.name} 
                                        <span className="text-violet-300 mx-2">→</span> 
                                        {nextTrip.destination ? nextTrip.destination.replace('_', ' ') : 'Campus'}
                                    </h2>
                                    
                                    <div className="flex flex-wrap gap-3 text-violet-100 mt-4">
                                        <span className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-xl text-sm font-medium backdrop-blur-sm">
                                            <Calendar size={18} /> 
                                            {new Date(nextTrip.bookingDateTime).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                                        </span>
                                        <span className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-xl text-sm font-medium backdrop-blur-sm">
                                            <Clock size={18} /> 
                                            {new Date(nextTrip.bookingDateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                        </span>
                                        <span className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-xl text-sm font-medium backdrop-blur-sm">
                                            <Bus size={18} /> 
                                            {nextTrip.bus?.plateNumber || "Pending"}
                                        </span>
                                    </div>
                                </>
                            ) : (
                                <div>
                                    <h2 className="text-3xl font-bold">No upcoming trips</h2>
                                    <p className="text-violet-200 mt-2">You are all caught up! Plan your next trip below.</p>
                                </div>
                            )}
                        </div>
                        
                        <div className="hidden md:block bg-white/20 p-4 rounded-2xl backdrop-blur-sm shadow-inner">
                            <Bus size={40} className="text-white" />
                        </div>
                    </div>

                    <button 
                        onClick={() => navigate('/book')}
                        className="bg-white text-violet-600 px-6 py-3 rounded-xl font-bold hover:bg-violet-50 transition-colors flex items-center gap-2 shadow-lg"
                    >
                        {nextTrip ? "Book Another Ride" : "Book a Ride Now"} <ArrowRight size={18} />
                    </button>
                </div>
            </div>

            {/* SHORTCUTS (Now with 3 Columns) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                
                {/* 1. History Card */}
                <div 
                    onClick={() => navigate('/bookings')} 
                    className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-lg transition-all cursor-pointer group"
                >
                    <div className="flex items-center gap-5">
                        <div className="bg-green-100 p-4 rounded-2xl text-green-600 group-hover:scale-110 transition-transform">
                            <Ticket size={28} />
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-800 text-xl group-hover:text-green-600 transition-colors">My Bookings</h3>
                            <p className="text-gray-400 text-sm mt-1">View all your bookings</p>
                        </div>
                    </div>
                </div>

                {/* 2. New Booking Card */}
                <div 
                    onClick={() => navigate('/book')}
                    className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-lg transition-all cursor-pointer group"
                >
                     <div className="flex items-center gap-5">
                        <div className="bg-blue-100 p-4 rounded-2xl text-blue-600 group-hover:scale-110 transition-transform">
                            <PlusCircle size={28} />
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-800 text-xl group-hover:text-blue-600 transition-colors">New Booking</h3>
                            <p className="text-gray-400 text-sm mt-1">Schedule a new ride</p>
                        </div>
                    </div>
                </div>

                {/* ✅ 3. NEW EVENTS CARD */}
                <div 
                    onClick={() => navigate('/Student_Dashboard/events')}
                    className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-lg transition-all cursor-pointer group"
                >
                     <div className="flex items-center gap-5">
                        <div className="bg-fuchsia-100 p-4 rounded-2xl text-fuchsia-600 group-hover:scale-110 transition-transform">
                            <Calendar size={28} />
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-800 text-xl group-hover:text-fuchsia-600 transition-colors">School Events</h3>
                            <p className="text-gray-400 text-sm mt-1">Join activities & trips</p>
                        </div>
                    </div>
                </div>

            </div>
        </Layout>
    );
};

export default Student_Dashboard;