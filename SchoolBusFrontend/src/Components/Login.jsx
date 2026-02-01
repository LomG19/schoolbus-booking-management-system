import React, { useState, useReducer, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from 'react-toastify';
import axios from 'axios';
import { Eye, EyeOff, ArrowLeft, KeyRound } from 'lucide-react';

// --- 1. REDUCER FOR 6-BOX LOGIC ---
function clampIndex(index) {
    if (index > 6) return 6;
    if (index < 0) return 0;
    return index;
}

function reducer(state, action) {
    switch (action.type) {
        case "INPUT":
            return {
                ...state,
                inputValues: [
                    ...state.inputValues.slice(0, action.payload.index),
                    action.payload.value,
                    ...state.inputValues.slice(action.payload.index + 1)
                ],
                focusedIndex: clampIndex(state.focusedIndex + 1)
            };
        case "BACK":
            return { ...state, focusedIndex: clampIndex(state.focusedIndex - 1) };
        case "PASTE":
            return {
                ...state,
                inputValues: state.inputValues.map((_, index) => action.payload.pastedValue[index] || "")
            };
        case "FOCUS":
            return { ...state, focusedIndex: action.payload.focusedIndex };
        case "RESET":
             return { inputValues: Array(6).fill(""), focusedIndex: 0 };
        default:
            throw new Error("unknown action");
    }
}

const initialState = {
    inputValues: Array(6).fill(""),
    focusedIndex: 0
};

// --- 2. MAIN COMPONENT ---
function Login({ setLogin }) {
    const navigate = useNavigate();
    const [view, setView] = useState('login');
    
    // Existing States
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    // const [resetCode, setResetCode] = useState(""); // REMOVED: Replaced by reducer
    const [newPassword, setNewPassword] = useState("");
    const [loading, setLoading] = useState(false);
    
    const [regData, setRegData] = useState({
            fullname: "", username: "", email: "", phone_num: "", 
            role: "Student", regnumber: "", password: "", confirmPassword: ""
    });

    // --- NEW: OTP REDUCER HOOK ---
    const [{ inputValues, focusedIndex }, dispatch] = useReducer(reducer, initialState);

    const handleChange = (e) => setRegData({ ...regData, [e.target.name]: e.target.value });

    // --- OTP HANDLERS ---
    function handleOtpInput(index, value) { dispatch({ type: "INPUT", payload: { index, value } }); }
    function handleOtpBack() { dispatch({ type: "BACK" }); }
    function handleOtpPaste(pastedValue) { dispatch({ type: "PASTE", payload: { pastedValue } }); }
    function handleOtpFocus(focusedIndex) { dispatch({ type: "FOCUS", payload: { focusedIndex } }); }

    const handleLogin = async (e) => {
        e.preventDefault();
        if(!username || !password) return toast.error("Please fill in all fields");

        try {
                const response = await axios.post("http://localhost:8082/api/users/login", { username, password });
                const { token, role, id } = response.data;

                localStorage.setItem("token", token);
                localStorage.setItem("role", role);
                localStorage.setItem("username", username);
                localStorage.setItem("userId", id); 

                toast.success(`Welcome back! `);
                setLogin(true);
                navigate(role === "Admin" || role === "ROLE_Admin" ? '/Admin_Dashboard' : '/Student_Dashboard');

        } catch (error) {
                console.error("Login error:", error);
                toast.error("Invalid Username or Password");
        }
    };

    const handleRegister = async () => {
            if(!regData.fullname || !regData.username || !regData.email || !regData.password) return toast.warning("Fill required fields");
            if(regData.password !== regData.confirmPassword) return toast.error("Passwords mismatch! ❌");

            const phoneRegex = /^07[0-9]{8}$/;
            if (!phoneRegex.test(regData.phone_num)) {
                    return toast.error("Phone must be 10 digits and start with 07");
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(regData.email)) {
                    return toast.error("Please enter a valid email address");
            }

            const payload = {
                    fullname: regData.fullname, username: regData.username, email: regData.email,
                    password: regData.password, phoneNum: regData.phone_num, role: regData.role,
                    regnumber: regData.role === 'Student' ? parseInt(regData.regnumber) : 0, location: null 
            };

            try {
                    await axios.post("http://localhost:8082/api/users/register", payload);
                    toast.success("Account Created! Please Log In.");
                    setView('login'); 
            } catch (error) {
                console.error(error);
                    toast.error("Registration Failed. Username or Email might be taken.");
            }
    };

    const handleRequestCode = async () => {
            if(!email) return toast.warning("Enter your email address");
            setLoading(true);
            try {
                    await axios.post(`http://localhost:8082/api/users/forgot-password?email=${email}`);
                    toast.success("Code sent! Check your Email."); 
                    dispatch({ type: "RESET" }); // Clear boxes before showing them
                    setView('reset');
            } catch (error) {
                console.error(error);
                    toast.error("Email not found.");
            } finally { setLoading(false); }
    };

    const handleResetPassword = async () => {
            // UPDATED: Get code from the 6 boxes
            const code = inputValues.join("");
            
            if(code.length < 6 || !newPassword) return toast.warning("Enter code and new password");
            
            setLoading(true);
            try {
                    await axios.post("http://localhost:8082/api/users/reset-password", {
                            email, token: code, newPassword
                    });
                    toast.success("Password Reset! Please Login.");
                    setView('login');
            } catch (error) {
                console.error(error);
                    toast.error("Invalid Code.");
            } finally { setLoading(false); }
    };

    return (
        <div className="relative min-h-screen w-full flex items-center justify-center bg-gray-50 overflow-hidden font-sans">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
                    <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-orange-200 rounded-full mix-blend-multiply filter blur-3xl opacity-60 animate-drift"></div>
                    <div className="absolute top-[20%] right-[-10%] w-[400px] h-[400px] bg-violet-200 rounded-full mix-blend-multiply filter blur-3xl opacity-60 animate-drift-slow"></div>
                    <div className="absolute bottom-[-10%] left-[20%] w-[600px] h-[600px] bg-teal-100 rounded-full mix-blend-multiply filter blur-3xl opacity-60 animate-drift"></div>
            </div>

            <div className="relative z-10 bg-white/40 backdrop-blur-xl border border-white/50 p-10 rounded-[40px] shadow-[0_8px_32px_0_rgba(31,38,135,0.1)] w-full max-w-md transition-all duration-300">
                <div className="text-center mb-8">
                     <div className="w-16 h-16 bg-gradient-to-tr from-violet-500 to-orange-400 rounded-2xl mx-auto mb-6 shadow-lg flex items-center justify-center text-white text-2xl font-bold">
                         {view === 'login' ? 'S' : view === 'register' ? 'S' : <KeyRound />}
                     </div>
                     <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">
                         {view === 'login' && "School Bus Booking."} {view === 'register' && "Join Us."}
                         {view === 'forgot' && "Recovery."} {view === 'reset' && "New Password."}
                     </h1>
                </div>

                <div className="space-y-4">
                        {view === 'login' && (
                                <>
                                        <div className="space-y-2">
                                                <label className="text-sm font-bold text-gray-600 ml-2">Username</label>
                                                <input value={username} onChange={(e) => setUsername(e.target.value)} type="text" className="w-full bg-white/60 border border-gray-100 rounded-2xl px-5 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-violet-400" placeholder="Enter username" />
                                        </div>
                                        <div className="space-y-2">
                                                <label className="text-sm font-bold text-gray-600 ml-2">Password</label>
                                                <div className="relative">
                                                        <input value={password} onChange={(e) => setPassword(e.target.value)} type={showPassword ? "text" : "password"} className="w-full bg-white/60 border border-gray-100 rounded-2xl px-5 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-violet-400" placeholder="*******" />
                                                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-5 text-gray-500 hover:text-violet-600">{showPassword ? <EyeOff size={20}/> : <Eye size={20}/>}</button>
                                                </div>
                                        </div>
                                        <button onClick={handleLogin} className="w-full bg-gradient-to-r from-violet-600 to-orange-400 text-white font-bold py-4 rounded-2xl shadow-lg hover:shadow-orange-200 hover:scale-[1.02] transition-all">Log In</button>
                                        <div className="mt-6 flex flex-col items-center gap-2">
                                                <button onClick={() => setView('forgot')} className="w-full text-center text-sm font-semibold text-gray-500 hover:text-violet-600 mt-2">Forgot Password?</button>
                                                <button onClick={() => setView('register')} className="text-sm font-semibold text-gray-500 hover:text-orange-500">New here? Create Account</button>
                                        </div>
                                </>
                        )}
                        {view === 'register' && (
                                <>
                                        <input name="fullname" onChange={handleChange} type="text" placeholder="Full Name" className="w-full bg-white/50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-violet-400" />
                                        <input name="username" onChange={handleChange} type="text" placeholder="Username" className="w-full bg-white/50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-violet-400" />
                                        <input name="email" onChange={handleChange} type="email" placeholder="Email Address" className="w-full bg-white/50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-violet-400" />
                                        <div className="flex gap-3">
                                                <input name="phone_num" onChange={handleChange} type="text" placeholder="Phone" className="w-full bg-white/50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-violet-400" />
                                                {regData.role === 'Student' && <input name="regnumber" onChange={handleChange} type="number" placeholder="Reg No" className="w-full bg-white/50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-violet-400" />}
                                        </div>
                                        <select name="role" onChange={handleChange} className="w-full bg-white/50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-violet-400"><option value="Student">Student</option><option value="Admin">Admin</option></select>
                                        <input name="password" onChange={handleChange} type="password" placeholder="Password" className="w-full bg-white/50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-violet-400" />
                                        <input name="confirmPassword" onChange={handleChange} type="password" placeholder="Confirm Password" className="w-full bg-white/50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-violet-400" />
                                        <button onClick={handleRegister} className="w-full bg-gradient-to-r from-violet-600 to-orange-400 text-white font-bold py-4 rounded-2xl shadow-lg hover:shadow-orange-200 hover:scale-[1.02] transition-all">Create Account</button>
                                        <button onClick={() => setView('login')} className="w-full text-center text-sm font-semibold text-gray-500 hover:text-violet-600 mt-2">Already have an account? Sign In</button>
                                </>
                        )}
                        {view === 'forgot' && (
                                <>
                                        <p className="text-gray-500 text-sm text-center mb-2">Enter your email address to receive a reset code.</p>
                                        <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Enter Email Address" className="w-full bg-white/60 border border-gray-100 rounded-2xl px-5 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-violet-400" />
                                        <button onClick={handleRequestCode} disabled={loading} className="w-full bg-violet-600 text-white font-bold py-4 rounded-2xl shadow-lg hover:bg-violet-700 transition-all">{loading ? "Sending..." : "Send Recovery Code"}</button>
                                        <button onClick={() => setView('login')} className="w-full flex justify-center items-center gap-2 text-sm font-bold text-gray-400 hover:text-gray-600 mt-4"><ArrowLeft size={16}/> Back to Login</button>
                                </>
                        )}
                        {view === 'reset' && (
                                <>
                                        <p className="text-gray-500 text-sm text-center mb-2">Check your Email for the 6-digit code.</p>
                                        
                                        {/* --- MODIFIED: 6 BOXES INSTEAD OF 1 INPUT --- */}
                                        <div className="flex justify-between gap-1 mb-4">
                                            {inputValues.map((val, idx) => (
                                                <OTPBox 
                                                    key={idx} index={idx} value={val} 
                                                    onChange={handleOtpInput} onBackspace={handleOtpBack} 
                                                    onPaste={handleOtpPaste} onFocus={handleOtpFocus} 
                                                    isFocused={idx === focusedIndex} 
                                                />
                                            ))}
                                        </div>

                                        <input value={newPassword} onChange={(e) => setNewPassword(e.target.value)} type="password" placeholder="New Password" className="w-full bg-white/60 border border-gray-100 rounded-2xl px-5 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-violet-400" />
                                        <button onClick={handleResetPassword} disabled={loading} className="w-full bg-green-500 text-white font-bold py-4 rounded-2xl shadow-lg hover:bg-green-600 transition-all">{loading ? "Updating..." : "Set New Password"}</button>
                                        <button onClick={() => setView('login')} className="w-full text-center text-sm font-bold text-gray-400 hover:text-gray-600 mt-4">Cancel</button>
                                </>
                        )}
                </div>
            </div>
        </div>
    );
}

// --- 3. OTP SUB-COMPONENT ---
function OTPBox({ index, value, onChange, onPaste, onBackspace, isFocused, onFocus }) {
    const ref = useRef();
    useEffect(() => {
        if (ref.current && isFocused) ref.current.focus();
    }, [isFocused]);

    function handleChange(e) { onChange(index, e.target.value); }
    function handlePaste(e) { onPaste(e.clipboardData.getData("text")); }
    function handleKeyDown(e) { if (e.key === "Backspace") onBackspace(); }
    function handleFocus(e) { e.target.setSelectionRange(0, 1); onFocus(index); }

    return (
        <input
            ref={ref}
            type="text"
            value={value}
            onChange={handleChange}
            onPaste={handlePaste}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
            maxLength="1"
            className="w-12 h-14 bg-white/80 border-2 border-gray-200 rounded-xl text-center text-xl font-bold focus:border-violet-500 focus:outline-none focus:ring-4 focus:ring-violet-100 transition-all"
        />
    );
}

export default Login;