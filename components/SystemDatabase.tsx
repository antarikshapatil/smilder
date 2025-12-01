import React, { useEffect, useState } from 'react';
import { db } from '../services/db';
import { User } from '../types';
import { ShieldAlert, Database, Lock, Search } from 'lucide-react';

export const SystemDatabase: React.FC<{ currentUser: User }> = ({ currentUser }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Security Check: Even if component mounts, ensure data isn't shown to non-owners
    if (currentUser.role === 'OWNER') {
        setUsers(db.getUsers());
    }
  }, [currentUser]);

  if (currentUser.role !== 'OWNER') {
      return (
          <div className="flex flex-col items-center justify-center h-full text-red-500">
              <ShieldAlert className="w-24 h-24 mb-4" />
              <h2 className="text-2xl font-bold">ACCESS DENIED</h2>
              <p className="text-slate-500">This database is classified Level 1 (Owner Only).</p>
          </div>
      );
  }

  const filteredUsers = users.filter(u => 
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700 pb-4">
        <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3 font-mono">
                <Database className="w-8 h-8 text-amber-500" />
                SYSTEM_EMPLOYEE_DB
            </h2>
            <p className="text-slate-500 text-xs font-mono uppercase">Confidential • Authorized Personnel Only</p>
        </div>
        <div className="bg-amber-100 text-amber-800 px-3 py-1 rounded text-xs font-bold border border-amber-300">
            OWNER ACCESS GRANTED
        </div>
      </div>

      <div className="relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
          <input 
            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono text-sm text-slate-900 dark:text-white"
            placeholder="Query Database..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-sm dark:shadow-2xl border border-slate-200 dark:border-slate-700 font-mono text-sm">
          <table className="w-full text-left text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-950 text-amber-600 dark:text-amber-500 uppercase text-xs tracking-wider">
                  <tr>
                      <th className="p-4 border-b border-slate-200 dark:border-slate-800">Sys_ID</th>
                      <th className="p-4 border-b border-slate-200 dark:border-slate-800">Identity</th>
                      <th className="p-4 border-b border-slate-200 dark:border-slate-800">Clearance</th>
                      <th className="p-4 border-b border-slate-200 dark:border-slate-800">Status</th>
                      <th className="p-4 border-b border-slate-200 dark:border-slate-800">Encrypted_Auth</th>
                  </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredUsers.map(user => (
                      <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                          <td className="p-4 text-slate-500">{user.id}</td>
                          <td className="p-4">
                              <div className="font-bold text-slate-800 dark:text-white">{user.name}</div>
                              <div className="text-xs text-slate-500">{user.email}</div>
                          </td>
                          <td className="p-4">
                              <span className={`px-2 py-1 rounded text-[10px] border ${
                                  user.role === 'OWNER' ? 'border-purple-500 text-purple-600 dark:text-purple-400' :
                                  user.role === 'EXECUTIVE' ? 'border-amber-500 text-amber-600 dark:text-amber-400' :
                                  'border-blue-500 text-blue-600 dark:text-blue-400'
                              }`}>
                                  {user.role}
                              </span>
                          </td>
                          <td className="p-4">
                              <span className={`flex items-center gap-1 ${user.status === 'ACTIVE' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                  <span className={`w-2 h-2 rounded-full ${user.status === 'ACTIVE' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                                  {user.status}
                              </span>
                          </td>
                          <td className="p-4 flex items-center gap-2 text-slate-400 dark:text-slate-600">
                              <Lock className="w-4 h-4" />
                              <span className="blur-sm select-none">••••••••</span>
                          </td>
                      </tr>
                  ))}
              </tbody>
          </table>
          <div className="p-4 bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-600 text-xs text-center border-t border-slate-200 dark:border-slate-800">
              End of Records. {filteredUsers.length} entries found.
          </div>
      </div>
    </div>
  );
};