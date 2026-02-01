import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import Layout from '../Components/Layout';
import { Calendar, Trash2, Search, PlusCircle, X, Check, RefreshCw, ChevronLeft, ChevronRight, Pencil, Clock, XCircle } from 'lucide-react';

const Admin_Events = () => {
    // --- STATE ---
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    // 🔍 SEARCH STATE
    const [searchTerm, setSearchTerm] = useState("");

    // 📄 PAGINATION STATE
    const [currentPage, setCurrentPage] = useState(0);
    const pageSize = 6; 

    // FORM DATA
    const [formData, setFormData] = useState({ id: null, title: '', dateTime: '', description: '' });

    // --- 1. FETCH DATA ---
    const fetchEvents = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await axios.get('http://localhost:8082/api/events', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setEvents(res.data);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load events.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchEvents(); }, []);
    useEffect(() => { setCurrentPage(0); }, [searchTerm]);

    // --- 2. SAVE LOGIC ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        const token = localStorage.getItem("token");
        const config = { headers: { Authorization: `Bearer ${token}` } };

        try {
            if (isEditing) {
                // UPDATE
                await axios.put(`http://localhost:8082/api/events/${formData.id}`, formData, config);
                toast.success("Event Updated! ✏️");
            } else {
                // CREATE
                await axios.post('http://localhost:8082/api/events/save', formData, config);
                toast.success("Event Created! 🎉");
            }
            setShowForm(false);
            setFormData({ id: null, title: '', dateTime: '', description: '' });
            fetchEvents();
        } catch (error) {
            console.error(error);
            toast.error("Operation failed.");
        } finally {
            setSaving(false);
        }
    };

    // --- 3. DELETE LOGIC ---
    const handleDelete = async (id) => {
        if (!window.confirm("Delete this event?")) return;
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`http://localhost:8082/api/events/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setEvents(events.filter(e => e.id !== id));
            toast.success("Event deleted.");
        } catch (error) {
            console.error(error);
            toast.error("Could not delete.");
        }
    };

    // --- 4. EDIT SETUP ---
    const handleEdit = (event) => {
        setFormData({
            id: event.id,
            title: event.title,
            dateTime: event.dateTime || '', 
            description: event.description
        });
        setIsEditing(true);
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // --- 5. FILTER & PAGINATION ---
    const filteredEvents = useMemo(() => {
        if (!searchTerm) return events;
        return events.filter(e => 
            e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            e.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [events, searchTerm]);

    const totalPages = Math.ceil(filteredEvents.length / pageSize);
    const paginatedData = filteredEvents.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

    const handlePageChange = (newPage) => {
        if (newPage >= 0 && newPage < totalPages) setCurrentPage(newPage);
    };

    const formatDate = (dateString) => {
        if (!dateString) return "Date not set";
        return new Date(dateString).toLocaleString('en-US', { 
            dateStyle: 'medium', 
            timeStyle: 'short' 
        });
    };

    // ✅ LOADING SPINNER (Uses your custom design)
    if (loading) {
        return (
            <Layout>
                <div className="flex justify-center items-center h-screen">
                     <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-violet-600"></div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            {/* --- HEADER --- */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                        <Calendar className="text-violet-600" size={32} /> 
                        School Events
                    </h1>
                    <p className="text-gray-500 mt-2">Manage field trips and activities.</p>
                </div>
                
                <div className="flex gap-3 w-full md:w-auto">
                    {/* 🔍 SEARCH */}
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                        <input 
                            type="text" 
                            placeholder="Search events..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white shadow-sm"
                        />
                    </div>

                    <button 
                        onClick={() => {
                            setShowForm(!showForm);
                            setIsEditing(false);
                            setFormData({ id: null, title: '', dateTime: '', description: '' });
                        }}
                        className={`
                            flex items-center gap-2 px-5 py-3 rounded-xl font-bold shadow-lg transition-all transform hover:scale-105
                            ${showForm ? 'bg-red-50 text-red-500 border border-red-100' : 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white'}
                        `}
                    >
                        {showForm ? <><X size={20}/> Cancel</> : <><PlusCircle size={20}/> Add Event</>}
                    </button>
                </div>
            </div>

            {/* --- INLINE FORM --- */}
            {showForm && (
                <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100 mb-10 animate-fade-in-down">
                    <div className="mb-6 pb-4 border-b border-gray-100">
                        <h2 className="text-xl font-bold text-gray-800">{isEditing ? "Edit Event" : "Create New Event"}</h2>
                        <p className="text-sm text-gray-400">Enter the details for the school activity.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold text-violet-600 uppercase mb-2 block">Event Title</label>
                                <input required 
                                    value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} 
                                    className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-400" 
                                    placeholder="e.g. Science Fair"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-violet-600 uppercase mb-2 block">Date & Time</label>
                                <input required 
                                    type="datetime-local" 
                                    value={formData.dateTime} 
                                    onChange={e => setFormData({...formData, dateTime: e.target.value})} 
                                    className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-400" 
                                />
                            </div>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-violet-600 uppercase mb-2 block">Description</label>
                            <textarea required 
                                value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} 
                                className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-400 h-24"
                                placeholder="Details about the event..."
                            />
                        </div>

                        <div className="flex justify-end pt-2">
                            <button 
                                type="submit" 
                                disabled={saving}
                                className="bg-green-500 text-white px-8 py-3 rounded-xl hover:bg-green-600 shadow-md font-bold flex items-center gap-2 transition-all disabled:opacity-50"
                            >
                                {saving ? <RefreshCw className="animate-spin" size={20}/> : <><Check size={20} /> Save Event</>}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* --- CARDS GRID --- */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {paginatedData.map(event => (
                    <div key={event.id} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition group">
                        <div className="flex justify-between items-start mb-4">
                            <div className="bg-violet-50 text-violet-600 p-3 rounded-2xl">
                                <Calendar size={24} />
                            </div>
                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => handleEdit(event)} className="text-gray-400 hover:text-blue-500 p-2 hover:bg-blue-50 rounded-lg">
                                    <Pencil size={18} />
                                </button>
                                <button onClick={() => handleDelete(event.id)} className="text-gray-400 hover:text-red-500 p-2 hover:bg-red-50 rounded-lg">
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 mb-2">{event.title}</h3>
                        <p className="text-gray-500 text-sm mb-4 line-clamp-2 h-10">{event.description}</p>
                        
                        <div className="pt-4 border-t border-gray-50 flex items-center gap-2 text-violet-600">
                            <Clock size={16} />
                            <span className="font-mono font-bold text-sm">
                                {formatDate(event.dateTime)}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* --- PAGINATION FOOTER --- */}
            {totalPages > 1 && (
                <div className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center justify-between shadow-sm">
                    <p className="text-sm text-gray-500 font-medium ml-2">
                        Page <span className="font-bold text-gray-800">{currentPage + 1}</span> of {totalPages}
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
            )}
        </Layout>
    );
};

export default Admin_Events;