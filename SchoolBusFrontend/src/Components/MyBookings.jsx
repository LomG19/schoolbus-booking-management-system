import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from './Layout';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, MapPin, Bus, Edit, XCircle, Search } from 'lucide-react'; // Added Search icon

const MyBookings = () => {
    // --- STATE ---
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState(""); // 🔍 Search State added
    const navigate = useNavigate();

    // --- 1. FETCH BOOKINGS ---
    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const token = localStorage.getItem("token");
                const config = { headers: { Authorization: `Bearer ${token}` } };
                
                const res = await axios.get("http://localhost:8082/api/bookings", config);
                const data = res.data.content ? res.data.content : res.data;
                setBookings(data || []);
            } catch (error) {
                console.error("Error fetching bookings:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchBookings();
    }, []);

    // --- 2. CANCEL HANDLER ---
    const handleCancel = async (bookingId) => {
        if (!window.confirm("Are you sure you want to cancel this ride?")) return;

        try {
            const token = localStorage.getItem("token");
            await axios.delete(`http://localhost:8082/api/bookings/${bookingId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            setBookings(bookings.filter(b => b.id !== bookingId));
            alert("Booking cancelled successfully.");
        } catch (error) {
            console.error("Error cancelling:", error);
            alert("Failed to cancel.");
        }
    };

    // --- 3. SEARCH FILTER LOGIC ---
    // Filters by: Pickup Location, Destination, or Bus Plate
    const filteredBookings = bookings.filter(b => 
        (b.location && b.location.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (b.destination && b.destination.toLowerCase().replace('_', ' ').includes(searchTerm.toLowerCase())) ||
        (b.bus && b.bus.plateNumber.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <Layout>
            {/* --- HEADER WITH SEARCH BAR --- */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                        <Calendar className="text-violet-600" size={32} /> 
                        My Tickets 🎫
                    </h2>
                </div>

                <div className="w-full md:w-auto">
                    {/* Search Input (Matches Admin Design) */}
                    <div className="relative w-full md:w-64">
                        <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                        <input 
                            type="text" 
                            placeholder="Search route, bus..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white shadow-sm"
                        />
                    </div>
                </div>
            </div>

            {/* --- BOOKINGS LIST --- */}
            {loading ? (
                <p>Loading your tickets...</p>
            ) : filteredBookings.length === 0 ? (
                <div className="bg-white/50 p-8 rounded-2xl text-center">
                    <p className="text-gray-500">
                        {searchTerm ? "No tickets match your search." : "You haven't booked any rides yet."}
                    </p>
                </div>
            ) : (
                <div className="grid gap-6">
                    {filteredBookings.map((booking) => (
                        <div key={booking.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4 hover:shadow-md transition-shadow">
                            
                            {/* LEFT: Route Info */}
                            <div className="flex items-center gap-4 w-full md:w-auto">
                                <div className="bg-violet-100 p-4 rounded-full text-violet-600">
                                    <Bus size={24} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                        {booking.location ? booking.location.name : "Unknown"} 
                                        <span className="text-gray-400">→</span> 
                                        <span className="text-violet-600">
                                            {booking.destination ? booking.destination.replace('_', ' ') : "Campus"}
                                        </span>
                                    </h3>
                                    <p className="text-gray-500 text-sm flex items-center gap-1">
                                        <MapPin size={14} /> Route Details
                                    </p>
                                </div>
                            </div>

                            {/* MIDDLE: Bus Info */}
                            <div className="text-left md:text-center">
                                <p className="text-gray-800 font-bold">{booking.bus ? booking.bus.plateNumber : "Bus Assigned"}</p>
                                <p className="text-gray-500 text-sm flex items-center gap-1 md:justify-center"> 
                                    <Bus size={14}/> Bus Number
                                </p>
                            </div>

                            {/* RIGHT: Date, Status & Buttons */}
                            <div className="text-right flex flex-col items-end gap-2">
                                <p className="text-gray-800 font-bold flex items-center gap-2">
                                    {new Date(booking.bookingDateTime).toLocaleDateString()} 
                                    <span className="text-gray-400">|</span>
                                    {new Date(booking.bookingDateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </p>
                                
                                <div className="flex items-center gap-2 mt-1">
                                    {/* Reschedule */}
                                    <button 
                                        onClick={() => navigate('/book', { state: { bookingToEdit: booking } })}
                                        className="inline-flex items-center gap-1 bg-purple-100 hover:bg-purple-200 text-purple-700 px-3 py-1 rounded-full text-xs font-bold transition-colors"
                                    >
                                        <Edit size={12} /> Reschedule
                                    </button>

                                    {/* Cancel */}
                                    <button 
                                        onClick={() => handleCancel(booking.id)}
                                        className="inline-flex items-center gap-1 bg-red-100 hover:bg-red-200 text-red-600 px-3 py-1 rounded-full text-xs font-bold transition-colors"
                                    >
                                        <XCircle size={12} /> Cancel
                                    </button>
                                </div>
                            </div>

                        </div>
                    ))}
                </div>
            )}
        </Layout>
    );
};

export default MyBookings;