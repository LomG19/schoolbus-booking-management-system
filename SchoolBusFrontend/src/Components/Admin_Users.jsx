import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import Layout from './Layout';
import { Users, Search, ChevronLeft, ChevronRight, GraduationCap, Phone, Hash, User, Mail } from 'lucide-react'; // ✅ Imported Mail

const Admin_Users = () => {
    // --- STATE ---
    const [allUsers, setAllUsers] = useState([]); 
    const [loading, setLoading] = useState(true);
    
    // 📄 PAGINATION STATE
    const [currentPage, setCurrentPage] = useState(0);
    const pageSize = 8; 

    // Search State
    const [searchTerm, setSearchTerm] = useState("");

    // --- FETCH DATA ---
    const fetchData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            const config = { headers: { Authorization: `Bearer ${token}` } };
            
            // Fetch ALL users
            const res = await axios.get(`http://localhost:8082/api/users?size=2000`, config);
            const list = res.data.content || res.data || [];
            setAllUsers(list);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load students");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    // --- DATA PROCESSING (Filter & Paginate) ---
    const processedData = useMemo(() => {
        // 1. FILTER: Keep ONLY Students
        let students = allUsers.filter(u => 
            u.role === 'Student' || 
            (u.roles && u.roles.some(r => r.name === 'ROLE_STUDENT'))
        );

        // 2. SEARCH: Apply search term
        if (searchTerm) {
            const lowerTerm = searchTerm.toLowerCase();
            students = students.filter(u => 
                (u.fullname && u.fullname.toLowerCase().includes(lowerTerm)) ||
                (u.username && u.username.toLowerCase().includes(lowerTerm)) ||
                (u.email && u.email.toLowerCase().includes(lowerTerm)) || // ✅ Search by Email
                (u.regnumber && String(u.regnumber).includes(lowerTerm))
            );
        }

        return students;
    }, [allUsers, searchTerm]);

    // 3. PAGINATE
    const totalPages = Math.ceil(processedData.length / pageSize);
    const currentData = processedData.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

    useEffect(() => { setCurrentPage(0); }, [searchTerm]);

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
                        <GraduationCap className="text-violet-600" size={32} /> 
                        Student Directory
                    </h1>
                    <p className="text-gray-500 mt-2">View registered students.</p>
                </div>
                
                <div className="w-full md:w-auto">
                    <div className="relative w-full md:w-72">
                        <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                        <input 
                            type="text" 
                            placeholder="Search by Name, Email, Reg No..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white shadow-sm"
                        />
                    </div>
                </div>
            </div>

            {/* TABLE */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap">
                        <thead className="bg-violet-600">
                            <tr className="text-gray-100 text-xs uppercase font-bold tracking-wider border-b border-gray-100">
                                <th className="p-6">Full Name</th>
                                <th className="p-6">Username</th>
                                <th className="p-6">Email Address</th> {/* ✅ New Header */}
                                <th className="p-6">Reg Number</th>
                                <th className="p-6">Contact</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm">
                            {currentData.length > 0 ? (
                                currentData.map(student => (
                                    <tr key={student.id} className="hover:bg-violet-50/50 transition-colors">
                                        
                                        {/* 1. Full Name */}
                                        <td className="p-6">
                                            <p className="font-bold text-gray-800 text-base">{student.fullname || "Unknown"}</p>
                                        </td>

                                        {/* 2. Username */}
                                        <td className="p-6">
                                            <div className="flex items-center gap-2 text-gray-600">
                                                <User size={16} className="text-gray-400"/>
                                                <span>@{student.username}</span>
                                            </div>
                                        </td>

                                        {/* 3. ✅ EMAIL COLUMN (New) */}
                                        <td className="p-6">
                                            <div className="flex items-center gap-2 text-gray-600">
                                                <Mail size={16} className="text-gray-400"/>
                                                <span className="text-gray-700">{student.email || "N/A"}</span>
                                            </div>
                                        </td>

                                        {/* 4. Reg Number */}
                                        <td className="p-6">
                                            <div className="flex items-center gap-2 text-gray-600">
                                                <Hash size={16} className="text-gray-400"/>
                                                <span className="font-mono font-medium">{student.regnumber || "N/A"}</span>
                                            </div>
                                        </td>

                                        {/* 5. Phone */}
                                        <td className="p-6">
                                            <div className="flex items-center gap-2 text-gray-600">
                                                <Phone size={16} className="text-gray-400"/>
                                                <span>{student.phoneNum || student.phoneNumber || "No Phone"}</span>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="p-12 text-center text-gray-400">
                                        {searchTerm ? "No students match your search." : (loading ? "Loading directory..." : "No students found.")}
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

export default Admin_Users;