import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import Layout from './Layout';
import { MapPin, Trash2, Save, RefreshCw, Plus, X, Search, ChevronLeft, ChevronRight, PlusCircle, Check } from 'lucide-react'; // Added Chevrons

const Admin_Locations = () => {
    // --- STATE ---
    const [allLocations, setAllLocations] = useState([]);
    const [loading, setLoading] = useState(true); 
    const [saving, setSaving] = useState(false);
    const [showForm, setShowForm] = useState(false);
    
    // 🔍 SEARCH STATE
    const [searchTerm, setSearchTerm] = useState("");

    // 📄 PAGINATION STATE
    const [currentPage, setCurrentPage] = useState(0);
    const pageSize = 5; // Items per page

    // The 5 Horizontal Textboxes
    const [inputs, setInputs] = useState({
        PROVINCE: '',
        DISTRICT: '',
        SECTOR: '',
        CELL: '',
        VILLAGE: ''
    });

    // --- 1. FETCH DATA ---
    const fetchData = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await axios.get("http://localhost:8082/api/locations?size=2000", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAllLocations(res.data.content || res.data || []);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load locations.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    // Reset page to 0 if search changes
    useEffect(() => { setCurrentPage(0); }, [searchTerm]);

    // --- 2. WATERFALL SAVE LOGIC ---
    const handleSaveChain = async (e) => {
        e.preventDefault();
        const levels = ['PROVINCE', 'DISTRICT', 'SECTOR', 'CELL', 'VILLAGE'];
        
        if (!inputs.PROVINCE.trim()) return toast.warning("Start by filling in the Province.");

        setSaving(true);
        const token = localStorage.getItem("token");
        const config = { headers: { Authorization: `Bearer ${token}` } };

        try {
            let parentId = null;
            let currentList = [...allLocations]; 

            for (const type of levels) {
                const name = inputs[type].trim();
                if (!name) break; 

                const existing = currentList.find(loc => 
                    loc.name.toLowerCase() === name.toLowerCase() &&
                    loc.type === type &&
                    (parentId ? loc.parentLocation?.id === parentId : !loc.parentLocation)
                );

                if (existing) {
                    parentId = existing.id;
                } else {
                    const payload = {
                        name: name,
                        type: type,
                        parentLocation: parentId ? { id: parentId } : null
                    };
                    const res = await axios.post("http://localhost:8082/api/locations", payload, config);
                    const newLocation = res.data;
                    parentId = newLocation.id;
                    currentList.push(newLocation); 
                }
            }
            toast.success("Location Chain Saved! 📍");
            setInputs({ PROVINCE: '', DISTRICT: '', SECTOR: '', CELL: '', VILLAGE: '' }); 
            setShowForm(false); 
            fetchData(); 
        } catch (error) {
            console.error(error);
            toast.error("Error saving chain.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this location?")) return;
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`http://localhost:8082/api/locations/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAllLocations(allLocations.filter(l => l.id !== id));
            toast.success("Deleted.");
        } catch (error) {
            console.error(error);
            toast.error("Cannot delete. It likely has children.");
        }
    };

    // --- 3. CLEAN TABLE LOGIC (With Search Filter) ---
    const tableData = useMemo(() => {
        // A. Filter to Leaf Nodes first
        const parentIds = new Set(allLocations.map(l => l.parentLocation?.id).filter(id => id));
        const leafNodes = allLocations.filter(loc => !parentIds.has(loc.id));

        // B. Flatten Data
        const flattenedRows = leafNodes.map(loc => {
            const row = { id: loc.id, province: '-', district: '-', sector: '-', cell: '-', village: '-' };
            let current = loc;
            while (current) {
                switch (current.type) {
                    case 'VILLAGE': row.village = current.name; break;
                    case 'CELL': row.cell = current.name; break;
                    case 'SECTOR': row.sector = current.name; break;
                    case 'DISTRICT': row.district = current.name; break;
                    case 'PROVINCE': row.province = current.name; break;
                    default: break;
                }
                current = current.parentLocation ? allLocations.find(l => l.id === current.parentLocation.id) : null;
            }
            return row;
        });

        // C. Apply Search Filter
        if (!searchTerm) return flattenedRows;

        return flattenedRows.filter(row => 
            row.province.toLowerCase().includes(searchTerm.toLowerCase()) ||
            row.district.toLowerCase().includes(searchTerm.toLowerCase()) ||
            row.sector.toLowerCase().includes(searchTerm.toLowerCase()) ||
            row.cell.toLowerCase().includes(searchTerm.toLowerCase()) ||
            row.village.toLowerCase().includes(searchTerm.toLowerCase())
        );

    }, [allLocations, searchTerm]);

    // --- 4. PAGINATION SLICING ---
    const totalPages = Math.ceil(tableData.length / pageSize);
    const paginatedData = tableData.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

    const handlePageChange = (newPage) => {
        if (newPage >= 0 && newPage < totalPages) {
            setCurrentPage(newPage);
        }
    };

    return (
        <Layout>
            {/* --- HEADER & ACTIONS --- */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                        <MapPin className="text-violet-600" size={32} /> 
                        Manage Locations
                    </h1>
                    <p className="text-gray-500 mt-2">Create and manage your route hierarchy.</p>
                </div>
                
                <div className="flex gap-3 w-full md:w-auto">
                    {/* 🔍 SEARCH BAR */}
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                        <input 
                            type="text" 
                            placeholder="Search locations..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white shadow-sm"
                        />
                    </div>

                    <button 
                        onClick={() => setShowForm(!showForm)}
                        className={`
                            flex items-center gap-2 px-5 py-3 rounded-xl font-bold shadow-lg transition-all transform hover:scale-105
                            ${showForm ? 'bg-red-50 text-red-500 border border-red-100' : 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white'}
                        `}
                    >
                        {showForm ? <><X size={20}/> Cancel</> : <><PlusCircle size={20}/> Add New</>}
                    </button>
                </div>
            </div>

            {/* --- FORM --- */}
            {showForm && (
                <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100 mb-10 animate-fade-in-down">
                    <div className="mb-6 pb-4 border-b border-gray-100">
                        <h2 className="text-xl font-bold text-gray-800">Add New Location</h2>
                        <p className="text-sm text-gray-400">Fill the chain from left to right. Existing parents are auto-detected.</p>
                    </div>

                    <form onSubmit={handleSaveChain}>
                        <div className="flex flex-wrap items-end gap-3">
                            {['PROVINCE', 'DISTRICT', 'SECTOR', 'CELL', 'VILLAGE'].map((lvl, index) => (
                                <div key={lvl} className="flex-1 min-w-[140px]">
                                    <label className="text-xs font-bold text-violet-600 uppercase mb-2 block tracking-wider">
                                        {index + 1}. {lvl}
                                    </label>
                                    <input
                                        value={inputs[lvl]}
                                        onChange={(e) => setInputs({...inputs, [lvl]: e.target.value})}
                                        type="text"
                                        placeholder="..."
                                        className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-400 focus:bg-white transition-all font-medium text-gray-700"
                                    />
                                </div>
                            ))}
                            
                            <button 
                                type="submit" 
                                disabled={saving}
                                className="bg-green-500 text-white p-3 rounded-xl hover:bg-green-600 shadow-md h-[50px] w-[60px] flex items-center justify-center transition-all disabled:opacity-50"
                            >
                                {saving ? <RefreshCw className="animate-spin" size={24}/> : <Check size={24} />}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* --- TABLE --- */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap">
                        <thead className="bg-violet-600">
                            <tr className="text-gray-100 text-xs uppercase font-bold tracking-wider border-b border-gray-100">
                                <th className="p-6">Province</th>
                                <th className="p-6">District</th>
                                <th className="p-6">Sector</th>
                                <th className="p-6">Cell</th>
                                <th className="p-6">Village</th>
                                <th className="p-6 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm">
                            {paginatedData.length > 0 ? (
                                paginatedData.map(row => (
                                    <tr key={row.id} className="hover:bg-violet-50/50 transition-colors group">
                                        <td className="p-6 text-gray-600">{row.province}</td>
                                        <td className="p-6 text-gray-600">{row.district}</td>
                                        <td className="p-6 text-gray-600">{row.sector}</td>
                                        <td className="p-6 text-gray-600">{row.cell}</td>
                                        <td className="p-6 text-gray-600 bg-green-50/30 rounded-lg">{row.village}</td>
                                        <td className="p-6 text-right">
                                            <button 
                                                onClick={() => handleDelete(row.id)} 
                                                className="text-red-400 hover:text-red-600 bg-red-50 p-2 rounded-lg transition-all"
                                                title="Delete Location"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="p-12 text-center">
                                        <div className="flex flex-col items-center gap-3 text-gray-400">
                                            <Search size={40} className="opacity-20"/>
                                            <p>{searchTerm ? "No locations match your search." : (loading ? "Loading..." : "No locations found.")}</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* --- 📄 PAGINATION FOOTER --- */}
                <div className="p-6 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
                    <p className="text-sm text-gray-500 font-medium">
                        Page <span className="font-bold text-gray-800">{currentPage + 1}</span> of {totalPages || 1}
                    </p>
                    <div className="flex gap-2">
                        <button 
                            disabled={currentPage === 0}
                            onClick={() => handlePageChange(currentPage - 1)}
                            className="p-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 hover:border-violet-200 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600 transition-all shadow-sm"
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <button 
                            disabled={currentPage >= totalPages - 1}
                            onClick={() => handlePageChange(currentPage + 1)}
                            className="p-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 hover:border-violet-200 disabled:opacity-50 disabled:cursor-not-allowed text-gray-600 transition-all shadow-sm"
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>
                </div>

            </div>
        </Layout>
    );
};

export default Admin_Locations;