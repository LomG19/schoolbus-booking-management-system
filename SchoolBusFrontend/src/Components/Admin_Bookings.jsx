import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import Layout from './Layout';
import { Calendar, Search, MapPin, ChevronLeft, ChevronRight, User, Clock, ArrowRight, LeafyGreenIcon, ArrowBigRight, User2, User2Icon, UserCircle } from 'lucide-react';

const Admin_Bookings = () => {
    // --- STATE ---
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    
    // PAGINATION
    const [currentPage, setCurrentPage] = useState(0);
    const pageSize = 5; 

    // --- FETCH DATA ---
    const fetchData = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await axios.get('http://localhost:8082/api/bookings', {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Sort by newest first
            const sorted = (res.data.content || res.data || []).sort((a, b) => b.id - a.id);
            setBookings(sorted);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load bookings.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    // --- SEARCH LOGIC (Updated for Time & Split Locations) ---
    const filteredBookings = bookings.filter(b => {
        const term = searchTerm.toLowerCase();
        
        // 1. Student Name
        const studentMatch = b.user && b.user.fullname && b.user.fullname.toLowerCase().includes(term);
        
        // 2. Pickup Location
        const pickupMatch = b.location && b.location.name && b.location.name.toLowerCase().includes(term);
        
        // 3. Destination
        const destMatch = b.destination && b.destination.toLowerCase().replace('_', ' ').includes(term);

        // 4. Date AND Time
        let dateMatch = false;
        let timeMatch = false;
        if (b.bookingDateTime) {
            const dateObj = new Date(b.bookingDateTime);
            dateMatch = dateObj.toLocaleDateString().includes(term);
            timeMatch = dateObj.toLocaleTimeString().toLowerCase().includes(term);
        }

        return studentMatch || pickupMatch || destMatch || dateMatch || timeMatch;
    });

    // --- PAGINATION LOGIC ---
    useEffect(() => { setCurrentPage(0); }, [searchTerm]);

    const totalPages = Math.ceil(filteredBookings.length / pageSize);
    const paginatedBookings = filteredBookings.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

    const handlePageChange = (newPage) => {
        if (newPage >= 0 && newPage < totalPages) {
            setCurrentPage(newPage);
        }
    };

    return (
        <Layout>
            {/* HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                        <Calendar className="text-violet-600" size={32} /> 
                        All Bookings
                    </h1>
                    <p className="text-gray-500 mt-2">Monitor student transport reservations.</p>
                </div>

                {/* SEARCH BAR */}
                <div className="relative w-full md:w-80">
                    <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                    <input 
                        type="text" 
                        placeholder="Search student, place, date or time..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white shadow-sm"
                    />
                </div>
            </div>

            {/* --- TABLE --- */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-violet-600 text-gray-100 text-xs uppercase font-bold tracking-wider">
                            <tr>
                                <th className="p-6">Student</th>
                                <th className="p-6">Pickup Location</th>
                                <th className="p-6 pl-14">Destination</th>
                                <th className="p-6 pl-11">Date & Time</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm">
                            {paginatedBookings.length > 0 ? (
                                paginatedBookings.map(booking => (
                                    <tr key={booking.id} className="hover:bg-violet-50/30 transition-colors">
                                        
                                        {/* 1. Student */}
                                        <td className="p-6">
                                            <div className="flex items-center gap-3">
                                                <div className=" text-blue-600 p-2 rounded-full">
                                                    <User2Icon size={16} />
                                                </div>
                                                <span className="font-bold text-gray-700">
                                                    {booking.user ? booking.user.fullname : "Unknown"}
                                                </span>
                                            </div>
                                        </td>

                                        {/* 2. Pickup Location (Flattened) */}
                                        <td className="p-6">
                                            <div className="flex items-center gap-2 text-gray-700 font-medium">
                                                <MapPin size={18} className="text-green-500" />
                                                {booking.location ? booking.location.name : "N/A"}
                                            </div>
                                        </td>

                                        {/* 3. Destination (Flattened) */}
                                        <td className="p-6">
                                            <div className="flex items-center gap-2 text-gray-700 font-medium">
                                                <ArrowRight size={18} className="text-gray-400" />
                                                <span className="text-gray-800">
                                                    {booking.destination ? booking.destination.replace('_', ' ') : "N/A"}
                                                </span>
                                            </div>
                                        </td>

                                        {/* 4. Date & Time */}
                                        <td className="p-6">
                                            <div className="flex items-center gap-3 text-gray-600">
                                                <Clock size={16} className="text-violet-400"/>
                                                <div>
                                                    <div className="font-bold text-gray-700">
                                                        {new Date(booking.bookingDateTime).toLocaleDateString()}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {new Date(booking.bookingDateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="p-10 text-center text-gray-400">
                                        {loading ? "Loading bookings..." : "No bookings found matching your search."}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* PAGINATION FOOTER */}
                <div className="p-6 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
                    <p className="text-sm text-gray-500 font-medium">
                        Page <span className="font-bold text-gray-800">{currentPage + 1}</span> of {totalPages || 1}
                    </p>
                    <div className="flex gap-2">
                        <button 
                            disabled={currentPage === 0}
                            onClick={() => handlePageChange(currentPage - 1)}
                            className="p-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 hover:border-violet-600 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600 transition-all shadow-sm"
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <button 
                            disabled={currentPage >= totalPages - 1}
                            onClick={() => handlePageChange(currentPage + 1)}
                            className="p-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 hover:border-violet-600 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600 transition-all shadow-sm"
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Admin_Bookings;