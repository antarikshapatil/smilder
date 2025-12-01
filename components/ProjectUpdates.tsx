
import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ProjectStats, Project } from '../types';
import { TrendingUp, AlertOctagon, Wallet, Calendar, Filter } from 'lucide-react';
import { db } from '../services/db';

export const ProjectUpdates: React.FC<{ companyId?: string }> = ({ companyId }) => {
  const [stats, setStats] = useState<ProjectStats | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [issuesCount, setIssuesCount] = useState(0);
  const [criticalIssues, setCriticalIssues] = useState(0);

  useEffect(() => {
    const allProjects = db.getProjects(companyId);
    setProjects(allProjects);
    if(allProjects.length > 0) {
        updateView(allProjects[0].id);
    } else {
        setStats(null);
        setSelectedProjectId('');
    }
  }, [companyId]);

  const updateView = (projectId: string) => {
      setSelectedProjectId(projectId);
      setStats(db.getStats(projectId));
      
      const allIssues = db.getIssues();
      // Filtering issues for this project
      const projectIssues = allIssues.filter(i => i.projectId === projectId);
      setIssuesCount(projectIssues.length);
      setCriticalIssues(projectIssues.filter(i => i.priority === 'HIGH' && i.status === 'OPEN').length);
  };

  if (projects.length === 0) return <div className="p-8 text-center text-slate-500">No projects available for analysis in this company.</div>;
  if (!stats) return <div className="p-8 text-center text-slate-500">Loading metrics...</div>;

  const progressData = stats.plannedProgress.map((val, idx) => ({
    name: `Stage ${idx + 1}`,
    Planned: val,
    Actual: stats.actualProgress[idx] ?? null
  }));

  const selectedProjectName = projects.find(p => p.id === selectedProjectId)?.name || 'Project';

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex justify-between items-center">
         <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Project Analytics</h1>
            <p className="text-slate-500 dark:text-slate-400">Interactive S-Curves & Financial Health</p>
         </div>
         
         <div className="flex items-center gap-2 bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
             <Filter className="w-4 h-4 text-slate-400" />
             <select 
                 className="bg-transparent text-sm font-bold outline-none text-slate-800 dark:text-white"
                 value={selectedProjectId}
                 onChange={(e) => updateView(e.target.value)}
             >
                 {projects.map(p => (
                     <option key={p.id} value={p.id}>{p.name}</option>
                 ))}
             </select>
         </div>
      </div>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex-1 min-h-[400px]">
           <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg text-slate-800 dark:text-white">S-Curve: {selectedProjectName}</h3>
                <div className="flex gap-4 text-xs">
                    <div className="flex items-center gap-1"><div className="w-3 h-3 bg-slate-400/50 rounded-full"></div> Planned</div>
                    <div className="flex items-center gap-1"><div className="w-3 h-3 bg-amber-500 rounded-full"></div> Actual</div>
                </div>
           </div>
           
           <div className="h-[350px] w-full">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={progressData}>
                 <defs>
                   <linearGradient id="colorPlanned" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.1}/>
                     <stop offset="95%" stopColor="#94a3b8" stopOpacity={0}/>
                   </linearGradient>
                   <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8}/>
                     <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                 <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} unit="%" />
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.1} />
                 <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: '#1e293b', color: '#fff' }} 
                    itemStyle={{ color: '#fff' }}
                 />
                 <Area type="monotone" dataKey="Planned" stroke="#94a3b8" strokeDasharray="5 5" fillOpacity={1} fill="url(#colorPlanned)" />
                 <Area type="monotone" dataKey="Actual" stroke="#f59e0b" strokeWidth={3} fillOpacity={1} fill="url(#colorActual)" />
               </AreaChart>
             </ResponsiveContainer>
           </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex justify-between items-start">
             <div>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Cost Perf. Index (CPI)</p>
                <h3 className={`text-3xl font-bold mt-2 ${stats.cpi < 1 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>{stats.cpi}</h3>
             </div>
             <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-300"><Wallet className="w-6 h-6"/></div>
          </div>
          <p className="text-xs text-slate-400 mt-2">Target: &gt; 1.0</p>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex justify-between items-start">
             <div>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Sched. Perf. Index (SPI)</p>
                <h3 className={`text-3xl font-bold mt-2 ${stats.spi < 1 ? 'text-amber-600 dark:text-amber-500' : 'text-green-600 dark:text-green-400'}`}>{stats.spi}</h3>
             </div>
             <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-300"><Calendar className="w-6 h-6"/></div>
          </div>
           <p className="text-xs text-slate-400 mt-2">Target: &gt; 1.0</p>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex justify-between items-start">
             <div>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Active Issues</p>
                <h3 className="text-3xl font-bold mt-2 text-slate-800 dark:text-white">{issuesCount}</h3>
             </div>
             <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-lg text-red-600 dark:text-red-400"><AlertOctagon className="w-6 h-6"/></div>
          </div>
          <p className="text-xs text-red-500 dark:text-red-400 mt-2 font-bold">{criticalIssues} Critical Priority</p>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex justify-between items-start">
             <div>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Total Spent</p>
                <h3 className="text-3xl font-bold mt-2 text-slate-800 dark:text-white">₹{stats.spent.toLocaleString('en-IN')}</h3>
             </div>
             <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400"><TrendingUp className="w-6 h-6"/></div>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-700 h-1.5 mt-4 rounded-full overflow-hidden">
             <div className="bg-blue-600 h-full rounded-full" style={{ width: `${(stats.spent/stats.budget)*100}%` }}></div>
          </div>
        </div>
      </div>
    </div>
  );
};
