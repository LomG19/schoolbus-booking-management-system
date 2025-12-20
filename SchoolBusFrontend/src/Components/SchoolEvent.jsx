import React, { useState, useEffect, useContext } from 'react'; // Change 1: Added useContext
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Calendar, Clock, ArrowLeft, Ticket, CheckCircle, Loader } from 'lucide-react';
import Layout, { SearchContext } from './Layout'; // Already imported correctly

const SchoolEvent = () => {
    const navigate = useNavigate();

    // Change 2: Listen to the Global Search "Brain"
    const { searchTerm } = useContext(SearchContext) || { searchTerm: "" };

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [joinedEventIds, setJoinedEventIds] = useState(new Set());
    const [joiningId, setJoiningId] = useState(null);

    // --- FETCH EVENTS ---
    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const token = localStorage.getItem("token");
                const res = await axios.get('http://localhost:8082/api/events', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setEvents(res.data);
            } catch (error) {
                console.error("Error fetching events:", error);
                toast.error("Failed to load events.");
            } finally {
                setLoading(false);
            }
        };
        fetchEvents();
    }, []);

    // Change 3: Create the Filtered List based on Search Term
    const filteredEvents = events.filter(event => {
        if (!searchTerm) return true;
        const lowerTerm = searchTerm.toLowerCase();
        return event.title.toLowerCase().includes(lowerTerm) || 
               event.description.toLowerCase().includes(lowerTerm);
    });

    // --- JOIN EVENT ---
    const handleJoin = async (eventId) => {
        const token = localStorage.getItem("token");
        const userId = Number(localStorage.getItem("userId"));

        if (!token || !userId) {
            toast.error("Please log in again.");
            return;
        }

        setJoiningId(eventId);

        try {
            await axios.post(
                `http://localhost:8082/api/events/${eventId}/join/${userId}`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );

            toast.success("Joined Successfully! 🎉");
            setJoinedEventIds(prev => new Set(prev).add(eventId));

        } catch (error) {
            if (error.response && error.response.status === 400) {
                toast.info("You already joined this event.");
                setJoinedEventIds(prev => new Set(prev).add(eventId));
            } else {
                toast.error("Could not join event.");
            }
        } finally {
            setJoiningId(null);
        }
    };

    const formatDateTime = (dateString) => {
        if (!dateString) return { date: 'TBA', time: 'TBA' };
        const dateObj = new Date(dateString);
        return {
            date: dateObj.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            }),
            time: dateObj.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit'
            })
        };
    };

    return (
        <Layout>
            <div className="max-w-2xl mx-auto">
                <button
                    onClick={() => navigate('/Student_Dashboard')}
                    className="flex items-center text-gray-500 hover:text-violet-600 mb-6 transition-colors"
                >
                    <ArrowLeft size={20} className="mr-2" />
                    Back to Dashboard
                </button>

                <div className="mb-8 pl-2">
                    <h2 className="text-3xl font-bold text-gray-800">School Events</h2>
                    <p className="text-gray-500 mt-2">
                        Discover and join upcoming school activities.
                    </p>
                </div>

                {loading && (
                    <div className="flex justify-center py-10">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-violet-600"></div>
                    </div>
                )}

                <div className="space-y-6">
                    {/* Change 4: Use 'filteredEvents' here instead of 'events' */}
                    {filteredEvents.map(event => {
                        const { date, time } = formatDateTime(event.dateTime);
                        const isJoined = joinedEventIds.has(event.id);
                        const isSpinning = joiningId === event.id;

                        return (
                            <div
                                key={event.id}
                                className="bg-white/60 backdrop-blur-xl border border-white/50 rounded-3xl p-8 shadow-sm transition-all hover:shadow-md hover:scale-[1.01]"
                            >
                                <div className="flex justify-between items-start mb-6">
                                    <div>
                                        <h3 className="text-2xl font-bold text-gray-800">
                                            {event.title}
                                        </h3>
                                        <div className="flex items-center gap-4 mt-2 text-sm font-bold text-gray-500">
                                            <div className="flex items-center gap-1 text-violet-600 bg-violet-50 px-3 py-1 rounded-lg">
                                                <Calendar size={16} /> {date}
                                            </div>
                                            <div className="flex items-center gap-1 text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg">
                                                <Clock size={16} /> {time}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-fuchsia-100 text-fuchsia-600 p-3 rounded-2xl">
                                        <Ticket size={24} />
                                    </div>
                                </div>

                                <div className="bg-white/50 border border-gray-200 rounded-xl p-4 mb-6 text-gray-600 leading-relaxed">
                                    {event.description}
                                </div>

                                <button
                                    onClick={() => handleJoin(event.id)}
                                    disabled={isJoined || isSpinning}
                                    className={`
                                        w-full font-bold py-4 rounded-xl shadow-lg flex items-center justify-center gap-2 transition-transform
                                        ${isJoined
                                            ? 'bg-green-500 text-white cursor-default'
                                            : 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:scale-[1.01] text-white'}
                                        ${isSpinning ? 'opacity-70 cursor-wait' : ''}
                                    `}
                                >
                                    {isSpinning ? (
                                        <>
                                            <Loader className="animate-spin" size={20} />
                                            Joining...
                                        </>
                                    ) : isJoined ? (
                                        <>
                                            <CheckCircle size={20} />
                                            You are going!
                                        </>
                                    ) : (
                                        <>
                                            <Ticket size={20} />
                                            Join Event
                                        </>
                                    )}
                                </button>
                            </div>
                        );
                    })}

                    {/* Change 5: Check 'filteredEvents.length' for empty state */}
                    {!loading && filteredEvents.length === 0 && (
                        <div className="text-center text-gray-400 py-10 bg-white/60 rounded-3xl border border-white/50">
                            <p>
                                {searchTerm 
                                    ? `No events match "${searchTerm}"` 
                                    : "No upcoming events found."}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default SchoolEvent;