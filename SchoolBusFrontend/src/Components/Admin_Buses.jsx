import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import Layout from './Layout';
// ✅ ADDED ChevronLeft and ChevronRight
import { Bus, Trash2, Plus, Search, MapPin, X, ChevronLeft, ChevronRight } from 'lucide-react';

const Admin_Buses = () => {
    // --- STATE ---
    const [buses, setBuses] = useState([]);
    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    
    // Search State
    const [searchTerm, setSearchTerm] = useState("");

    // ✅ PAGINATION STATE
    const [currentPage, setCurrentPage] = useState(0);
    const pageSize = 5; // How many buses per page?

    const [formData, setFormData] = useState({
        plateNumber: '',
        driverName: '',
        driverPhone: '',
        locationId: ''
    });

    // --- FETCH DATA ---
    const fetchData = async () => {
        try {
            const token = localStorage.getItem("token");
            const config = { headers: { Authorization: `Bearer ${token}` } };
            
            const [busRes, locRes] = await Promise.all([
                axios.get("http://localhost:8082/api/buses", config),
                axios.get("http://localhost:8082/api/locations?type=VILLAGE", config) 
            ]);

            const busList = busRes.data.content || busRes.data || [];
            const locList = locRes.data.content || locRes.data || [];

            setBuses(busList);
            setLocations(locList);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    // --- SEARCH & PAGINATION LOGIC ---
    
    // 1. Filter first
    const filteredBuses = buses.filter(bus => 
        bus.plateNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bus.driverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (bus.location && bus.location.name.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // 2. Reset page to 0 if search changes
    useEffect(() => { setCurrentPage(0); }, [searchTerm]);

    // 3. Slice for Pagination
    const totalPages = Math.ceil(filteredBuses.length / pageSize);
    const paginatedBuses = filteredBuses.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

    const handlePageChange = (newPage) => {
        if (newPage >= 0 && newPage < totalPages) {
            setCurrentPage(newPage);
        }
    };

    // --- HANDLERS ---
    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleAddBus = async (e) => {
        e.preventDefault();
        try {
            const phoneRegex = /^07[0-9]{8}$/; 
            if (!phoneRegex.test(formData.driverPhone)) {
                return toast.error("Phone number must be 10 digits and start with 07");
            }
            const token = localStorage.getItem("token");
            const payload = {
                plateNumber: formData.plateNumber,
                driverName: formData.driverName,
                driverPhone: formData.driverPhone,
                location: { id: parseInt(formData.locationId) }
            };

            await axios.post("http://localhost:8082/api/buses/save", payload, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            toast.success("Bus Added Successfully");
            setShowForm(false);
            setFormData({ plateNumber: '', driverName: '', driverPhone: '', locationId: '' });
            fetchData();
        } catch (error) {
            console.error(error);
            toast.error("Failed to add bus");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this bus?")) return;
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`http://localhost:8082/api/buses/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setBuses(buses.filter(b => b.id !== id));
            toast.success("Bus Deleted");
        } catch (error) {
            console.error(error);
            toast.error("Delete failed");
        }
    };

    return (
        <Layout>
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                        <Bus className="text-violet-600" size={32} /> 
                        Fleet Management
                    </h1>
                    <p className="text-gray-500 mt-1">Manage your buses and drivers.</p>
                </div>
                
                <div className="flex gap-3 w-full md:w-auto">
                    {/* Search Bar */}
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                        <input 
                            type="text" 
                            placeholder="Search plate, driver..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white shadow-sm"
                        />
                    </div>

                    <button 
                        onClick={() => setShowForm(!showForm)}
                        className={`
                            px-5 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg transition-all
                            ${showForm ? 'bg-red-50 text-red-500 border border-red-100' : 'bg-violet-600 text-white hover:bg-violet-700'}
                        `}
                    >
                        {showForm ? (
                            <><X size={20} /> Cancel</>
                        ) : (
                            <><Plus size={20} /> <span className="hidden md:inline">Add Bus</span></>
                        )}
                    </button>
                </div>
            </div>

            {/* FORM */}
            {showForm && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8 animate-fade-in-down">
                    <h2 className="text-lg font-bold text-gray-700 mb-4">Add New Bus</h2>
                    <form onSubmit={handleAddBus} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input name="plateNumber" value={formData.plateNumber} onChange={handleInputChange} placeholder="Plate Number (RAA 123 A)" className="border p-3 rounded-xl bg-gray-50" required />
                        <input name="driverName" value={formData.driverName} onChange={handleInputChange} placeholder="Driver Name" className="border p-3 rounded-xl bg-gray-50" required />
                        <input name="driverPhone" value={formData.driverPhone} onChange={handleInputChange} placeholder="Driver Phone" className="border p-3 rounded-xl bg-gray-50" required />
                        
                        <select name="locationId" value={formData.locationId} onChange={handleInputChange} className="border p-3 rounded-xl bg-gray-50" required>
                            <option value="">Select Initial Location</option>
                            {locations.map(loc => (
                                <option key={loc.id} value={loc.id}>{loc.name} ({loc.type})</option>
                            ))}
                        </select>

                        <button type="submit" className="col-span-1 md:col-span-2 bg-green-500 text-white p-3 rounded-xl font-bold hover:bg-green-600">
                            Add Bus
                        </button>
                    </form>
                </div>
            )}

            {/* TABLE */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-violet-600 text-gray-100 text-xs uppercase font-bold tracking-wider">
                        <tr>
                            <th className="p-6">Plate Number</th>
                            <th className="p-6">Driver</th>
                            <th className="p-6">Current Location</th>
                            <th className="p-6 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm">
                        {/* ✅ CHANGED: Map over 'paginatedBuses' instead of 'filteredBuses' */}
                        {paginatedBuses.length > 0 ? (
                            paginatedBuses.map(bus => (
                                <tr key={bus.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="p-6">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-violet-100 p-2 rounded-lg text-violet-600">
                                                <Bus size={20} />
                                            </div>
                                            <span className="font-bold text-gray-800 text-lg">{bus.plateNumber}</span>
                                        </div>
                                    </td>
                                    <td className="p-6">
                                        <p className="font-bold text-gray-700">{bus.driverName}</p>
                                        <p className="text-gray-400 text-xs">{bus.driverPhone}</p>
                                    </td>
                                    <td className="p-6">
                                        <div className="flex items-center gap-2 text-gray-600 bg-gray-50 px-3 py-1 rounded-full w-fit">
                                            <MapPin size={16} className="text-green-500" />
                                            {bus.location ? bus.location.name : "Unassigned"}
                                        </div>
                                    </td>
                                    <td className="p-6 text-right">
                                        <button onClick={() => handleDelete(bus.id)} className="text-red-400 hover:text-red-600 bg-red-50 p-2 rounded-lg transition-all">
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" className="p-10 text-center text-gray-400">
                                    {searchTerm ? "No buses match search." : (loading ? "Loading..." : "No buses found.")}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {/* ✅ PAGINATION FOOTER */}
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

export default Admin_Buses;