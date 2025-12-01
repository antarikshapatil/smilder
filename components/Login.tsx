
import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { User, Role } from '../types';
import { Lock, ArrowRight, Info, Briefcase, User as UserIcon, Building2, CheckCircle, ArrowLeft } from 'lucide-react';
import { SmildersLogo } from './SmildersLogo';

interface LoginProps {
  onLogin: (user: User) => void;
}

type AuthStep = 'SELECT_ROLE' | 'OWNER_AUTH' | 'EMPLOYEE_CID' | 'EMPLOYEE_AUTH';
type AuthMode = 'LOGIN' | 'REGISTER';

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [step, setStep] = useState<AuthStep>('SELECT_ROLE');
  const [mode, setMode] = useState<AuthMode>('LOGIN');

  // Login Form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  // Registration Form
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regTitle, setRegTitle] = useState('');
  const [regCompany, setRegCompany] = useState('');
  const [generatedCID, setGeneratedCID] = useState('');
  const [inputCID, setInputCID] = useState('');
  const [validCompany, setValidCompany] = useState<{name: string, id: string} | null>(null);

  useEffect(() => {
      const savedEmail = localStorage.getItem('smilders_remember_email');
      if (savedEmail) {
          setEmail(savedEmail);
      }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const users = db.getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

    if (user) {
      if (user.status === 'PENDING') {
          setError('Account awaiting approval from Administration.');
      } else if (user.status === 'REJECTED') {
          setError('Access denied by Administrator.');
      } else {
          localStorage.setItem('smilders_remember_email', email);
          onLogin(user);
      }
    } else {
      setError('Invalid credentials. Please check email and password.');
    }
  };

  const handleVerifyCID = (e: React.FormEvent) => {
      e.preventDefault();
      const company = db.getCompanyById(inputCID.trim());
      if(company) {
          setValidCompany(company);
          setStep('EMPLOYEE_AUTH');
          setMode('REGISTER');
          setError('');
      } else {
          setError('Invalid Company ID (CID). Please check with your employer.');
      }
  };

  const handleOwnerRegister = (e: React.FormEvent) => {
      e.preventDefault();
      if(!regName || !regEmail || !regPassword || !regCompany) return;
      
      const ownerId = `u${Date.now()}`;
      const newCompany = db.registerCompany(regCompany, ownerId);
      
      const newUser: User = {
          id: ownerId,
          name: regName,
          email: regEmail,
          phoneNumber: regPhone,
          password: regPassword,
          role: 'OWNER',
          jobTitle: regTitle || 'Business Owner',
          avatar: `https://ui-avatars.com/api/?name=${regName}&background=F59E0B&color=fff`,
          status: 'ACTIVE', // Owners are auto-active
          companyId: newCompany.id
      };
      
      db.saveUser(newUser);
      setGeneratedCID(newCompany.id);
      // Wait for user to acknowledge CID before login
  };

  const handleEmployeeRegister = (e: React.FormEvent) => {
      e.preventDefault();
      if(!regName || !regEmail || !regPassword) return;
      
      const newUser: User = {
          id: `u${Date.now()}`,
          name: regName,
          email: regEmail,
          phoneNumber: regPhone,
          password: regPassword,
          role: 'SITE_ENGINEER', // Default
          jobTitle: regTitle || 'Staff Member',
          avatar: `https://ui-avatars.com/api/?name=${regName}`,
          status: 'PENDING',
          companyId: validCompany?.id
      };
      
      db.saveUser(newUser);
      alert("Application submitted! Please wait for the Owner to approve your account.");
      setStep('SELECT_ROLE');
      setMode('LOGIN');
      setRegName(''); setRegEmail(''); setRegPassword('');
  };

  const resetForms = () => {
      setRegName(''); setRegEmail(''); setRegPhone(''); setRegPassword(''); setRegTitle(''); setRegCompany('');
      setError(''); setInputCID('');
  };

  const renderSelection = () => (
      <div className="space-y-6">
          <div className="text-center mb-8">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white font-mono">IDENTIFY YOUR ROLE</h2>
              <p className="text-sm text-slate-500 font-mono">Select your access level to proceed</p>
          </div>
          
          <button onClick={() => { setStep('OWNER_AUTH'); setMode('LOGIN'); }} className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 hover:border-amber-500 dark:hover:border-amber-500 rounded-xl p-6 flex items-center gap-4 transition-all group shadow-sm hover:shadow-md text-left">
              <div className="bg-amber-100 dark:bg-amber-900/30 p-4 rounded-full text-amber-600 dark:text-amber-500 group-hover:bg-amber-500 group-hover:text-white transition-colors">
                  <Briefcase className="w-8 h-8" />
              </div>
              <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white font-mono">Business Owner</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Register a new company or manage your enterprise.</p>
              </div>
          </button>

          <button onClick={() => { setStep('EMPLOYEE_CID'); setMode('LOGIN'); }} className="w-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 rounded-xl p-6 flex items-center gap-4 transition-all group shadow-sm hover:shadow-md text-left">
              <div className="bg-blue-100 dark:bg-blue-900/30 p-4 rounded-full text-blue-600 dark:text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                  <UserIcon className="w-8 h-8" />
              </div>
              <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white font-mono">Employee / Staff</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Join an existing team using your Company ID.</p>
              </div>
          </button>
      </div>
  );

  const renderOwnerAuth = () => {
      if (generatedCID) {
          return (
              <div className="text-center space-y-6 animate-in fade-in zoom-in">
                  <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center text-green-600 dark:text-green-400">
                      <CheckCircle className="w-8 h-8" />
                  </div>
                  <div>
                      <h3 className="text-2xl font-bold text-slate-900 dark:text-white font-mono">Company Registered!</h3>
                      <p className="text-slate-500">Your Enterprise is now active.</p>
                  </div>
                  <div className="bg-slate-100 dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
                      <p className="text-xs text-slate-500 font-bold uppercase mb-2">Your Company ID (CID)</p>
                      <div className="text-3xl font-bold font-mono text-amber-600 tracking-widest select-all">{generatedCID}</div>
                      <p className="text-xs text-slate-400 mt-2">Share this with your employees to let them join.</p>
                  </div>
                  <button onClick={() => {
                       const users = db.getUsers();
                       const me = users.find(u => u.email === regEmail);
                       if(me) onLogin(me);
                  }} className="w-full bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-900 py-3 rounded-lg font-bold">
                      Enter Dashboard
                  </button>
              </div>
          );
      }

      return (
          <div className="space-y-4">
              <div className="flex border-b border-slate-200 dark:border-slate-700 mb-4">
                  <button onClick={() => { setMode('LOGIN'); setError(''); }} className={`flex-1 pb-2 text-sm font-bold font-mono transition-colors ${mode === 'LOGIN' ? 'text-amber-600 border-b-2 border-amber-500' : 'text-slate-400'}`}>LOGIN</button>
                  <button onClick={() => { setMode('REGISTER'); setError(''); }} className={`flex-1 pb-2 text-sm font-bold font-mono transition-colors ${mode === 'REGISTER' ? 'text-amber-600 border-b-2 border-amber-500' : 'text-slate-400'}`}>REGISTER COMPANY</button>
              </div>

              {mode === 'LOGIN' ? (
                  <form onSubmit={handleLogin} className="space-y-4">
                    <input className="w-full p-3 border rounded-lg bg-slate-50 dark:bg-slate-900 dark:border-slate-600 dark:text-white text-sm" placeholder="Email Address" type="email" value={email} onChange={e => setEmail(e.target.value)} />
                    <input className="w-full p-3 border rounded-lg bg-slate-50 dark:bg-slate-900 dark:border-slate-600 dark:text-white text-sm" placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
                    {error && <div className="text-red-500 text-xs p-2 bg-red-50 dark:bg-red-900/20 rounded">{error}</div>}
                    <button type="submit" className="w-full bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-900 py-3 rounded-lg font-bold font-mono">ACCESS PORTAL</button>
                  </form>
              ) : (
                  <form onSubmit={handleOwnerRegister} className="space-y-3">
                     <input className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-900 dark:border-slate-600 dark:text-white text-sm" placeholder="Company / Enterprise Name" value={regCompany} onChange={e => setRegCompany(e.target.value)} required />
                     <div className="h-px bg-slate-200 dark:bg-slate-700 my-2"></div>
                     <input className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-900 dark:border-slate-600 dark:text-white text-sm" placeholder="Owner Full Name" value={regName} onChange={e => setRegName(e.target.value)} required />
                     <input className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-900 dark:border-slate-600 dark:text-white text-sm" placeholder="Job Title (e.g. CEO)" value={regTitle} onChange={e => setRegTitle(e.target.value)} required />
                     <input className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-900 dark:border-slate-600 dark:text-white text-sm" placeholder="Official Email" type="email" value={regEmail} onChange={e => setRegEmail(e.target.value)} required />
                     <input className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-900 dark:border-slate-600 dark:text-white text-sm" placeholder="Phone Number" value={regPhone} onChange={e => setRegPhone(e.target.value)} />
                     <input className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-900 dark:border-slate-600 dark:text-white text-sm" placeholder="Password" type="password" value={regPassword} onChange={e => setRegPassword(e.target.value)} required />
                     <button type="submit" className="w-full bg-amber-500 text-slate-900 py-3 rounded-lg font-bold font-mono mt-2">CREATE ENTERPRISE</button>
                  </form>
              )}
          </div>
      );
  };

  const renderEmployeeFlow = () => {
      // Login is standard, Register requires CID check first
      if (mode === 'LOGIN') {
          return (
             <div className="space-y-4">
                 <div className="flex border-b border-slate-200 dark:border-slate-700 mb-4">
                    <button onClick={() => { setMode('LOGIN'); setError(''); }} className={`flex-1 pb-2 text-sm font-bold font-mono transition-colors text-amber-600 border-b-2 border-amber-500`}>LOGIN</button>
                    <button onClick={() => { setStep('EMPLOYEE_CID'); setMode('REGISTER'); setError(''); }} className={`flex-1 pb-2 text-sm font-bold font-mono transition-colors text-slate-400`}>JOIN COMPANY</button>
                 </div>
                 <form onSubmit={handleLogin} className="space-y-4">
                    <input className="w-full p-3 border rounded-lg bg-slate-50 dark:bg-slate-900 dark:border-slate-600 dark:text-white text-sm" placeholder="Email Address" type="email" value={email} onChange={e => setEmail(e.target.value)} />
                    <input className="w-full p-3 border rounded-lg bg-slate-50 dark:bg-slate-900 dark:border-slate-600 dark:text-white text-sm" placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
                    {error && <div className="text-red-500 text-xs p-2 bg-red-50 dark:bg-red-900/20 rounded">{error}</div>}
                    <button type="submit" className="w-full bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-900 py-3 rounded-lg font-bold font-mono">LOGIN</button>
                  </form>
             </div>
          );
      }

      // Registration Flow Step 1: CID Check
      if (step === 'EMPLOYEE_CID') {
          return (
              <div className="space-y-4">
                  <div className="flex border-b border-slate-200 dark:border-slate-700 mb-4">
                    <button onClick={() => { setStep('EMPLOYEE_AUTH'); setMode('LOGIN'); setError(''); }} className={`flex-1 pb-2 text-sm font-bold font-mono transition-colors text-slate-400`}>LOGIN</button>
                    <button className={`flex-1 pb-2 text-sm font-bold font-mono transition-colors text-amber-600 border-b-2 border-amber-500`}>JOIN COMPANY</button>
                 </div>
                 <div className="text-center mb-4">
                     <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                     <p className="text-sm text-slate-500">Enter the Company ID (CID) provided by your admin.</p>
                 </div>
                 <form onSubmit={handleVerifyCID} className="space-y-4">
                    <input className="w-full p-3 border-2 border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 dark:text-white text-center font-mono tracking-widest text-lg uppercase placeholder:normal-case placeholder:tracking-normal" placeholder="e.g. SMILD-2024" value={inputCID} onChange={e => setInputCID(e.target.value.toUpperCase())} required />
                    {error && <div className="text-red-500 text-xs p-2 bg-red-50 dark:bg-red-900/20 rounded text-center">{error}</div>}
                    <button type="submit" className="w-full bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-900 py-3 rounded-lg font-bold font-mono">VERIFY CID</button>
                 </form>
              </div>
          );
      }

      // Registration Flow Step 2: Details
      return (
          <div className="space-y-3">
             <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-3 rounded-lg flex items-center gap-2 mb-4">
                 <Building2 className="w-4 h-4 text-green-600 dark:text-green-400" />
                 <div className="text-xs">
                     <span className="text-green-600 dark:text-green-400">Joining: </span>
                     <span className="font-bold text-slate-800 dark:text-white">{validCompany?.name}</span>
                 </div>
             </div>
             <form onSubmit={handleEmployeeRegister} className="space-y-3">
                 <input className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-900 dark:border-slate-600 dark:text-white text-sm" placeholder="Full Name" value={regName} onChange={e => setRegName(e.target.value)} required />
                 <input className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-900 dark:border-slate-600 dark:text-white text-sm" placeholder="Job Title (e.g. Jr. Engineer)" value={regTitle} onChange={e => setRegTitle(e.target.value)} required />
                 <input className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-900 dark:border-slate-600 dark:text-white text-sm" placeholder="Email" type="email" value={regEmail} onChange={e => setRegEmail(e.target.value)} required />
                 <input className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-900 dark:border-slate-600 dark:text-white text-sm" placeholder="Phone Number" value={regPhone} onChange={e => setRegPhone(e.target.value)} />
                 <input className="w-full p-2 border rounded bg-slate-50 dark:bg-slate-900 dark:border-slate-600 dark:text-white text-sm" placeholder="Password" type="password" value={regPassword} onChange={e => setRegPassword(e.target.value)} required />
                 
                 <button type="submit" className="w-full bg-amber-500 text-slate-900 py-3 rounded-lg font-bold font-mono mt-2">SUBMIT APPLICATION</button>
             </form>
          </div>
      );
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 flex items-center justify-center p-4 blueprint-grid transition-colors duration-300">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col relative border border-slate-200 dark:border-slate-700 min-h-[500px]">
        <div className="h-2 bg-amber-500 w-full absolute top-0"></div>
        <div className="p-8 w-full flex-1 flex flex-col">
          <div className="mb-6 text-center flex flex-col items-center">
             <SmildersLogo className="w-16 h-16 mb-2 text-slate-900 dark:text-white" />
             <h1 className="text-2xl font-bold tracking-tighter text-slate-900 dark:text-white mb-1 font-mono">SMILDER'S<span className="text-amber-500 ml-1">CORP</span></h1>
             <p className="text-slate-500 dark:text-slate-400 text-[10px] tracking-[0.3em] uppercase font-mono">Smart Builders</p>
          </div>

          {step !== 'SELECT_ROLE' && !generatedCID && (
              <button onClick={() => { setStep('SELECT_ROLE'); resetForms(); }} className="absolute top-4 left-4 text-slate-400 hover:text-slate-600 dark:hover:text-white flex items-center gap-1 text-xs font-mono">
                  <ArrowLeft className="w-3 h-3" /> BACK
              </button>
          )}

          <div className="flex-1 flex flex-col justify-center">
              {step === 'SELECT_ROLE' && renderSelection()}
              {step === 'OWNER_AUTH' && renderOwnerAuth()}
              {(step === 'EMPLOYEE_CID' || step === 'EMPLOYEE_AUTH') && renderEmployeeFlow()}
          </div>
        </div>
        
        <div className="bg-slate-50 dark:bg-slate-900 p-3 text-center border-t border-slate-100 dark:border-slate-800">
            <p className="text-[10px] text-slate-400 font-mono">SECURE SYSTEM ACCESS v2.1</p>
        </div>
      </div>
    </div>
  );
};
