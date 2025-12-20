import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // 1. Import Navigation Hook
import axios from 'axios';
import Layout from './Layout';
import { Users, Bus, MapPin, Calendar, Trash2 } from 'lucide-react';

const Admin_Dashboard = () => {
    const navigate = useNavigate(); // 2. Initialize Hook

    // Stats State
    const [stats, setStats] = useState({ users: 0, bookings: 0, buses: 0, locations: 0 });
    const [recentBookings, setRecentBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAdminData = async () => {
            const token = localStorage.getItem("token");
            const config = { headers: { Authorization: `Bearer ${token}` } };

            // Helper to fetch data safely
            const safeFetch = async (url) => {
                try {
                    const res = await axios.get(url, config);
                    if (res.data.content) return { count: res.data.totalElements, list: res.data.content };
                    if (Array.isArray(res.data)) return { count: res.data.length, list: res.data };
                    return { count: 0, list: [] };
                } catch (err) {
                    console.warn(`Failed to fetch ${url}:`, err.message);
                    return { count: 0, list: [] };
                }
            };

            // Fetching all data
            const usersData = await safeFetch("http://localhost:8082/api/users");
            const bookingsData = await safeFetch("http://localhost:8082/api/bookings");
            const busesData = await safeFetch("http://localhost:8082/api/buses");
            const locationsData = await safeFetch("http://localhost:8082/api/locations?size=2000");

            const villageCount = locationsData.list.filter(loc => loc.type === 'VILLAGE').length;

            setStats({
                users: usersData.count,
                bookings: bookingsData.count,
                buses: busesData.count,
                locations: villageCount 
            });

            // Sort by newest ID first
            const sortedBookings = [...bookingsData.list].sort((a, b) => b.id - a.id).slice(0, 5);
            setRecentBookings(sortedBookings);
            
            setLoading(false);
        };

        fetchAdminData();
    }, []);

    // --- 3. DELETE FUNCTION (Actually deletes from DB) ---
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to cancel this booking?")) return;
        
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`http://localhost:8082/api/bookings/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            // Update UI instantly
            setRecentBookings(prev => prev.filter(b => b.id !== id));
            setStats(prev => ({ ...prev, bookings: prev.bookings - 1 }));
            
        } catch (error) {
            console.error("Delete failed", error);
        }
    };

    return (
        <Layout>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Admin Portal</h1>
                <p className="text-gray-500">Overview of the transport system.</p>
            </div>

            {/* STATS ROW */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                
                {/* 4. Users Card -> LINKS TO /Admin_Dashboard/users */}
                <div 
                    onClick={() => navigate('/Admin_Dashboard/users')}
                    className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 transition-all hover:scale-[1.02] hover:shadow-md cursor-pointer"
                >
                    <div className="p-4 rounded-xl bg-blue-100 text-blue-600">
                        <Users size={24} />
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold text-gray-800">{loading ? "..." : stats.users}</h3>
                        <p className="text-gray-500 text-sm">Total Students</p>
                    </div>
                </div>

                {/* Bookings Card -> NOT Clickable (No Route exists in App.js) */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="p-4 rounded-xl bg-violet-100 text-violet-600">
                        <Calendar size={24} />
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold text-gray-800">{loading ? "..." : stats.bookings}</h3>
                        <p className="text-gray-500 text-sm">Total Bookings</p>
                    </div>
                </div>

                {/* 5. Buses Card -> LINKS TO /Admin_Dashboard/buses */}
                <div 
                    onClick={() => navigate('/Admin_Dashboard/buses')}
                    className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 transition-all hover:scale-[1.02] hover:shadow-md cursor-pointer"
                >
                    <div className="p-4 rounded-xl bg-orange-100 text-orange-600">
                        <Bus size={24} />
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold text-gray-800">{loading ? "..." : stats.buses}</h3>
                        <p className="text-gray-500 text-sm">Active Buses</p>
                    </div>
                </div>

                {/* 6. Locations Card -> LINKS TO /Admin_Dashboard/locations */}
                <div 
                    onClick={() => navigate('/Admin_Dashboard/locations')}
                    className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 transition-all hover:scale-[1.02] hover:shadow-md cursor-pointer"
                >
                    <div className="p-4 rounded-xl bg-green-100 text-green-600">
                        <MapPin size={24} />
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold text-gray-800">{loading ? "..." : stats.locations}</h3>
                        <p className="text-gray-500 text-sm">Locations (Villages)</p>
                    </div>
                </div>

            </div>

            {/* RECENT BOOKINGS TABLE */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Bookings</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-gray-400 border-b border-gray-100 text-sm uppercase tracking-wider">
                                <th className="py-3 font-medium">Student</th>
                                <th className="py-3 font-medium">Route</th>
                                <th className="py-3 font-medium">Date</th>
                                <th className="py-3 font-medium">Bus</th>
                                <th className="py-3 font-medium text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {recentBookings.length > 0 ? (
                                recentBookings.map((b) => (
                                    <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="py-4 font-bold text-gray-700">
                                            {b.user ? b.user.username : "Unknown"}
                                        </td>
                                        <td className="py-4 text-gray-600">
                                            {b.location?.name || "N/A"} <span className="text-gray-300 mx-1">→</span> {b.destination ? b.destination.replace('_', ' ') : "N/A"}
                                        </td>
                                        <td className="py-4 text-gray-500">
                                            {b.bookingDateTime ? new Date(b.bookingDateTime).toLocaleDateString() : "-"}
                                        </td>
                                        <td className="py-4">
                                            <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs font-bold border border-gray-200">
                                                {b.bus ? b.bus.plateNumber : "Pending"}
                                            </span>
                                        </td>
                                        <td className="py-4 text-right">
                                            {/* 7. Delete Button Connected */}
                                            <button 
                                                onClick={() => handleDelete(b.id)}
                                                className="text-gray-400 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-50"
                                                title="Cancel Booking"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="py-8 text-center text-gray-400">
                                        {loading ? "Loading bookings..." : "No bookings found yet."}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </Layout>
    );
};

export default Admin_Dashboard;