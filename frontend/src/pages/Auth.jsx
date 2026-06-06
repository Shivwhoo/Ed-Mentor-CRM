import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Mail, Lock, User, Phone, Briefcase, Eye, EyeOff } from 'lucide-react';

const Auth = () => {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'sales',
    phone: '',
    department: '',
    employeeId: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    let success = false;
    
    if (isRegister) {
      success = await register(formData);
    } else {
      success = await login(formData.email, formData.password);
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen w-screen flex bg-slate-950 font-sans">
      {/* Brand panel (Left Side) */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 border-r border-slate-800 p-12 flex-col justify-between select-none">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <BookOpen size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white font-display">EdMentor</h1>
            <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase -mt-1">CRM Platform</p>
          </div>
        </div>

        <div className="my-auto max-w-md">
          <h2 className="text-4xl font-extrabold text-white leading-tight font-display mb-6">
            Internal Operations Hub for Career Mentorship.
          </h2>
          <p className="text-slate-400 leading-relaxed text-sm">
            Track student learning metrics, run bulk email campaigns, move leads on the interactive Kanban pipeline, and resolve student support tickets — all inside one unified system.
          </p>
          <div className="grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-slate-850">
            {[
              { title: 'Full Funnel Leads', desc: 'Capture & assign instantly' },
              { title: 'Pipeline Kanban', desc: 'Drag-and-drop conversion' },
              { title: 'Support Helpdesk', desc: 'SLA priority tickets' },
              { title: 'Bulk Emailer', desc: 'Segment & target cohorts' }
            ].map((f, i) => (
              <div key={i} className="flex flex-col">
                <span className="text-xs font-semibold text-white font-display">{f.title}</span>
                <span className="text-[11px] text-slate-400 mt-0.5">{f.desc}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="text-slate-500 text-xs font-medium">
          © {new Date().getFullYear()} EdMentor Inc. All rights reserved.
        </div>
      </div>

      {/* Form panel (Right Side) */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-slate-950 text-slate-100">
        <div className="w-full max-w-[420px] flex flex-col gap-6">
          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-extrabold font-display tracking-tight text-white mb-2">
              {isRegister ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p className="text-slate-400 text-sm">
              {isRegister ? 'Get started by creating your employee account' : 'Enter your credentials to access the workspace'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {isRegister && (
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-300">Full Name</label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    placeholder="John Doe"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-sm focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10 text-white"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-300">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  placeholder="name@edmentor.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-sm focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10 text-white"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-300">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-sm focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10 text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 focus:outline-none"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {isRegister && (
              <>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-300">Phone Number</label>
                  <div className="relative">
                    <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="+91 99887 76655"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-sm focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-300">Department</label>
                    <input
                      type="text"
                      name="department"
                      value={formData.department}
                      onChange={handleInputChange}
                      placeholder="Sales, Support"
                      className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-sm focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10 text-white"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-300">Employee ID</label>
                    <input
                      type="text"
                      name="employeeId"
                      value={formData.employeeId}
                      onChange={handleInputChange}
                      placeholder="EM-SAL-12"
                      className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-sm focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10 text-white"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-300">User Role</label>
                  <div className="relative">
                    <Briefcase size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <select
                      name="role"
                      value={formData.role}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-sm focus:outline-none focus:border-blue-600 text-white appearance-none cursor-pointer"
                    >
                      <option value="admin">Admin</option>
                      <option value="sales">Sales Representative</option>
                      <option value="support">Support Engineer</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold py-3 rounded-lg mt-3 shadow-lg shadow-blue-500/10 active:scale-[0.98] transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing...' : isRegister ? 'Register Employee Account' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="text-center text-xs text-slate-400 mt-2">
            {isRegister ? 'Already have an employee account?' : "Don't have an account?"}{' '}
            <button
              onClick={() => setIsRegister(!isRegister)}
              className="text-blue-500 hover:text-blue-400 font-semibold focus:outline-none ml-1 bg-transparent border-none cursor-pointer"
            >
              {isRegister ? 'Sign In' : 'Register Here'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
