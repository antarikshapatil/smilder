import React, { useState } from 'react';
import { User } from '../types';
import { db } from '../services/db';
import { Camera, Save, User as UserIcon, Phone, Mail, Briefcase, Lock, AlertTriangle } from 'lucide-react';

interface ProfileProps {
    currentUser: User;
    onUpdate: (user: User) => void;
}

export const Profile: React.FC<ProfileProps> = ({ currentUser, onUpdate }) => {
    const [form, setForm] = useState(currentUser);
    const [newPassword, setNewPassword] = useState('');
    const [saved, setSaved] = useState(false);

    const handleSave = () => {
        const updatedUser = { ...form };
        
        // Handle Password Change & Unlock
        if (newPassword) {
            updatedUser.password = newPassword;
            updatedUser.forceChangePassword = false; // Security Requirement Met
        }

        // Handle Email Change for Remember Me
        if (updatedUser.email !== currentUser.email) {
            localStorage.setItem('smilders_remember_email', updatedUser.email);
        }
        
        db.saveUser(updatedUser);
        onUpdate(updatedUser); // Notify App to redirect if unlocked
        setNewPassword('');
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                if(ev.target?.result) {
                    setForm({...form, avatar: ev.target.result as string});
                }
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">My Profile</h1>
            
            {currentUser.forceChangePassword && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 rounded-xl flex items-start gap-3 animate-pulse">
                    <AlertTriangle className="w-6 h-6 text-red-500 shrink-0" />
                    <div>
                        <h3 className="font-bold text-red-700 dark:text-red-400">Security Alert: Action Required</h3>
                        <p className="text-sm text-red-600 dark:text-red-300">Your account is using default credentials. You must change your password to unlock the full system.</p>
                    </div>
                </div>
            )}

            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-8">
                <div className="flex flex-col items-center mb-8">
                    <div className="relative group cursor-pointer">
                        <img 
                            src={form.avatar} 
                            alt="Profile" 
                            className="w-32 h-32 rounded-full object-cover border-4 border-amber-500 shadow-lg"
                        />
                        <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Camera className="w-8 h-8 text-white" />
                            <input 
                                type="file" 
                                accept="image/*" 
                                onChange={handlePhotoUpload} 
                                className="absolute inset-0 opacity-0 cursor-pointer" 
                            />
                        </div>
                    </div>
                    <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Click photo to update</p>
                </div>

                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                <UserIcon className="w-4 h-4" /> Full Name
                            </label>
                            <input 
                                type="text"
                                className="w-full p-3 border border-slate-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 dark:text-white"
                                value={form.name}
                                onChange={e => setForm({...form, name: e.target.value})}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                <Phone className="w-4 h-4" /> Phone Number
                            </label>
                            <input 
                                type="tel"
                                className="w-full p-3 border border-slate-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 dark:text-white"
                                value={form.phoneNumber || ''}
                                placeholder="+91 00000 00000"
                                onChange={e => setForm({...form, phoneNumber: e.target.value})}
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                            <Mail className="w-4 h-4" /> Email Address
                        </label>
                        <input 
                            type="email"
                            className="w-full p-3 border border-slate-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 dark:text-white"
                            value={form.email}
                            onChange={e => setForm({...form, email: e.target.value})}
                        />
                        <p className="text-[10px] text-slate-400">Updating email will change your Login ID.</p>
                    </div>

                    <div className="space-y-1">
                         <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                            <Briefcase className="w-4 h-4" /> Job Title
                        </label>
                        <input 
                            type="text"
                            className="w-full p-3 border border-slate-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 dark:text-white"
                            value={form.jobTitle}
                            onChange={e => setForm({...form, jobTitle: e.target.value})}
                        />
                    </div>

                    <div className={`pt-4 border-t border-slate-200 dark:border-slate-700 mt-4 ${currentUser.forceChangePassword ? 'bg-amber-50 dark:bg-amber-900/10 p-4 rounded border border-amber-200 dark:border-amber-800' : ''}`}>
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2 mb-2">
                            <Lock className="w-4 h-4" /> Change Password
                        </label>
                        <input 
                            type="password"
                            placeholder={currentUser.forceChangePassword ? "Set new password to unlock..." : "Enter new password to change..."}
                            className="w-full p-3 border border-slate-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 dark:text-white"
                            value={newPassword}
                            onChange={e => setNewPassword(e.target.value)}
                        />
                        <p className="text-xs text-slate-500 mt-1">{currentUser.forceChangePassword ? 'Required for initial setup.' : 'Leave blank to keep current password.'}</p>
                    </div>

                    <div className="pt-4">
                        <button 
                            onClick={handleSave}
                            disabled={currentUser.forceChangePassword && !newPassword}
                            className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Save className="w-5 h-5" /> 
                            {saved ? 'Saved Successfully!' : currentUser.forceChangePassword ? 'Update & Unlock System' : 'Save Changes'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};