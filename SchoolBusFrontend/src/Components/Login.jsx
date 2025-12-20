import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from 'react-toastify';
import axios from 'axios';
import { Eye, EyeOff, ArrowLeft, KeyRound } from 'lucide-react';

function Login({ setLogin }) {
  const navigate = useNavigate();
  const [view, setView] = useState('login');

  // STATES
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  
  const [regData, setRegData] = useState({
      fullname: "", username: "", email: "", phone_num: "", 
      role: "Student", regnumber: "", password: "", confirmPassword: ""
  });

  const handleChange = (e) => setRegData({ ...regData, [e.target.name]: e.target.value });

  // 1. LOGIN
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

        toast.success(`Welcome back! ✨`);
        setLogin(true);
        navigate(role === "Admin" || role === "ROLE_Admin" ? '/Admin_Dashboard' : '/Student_Dashboard');

    } catch (error) {
        console.error("Login error:", error);
        toast.error("Invalid Username or Password");
    }
  };

  // 2. REGISTER (With Validations)
  const handleRegister = async () => {
      // Basic Empty Check
      if(!regData.fullname || !regData.username || !regData.email || !regData.password) return toast.warning("Fill required fields");
      
      // Password Match Check
      if(regData.password !== regData.confirmPassword) return toast.error("Passwords mismatch! ❌");

      // ✅ 1. RWANDA PHONE VALIDATION (Starts with 07, 10 digits total)
      const phoneRegex = /^07[0-9]{8}$/;
      if (!phoneRegex.test(regData.phone_num)) {
          return toast.error("Phone must be 10 digits and start with 07");
      }

      // ✅ 2. EMAIL VALIDATION (Must have @ and .)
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

  // 3. FORGOT PASSWORD
  const handleRequestCode = async () => {
      if(!email) return toast.warning("Enter your email address");
      setLoading(true);
      try {
          await axios.post(`http://localhost:8082/api/users/forgot-password?email=${email}`);
          toast.success("Code sent! Check your Email."); 
          setView('reset');
      } catch (error) {
        console.error(error);
          toast.error("Email not found.");
      } finally { setLoading(false); }
  };

  // 4. RESET PASSWORD
  const handleResetPassword = async () => {
      if(!resetCode || !newPassword) return toast.warning("Enter code and new password");
      setLoading(true);
      try {
          await axios.post("http://localhost:8082/api/users/reset-password", {
              email, token: resetCode, newPassword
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
             {view === 'login' ? 'A' : view === 'register' ? 'J' : <KeyRound />}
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
                        <button onClick={() => setView('forgot')} className="text-sm font-bold text-violet-600 hover:underline">Forgot Password?</button>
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
                    <button onClick={handleRegister} className="w-full mt-2 bg-gray-900 hover:bg-black text-white font-bold py-4 rounded-xl shadow-xl hover:scale-[1.01]">Create Account</button>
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
                    <input value={resetCode} onChange={(e) => setResetCode(e.target.value)} type="text" placeholder="6-Digit Code" className="w-full bg-white/60 border border-gray-100 rounded-2xl px-5 py-4 text-center font-mono text-xl tracking-widest focus:outline-none focus:ring-2 focus:ring-violet-400" maxLength={6} />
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

export default Login;