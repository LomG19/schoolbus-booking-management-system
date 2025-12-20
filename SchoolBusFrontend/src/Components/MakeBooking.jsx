import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom'; // Added useLocation
import axios from 'axios';
import { toast } from 'react-toastify';
import { MapPin, Bus, Calendar, Clock, CheckCircle, ArrowLeft, RefreshCw } from 'lucide-react';
import Layout from './Layout';

const MakeBooking = () => {
    // --- 1. HOOKS (This is "inside the component") ---
    const navigate = useNavigate();
    const locationState = useLocation().state; 
    
    // Check if we were sent here by the "Reschedule" button
    const bookingToEdit = locationState?.bookingToEdit; 

    // --- 2. STATE INITIALIZATION ---
    const [locations, setLocations] = useState([]);
    const [buses, setBuses] = useState([]);
    
    // If editing, use the existing data. If new, use empty strings.
    const [selectedLocation, setSelectedLocation] = useState(bookingToEdit ? bookingToEdit.location.id : '');
    const [destination, setDestination] = useState(bookingToEdit ? bookingToEdit.destination : '');
    const [selectedBus, setSelectedBus] = useState(bookingToEdit ? bookingToEdit.bus.id : '');
    
    // Extract Date and Time from the existing timestamp (e.g. "2023-12-25T14:30:00")
    const initialDate = bookingToEdit ? bookingToEdit.bookingDateTime.split('T')[0] : '';
    const initialTime = bookingToEdit ? bookingToEdit.bookingDateTime.split('T')[1].substring(0,5) : '';
    
    const [date, setDate] = useState(initialDate);
    const [time, setTime] = useState(initialTime);
    const [loading, setLoading] = useState(false);

    // --- 3. FETCH DATA ---
    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem("token");
                const config = { headers: { Authorization: `Bearer ${token}` } };

                // Get Villages Only
                const locRes = await axios.get("http://localhost:8082/api/locations?type=VILLAGE", config);
                const busRes = await axios.get("http://localhost:8082/api/buses", config);

                setLocations(locRes.data.content || []);
                setBuses(busRes.data.content || busRes.data || []);
            } catch (error) {
                console.error("Error fetching data", error);
                toast.error("Failed to load routes.");
            }
        };
        fetchData();
    }, []);

    // --- 4. SMART LOGIC (Auto-Select Bus) ---
    const handleLocationChange = (e) => {
        const locId = e.target.value;
        setSelectedLocation(locId);

        if (locId) {
            const assignedBus = buses.find(bus => bus.location && bus.location.id === parseInt(locId));
            if (assignedBus) {
                setSelectedBus(assignedBus.id); 
                toast.info(`Bus ${assignedBus.plateNumber} auto-selected.`);
            } else {
                setSelectedBus(''); 
            }
        }
    };

    // --- 5. SUBMIT HANDLER (Create OR Update) ---
    const handleBooking = async (e) => {
        e.preventDefault();
        
        if (!selectedLocation || !selectedBus || !date || !time || !destination) {
            toast.error("Please fill in all fields!");
            return;
        }

        setLoading(true);
        const token = localStorage.getItem("token");
        const config = { headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } };

        const payload = {
            location: { id: parseInt(selectedLocation) },
            bus: { id: parseInt(selectedBus) },
            destination: destination,
            bookingDateTime: `${date}T${time}:00`
        };

        try {
            if (bookingToEdit) {
                // 🔵 UPDATE MODE
                await axios.put(`http://localhost:8082/api/bookings/${bookingToEdit.id}`, payload, config);
                toast.success("Reschedule Successful! 🗓️");
            } else {
                // 🟢 CREATE MODE
                await axios.post("http://localhost:8082/api/bookings", payload, config);
                toast.success("Ride Booked Successfully! 🚌");
            }
            navigate('/bookings'); // Send user back to their tickets
        } catch (error) {
            console.error("Booking Error:", error);
            toast.error("Failed to save booking.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout>
            <div className="max-w-2xl mx-auto">
                <button onClick={() => navigate('/Student_Dashboard')} className="flex items-center text-gray-500 hover:text-violet-600 mb-6 transition-colors">
                    <ArrowLeft size={20} className="mr-2"/> Back to Dashboard
                </button>

                <div className="bg-white/60 backdrop-blur-xl border border-white/50 rounded-3xl p-8 shadow-sm">
                    <div className="mb-8">
                        <h2 className="text-3xl font-bold text-gray-800">
                            {bookingToEdit ? "Reschedule Ride" : "Book a Ride"}
                        </h2>
                        <p className="text-gray-500 mt-2">
                            {bookingToEdit ? "Change your travel details below." : "Select your pick-up location and schedule."}
                        </p>
                    </div>

                    <form onSubmit={handleBooking} className="space-y-6">
                        
                        {/* Location Select */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-600 ml-1">Pick-up Location</label>
                            <div className="relative">
                                <MapPin className="absolute left-4 top-3.5 text-violet-500" size={20} />
                                <select 
                                    className="w-full bg-white/50 border border-gray-200 rounded-xl pl-12 pr-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-violet-400"
                                    value={selectedLocation}
                                    onChange={handleLocationChange}
                                >
                                    <option value="">Select a Location...</option>
                                    {locations.map(loc => (
                                        <option key={loc.id} value={loc.id}>{loc.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Destination Campus Select */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-600 ml-1">Destination Campus</label>
                            <div className="relative">
                                <div className="absolute left-4 top-3.5 text-violet-500">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 21h18M5 21V7l8-4 8 4v14M8 21v-9a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v9"/></svg>
                                </div>
                                <select 
                                    className="w-full bg-white/50 border border-gray-200 rounded-xl pl-12 pr-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-violet-400"
                                    value={destination}
                                    onChange={(e) => setDestination(e.target.value)}
                                    required
                                >
                                    <option value="">Select Destination...</option>
                                    <option value="MASORO_CAMPUS">Masoro Campus</option>
                                    <option value="GISHUSHU_CAMPUS">Gishushu Campus</option>
                                </select>
                            </div>
                        </div>

                        {/* Bus Select */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-600 ml-1">Assigned Bus</label>
                            <div className="relative">
                                <Bus className="absolute left-4 top-3.5 text-violet-500" size={20} />
                                <select 
                                    className="w-full bg-gray-100 border border-gray-200 rounded-xl pl-12 pr-4 py-3 appearance-none focus:outline-none cursor-not-allowed"
                                    value={selectedBus}
                                    disabled 
                                >
                                    <option value="">(Auto-selected based on location)</option>
                                    {buses.map(bus => (
                                        <option key={bus.id} value={bus.id}>{bus.plateNumber}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Date & Time */}
                        <div className="flex gap-4">
                            <div className="w-1/2 space-y-2">
                                <label className="text-sm font-bold text-gray-600 ml-1">Date</label>
                                <div className="relative">
                                    <Calendar className="absolute left-4 top-3.5 text-violet-500" size={20} />
                                    <input type="date" className="w-full bg-white/50 border border-gray-200 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-violet-400"
                                        value={date} onChange={(e) => setDate(e.target.value)} />
                                </div>
                            </div>
                            <div className="w-1/2 space-y-2">
                                <label className="text-sm font-bold text-gray-600 ml-1">Time</label>
                                <div className="relative">
                                    <Clock className="absolute left-4 top-3.5 text-violet-500" size={20} />
                                    <input type="time" className="w-full bg-white/50 border border-gray-200 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-violet-400"
                                        value={time} onChange={(e) => setTime(e.target.value)} />
                                </div>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:scale-[1.01] transition-transform text-white font-bold py-4 rounded-xl shadow-lg flex items-center justify-center gap-2 mt-4">
                            {loading ? "Processing..." : (
                                <>
                                    {bookingToEdit ? <RefreshCw size={20}/> : <CheckCircle size={20}/>} 
                                    {bookingToEdit ? "Confirm Reschedule" : "Confirm Booking"}
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </Layout>
    );
};

export default MakeBooking;