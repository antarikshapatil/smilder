
import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { User, Role } from '../types';
import { Edit2, Save, X, Plus, User as UserIcon, Check, UserPlus, Copy } from 'lucide-react';

export const TeamManagement: React.FC<{ companyId: string }> = ({ companyId }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<User>>({});
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    setUsers(db.getUsers(companyId));
  }, [companyId]);

  const handleEdit = (user: User) => {
    setEditingId(user.id);
    setEditForm(user);
    setIsAdding(false);
  };

  const handleSave = () => {
    if (editingId && editingId !== 'NEW' && editForm.name) {
      // Update existing
      const updatedUser = { ...users.find(u => u.id === editingId), ...editForm } as User;
      db.saveUser(updatedUser);
    } else if (isAdding && editForm.name && editForm.email) {
      // Add new
      const newUser: User = {
        id: `u${Date.now()}`,
        avatar: `https://ui-avatars.com/api/?name=${editForm.name}`,
        password: '123',
        status: 'ACTIVE',
        companyId: companyId,
        phoneNumber: editForm.phoneNumber || '',
        email: editForm.email || '',
        name: editForm.name || '',
        role: editForm.role || 'SITE_ENGINEER',
        jobTitle: editForm.jobTitle || 'Staff',
        ...(editForm as User)
      };
      db.saveUser(newUser);
    }
    setUsers(db.getUsers(companyId));
    setEditingId(null);
    setIsAdding(false);
    setEditForm({});
  };
  
  const handleCancel = () => {
      setEditingId(null);
      setIsAdding(false);
      setEditForm({});
  };

  const approveUser = (userId: string) => {
      db.approveUser(userId);
      setUsers(db.getUsers(companyId));
  };

  const rejectUser = (userId: string) => {
      db.rejectUser(userId);
      setUsers(db.getUsers(companyId));
  };

  const pendingUsers = users.filter(u => u.status === 'PENDING');
  const tableUsers = users.filter(u => u.status !== 'PENDING' && u.status !== 'REJECTED');

  const getRoleBadge = (role: Role) => {
      switch(role) {
          case 'OWNER': return 'bg-purple-100 text-purple-700 border-purple-200';
          case 'EXECUTIVE': return 'bg-amber-100 text-amber-700 border-amber-200';
          default: return 'bg-blue-100 text-blue-700 border-blue-200';
      }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Team Management</h2>
           <p className="text-slate-500 dark:text-slate-400">Manage access, approve applicants, and assign roles.</p>
        </div>
        <div className="flex items-center gap-4">
             {companyId && (
                 <div className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2 flex items-center gap-3">
                     <span className="text-xs font-bold text-slate-500 uppercase">Company ID</span>
                     <span className="font-mono font-bold text-amber-600 dark:text-amber-500 text-lg">{companyId}</span>
                     <button onClick={() => navigator.clipboard.writeText(companyId)} className="text-slate-400 hover:text-slate-900 dark:hover:text-white"><Copy className="w-4 h-4" /></button>
                 </div>
             )}
            <button onClick={() => { setIsAdding(true); setEditingId('NEW'); setEditForm({ role: 'SITE_ENGINEER', jobTitle: 'Junior Engineer' }); }} className="bg-amber-500 text-slate-900 px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-amber-600 transition-colors">
              <Plus className="w-4 h-4" /> Add Member
            </button>
        </div>
      </div>

      {/* Pending Approvals Section */}
      {pendingUsers.length > 0 && (
          <div className="bg-amber-50 dark:bg-slate-800/80 rounded-xl border border-amber-200 dark:border-amber-900/50 p-6 animate-in slide-in-from-top-4">
              <h3 className="font-bold text-amber-800 dark:text-amber-400 mb-4 flex items-center gap-2">
                  <UserPlus className="w-5 h-5" /> Pending Applicants ({pendingUsers.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {pendingUsers.map(user => (
                      <div key={user.id} className="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-between">
                          <div className="flex items-center gap-3">
                              <img src={user.avatar} className="w-10 h-10 rounded-full" alt="avatar"/>
                              <div>
                                  <div className="font-bold text-slate-800 dark:text-white">{user.name}</div>
                                  <div className="text-xs text-slate-500">{user.email}</div>
                                  <div className="text-xs text-slate-400 mt-1 uppercase">{user.jobTitle}</div>
                              </div>
                          </div>
                          <div className="flex flex-col gap-2">
                              <button onClick={() => approveUser(user.id)} className="p-1.5 bg-green-100 text-green-700 rounded hover:bg-green-200"><Check className="w-4 h-4"/></button>
                              <button onClick={() => rejectUser(user.id)} className="p-1.5 bg-red-100 text-red-700 rounded hover:bg-red-200"><X className="w-4 h-4"/></button>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      )}

      {/* Active Team Table */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 font-medium border-b border-slate-200 dark:border-slate-700">
            <tr>
              <th className="p-4">User</th>
              <th className="p-4">Role</th>
              <th className="p-4">Job Title</th>
              <th className="p-4">Contact</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {isAdding && (
               <tr className="bg-amber-50 dark:bg-slate-700/50">
                 <td className="p-4">
                   <input 
                     placeholder="Full Name"
                     className="w-full p-2 border rounded dark:bg-slate-800 dark:border-slate-600 dark:text-white mb-2"
                     value={editForm.name || ''}
                     onChange={e => setEditForm({...editForm, name: e.target.value})}
                   />
                   <input 
                     placeholder="Email"
                     className="w-full p-2 border rounded dark:bg-slate-800 dark:border-slate-600 dark:text-white text-xs"
                     value={editForm.email || ''}
                     onChange={e => setEditForm({...editForm, email: e.target.value})}
                   />
                 </td>
                 <td className="p-4">
                    <select 
                      className="p-2 border rounded w-full dark:bg-slate-800 dark:border-slate-600 dark:text-white"
                      value={editForm.role}
                      onChange={e => setEditForm({...editForm, role: e.target.value as Role})}
                    >
                      <option value="SITE_ENGINEER">Site Engineer</option>
                      <option value="EXECUTIVE">Executive Director</option>
                      <option value="OWNER">Owner</option>
                    </select>
                 </td>
                 <td className="p-4">
                   <input 
                     placeholder="Job Title"
                     className="w-full p-2 border rounded dark:bg-slate-800 dark:border-slate-600 dark:text-white"
                     value={editForm.jobTitle || ''}
                     onChange={e => setEditForm({...editForm, jobTitle: e.target.value})}
                   />
                 </td>
                 <td className="p-4">
                    <input 
                     placeholder="Phone"
                     className="w-full p-2 border rounded dark:bg-slate-800 dark:border-slate-600 dark:text-white"
                     value={editForm.phoneNumber || ''}
                     onChange={e => setEditForm({...editForm, phoneNumber: e.target.value})}
                   />
                 </td>
                 <td className="p-4">
                    <div className="flex gap-2">
                        <button onClick={handleSave} className="p-2 bg-green-100 text-green-700 rounded hover:bg-green-200"><Save className="w-4 h-4"/></button>
                        <button onClick={handleCancel} className="p-2 bg-red-100 text-red-700 rounded hover:bg-red-200"><X className="w-4 h-4"/></button>
                    </div>
                 </td>
               </tr>
            )}
            
            {tableUsers.map(user => (
              <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                 {editingId === user.id ? (
                    <>
                        <td className="p-4">
                           <input 
                             className="w-full p-2 border rounded dark:bg-slate-800 dark:border-slate-600 dark:text-white"
                             value={editForm.name || ''}
                             onChange={e => setEditForm({...editForm, name: e.target.value})}
                           />
                        </td>
                        <td className="p-4">
                            <select 
                              className="p-2 border rounded w-full dark:bg-slate-800 dark:border-slate-600 dark:text-white"
                              value={editForm.role}
                              onChange={e => setEditForm({...editForm, role: e.target.value as Role})}
                            >
                              <option value="SITE_ENGINEER">Site Engineer</option>
                              <option value="EXECUTIVE">Executive Director</option>
                              <option value="OWNER">Owner</option>
                            </select>
                        </td>
                        <td className="p-4">
                           <input 
                             className="w-full p-2 border rounded dark:bg-slate-800 dark:border-slate-600 dark:text-white"
                             value={editForm.jobTitle || ''}
                             onChange={e => setEditForm({...editForm, jobTitle: e.target.value})}
                           />
                        </td>
                        <td className="p-4">
                            <input 
                             className="w-full p-2 border rounded dark:bg-slate-800 dark:border-slate-600 dark:text-white"
                             value={editForm.phoneNumber || ''}
                             onChange={e => setEditForm({...editForm, phoneNumber: e.target.value})}
                           />
                        </td>
                        <td className="p-4">
                            <div className="flex gap-2">
                                <button onClick={handleSave} className="p-2 bg-green-100 text-green-700 rounded hover:bg-green-200"><Save className="w-4 h-4"/></button>
                                <button onClick={handleCancel} className="p-2 bg-red-100 text-red-700 rounded hover:bg-red-200"><X className="w-4 h-4"/></button>
                            </div>
                        </td>
                    </>
                 ) : (
                    <>
                        <td className="p-4">
                            <div className="flex items-center gap-3">
                                <img src={user.avatar} alt="" className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700" />
                                <div>
                                    <div className="font-bold text-slate-900 dark:text-white">{user.name}</div>
                                    <div className="text-xs text-slate-500">{user.email}</div>
                                </div>
                            </div>
                        </td>
                        <td className="p-4">
                            <span className={`px-2 py-1 rounded text-xs font-bold border ${getRoleBadge(user.role)}`}>
                                {user.role.replace('_', ' ')}
                            </span>
                        </td>
                        <td className="p-4 text-sm text-slate-600 dark:text-slate-300">
                            {user.jobTitle}
                        </td>
                        <td className="p-4 text-sm text-slate-500">
                            {user.phoneNumber}
                        </td>
                        <td className="p-4">
                            <button onClick={() => handleEdit(user)} className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded transition-colors">
                                <Edit2 className="w-4 h-4" />
                            </button>
                        </td>
                    </>
                 )}
              </tr>
            ))}
          </tbody>
        </table>
        {tableUsers.length === 0 && !isAdding && (
            <div className="p-8 text-center text-slate-500">
                No active team members found for this company.
            </div>
        )}
      </div>
    </div>
  );
};
