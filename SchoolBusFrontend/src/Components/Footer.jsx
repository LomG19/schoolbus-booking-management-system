import React from 'react';
import { Heart } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="bg-white border-t border-gray-100 py-6 mt-auto">
            <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
                
                {/* Copyright */}
                <div className="text-gray-500 text-sm font-medium">
                    &copy; {new Date().getFullYear()} School Bus Booking System.
                </div>

                {/* Credits */}
                <div className="flex items-center gap-1 text-sm text-gray-400">
                    <span>Built with</span>
                    <Heart size={16} className="text-red-400 fill-red-400" />
                    <span>for the Final Exam</span>
                </div>

                {/* Links (Optional) */}
                <div className="flex gap-6 text-sm text-gray-500 font-medium">
                    <span className="cursor-pointer hover:text-violet-600 transition">Privacy</span>
                    <span className="cursor-pointer hover:text-violet-600 transition">Terms</span>
                    <span className="cursor-pointer hover:text-violet-600 transition">Support</span>
                </div>
            </div>
        </footer>
    );
};

export default Footer;