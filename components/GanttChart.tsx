
import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { Task, Project } from '../types';
import { BarChart2, Clock, Filter, Palette } from 'lucide-react';

export const GanttChart: React.FC<{ companyId?: string }> = ({ companyId }) => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [selectedProjectId, setSelectedProjectId] = useState<string>('ALL');
    const [editingTask, setEditingTask] = useState<Task | null>(null);

    // Generate valid calendar days for current month
    const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
    const calendarDays = Array.from({length: daysInMonth}, (_, i) => i + 1);

    useEffect(() => {
        setProjects(db.getProjects(companyId));
    }, [companyId]);

    useEffect(() => {
        const companyProjects = db.getProjects(companyId);
        let allTasks: Task[] = [];
        
        if (selectedProjectId === 'ALL') {
             // Fetch tasks for all projects in this company
             companyProjects.forEach(p => {
                 allTasks = [...allTasks, ...db.getTasks(p.id)];
             });
        } else {
             allTasks = db.getTasks(selectedProjectId);
        }
        setTasks(allTasks);
    }, [selectedProjectId, companyId]);

    const handleSaveTask = () => {
        if(editingTask) {
            db.saveTask(editingTask);
            setEditingTask(null);
            
            // Refresh tasks
            const companyProjects = db.getProjects(companyId);
            let allTasks: Task[] = [];
            if (selectedProjectId === 'ALL') {
                 companyProjects.forEach(p => {
                     allTasks = [...allTasks, ...db.getTasks(p.id)];
                 });
            } else {
                 allTasks = db.getTasks(selectedProjectId);
            }
            setTasks(allTasks);
        }
    };

    const getPosition = (startDate: string, endDate: string) => {
        const startDay = new Date(startDate).getDate();
        const endDay = new Date(endDate).getDate();
        // Simplified mapping for demo
        const left = ((startDay - 1) / daysInMonth) * 100;
        const width = ((Math.max(1, endDay - startDay + 1)) / daysInMonth) * 100;
        return { left: `${left}%`, width: `${width}%` };
    };

    return (
        <div className="space-y-6">
             <div className="flex justify-between items-center text-slate-800 dark:text-white">
                <h1 className="text-3xl font-bold font-mono">MASTER_SCHEDULE</h1>
                <select 
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded p-2 text-sm text-slate-700 dark:text-slate-300"
                    onChange={e => setSelectedProjectId(e.target.value)}
                    value={selectedProjectId}
                >
                    <option value="ALL">ALL PROJECTS</option>
                    {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
            </div>

            {/* Edit Modal */}
            {editingTask && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl w-full max-w-md shadow-2xl border border-slate-200 dark:border-slate-700">
                        <h3 className="font-bold text-lg mb-4 text-slate-900 dark:text-white">Edit Schedule: {editingTask.title}</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="text-xs text-slate-500 mb-1 block">Start Date & Time</label>
                                <input 
                                    type="datetime-local" 
                                    className="w-full p-2 border rounded bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white"
                                    value={editingTask.startDate.slice(0, 16)} 
                                    onChange={e => setEditingTask({...editingTask, startDate: new Date(e.target.value).toISOString()})}
                                />
                            </div>
                            <div>
                                <label className="text-xs text-slate-500 mb-1 block">End Date & Time</label>
                                <input 
                                    type="datetime-local" 
                                    className="w-full p-2 border rounded bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white"
                                    value={editingTask.endDate.slice(0, 16)} 
                                    onChange={e => setEditingTask({...editingTask, endDate: new Date(e.target.value).toISOString()})}
                                />
                            </div>
                            <div>
                                <label className="text-xs text-slate-500 mb-1 flex items-center gap-2"><Palette className="w-3 h-3"/> Chart Color</label>
                                <div className="flex gap-2">
                                    {['#F59E0B', '#3B82F6', '#10B981', '#EF4444', '#8B5CF6'].map(color => (
                                        <button 
                                            key={color}
                                            onClick={() => setEditingTask({...editingTask, color})}
                                            className={`w-8 h-8 rounded-full border-2 ${editingTask.color === color ? 'border-white ring-2 ring-slate-400' : 'border-transparent'}`}
                                            style={{backgroundColor: color}}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-2 mt-6">
                            <button onClick={() => setEditingTask(null)} className="flex-1 py-2 text-slate-500 dark:text-slate-400">Cancel</button>
                            <button onClick={handleSaveTask} className="flex-1 py-2 bg-amber-500 text-slate-900 font-bold rounded">Update Schedule</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto shadow-sm">
                <div className="min-w-[1000px]">
                    <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-black sticky top-0 z-10">
                        <div className="w-64 p-3 font-bold text-slate-500 border-r border-slate-200 dark:border-slate-800">TASK</div>
                        <div className="flex-1 flex">
                            {calendarDays.map(d => (
                                <div key={d} className="flex-1 border-r border-slate-200 dark:border-slate-800 text-center text-[10px] py-2 text-slate-500">
                                    {d}
                                </div>
                            ))}
                        </div>
                    </div>
                    {tasks.length === 0 && (
                        <div className="p-8 text-center text-slate-500 font-mono">NO ACTIVE TASKS SCHEDULED</div>
                    )}
                    {tasks.map(task => {
                        const style = getPosition(task.startDate, task.endDate);
                        return (
                            <div key={task.id} className="flex border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer" onClick={() => setEditingTask(task)}>
                                <div className="w-64 p-3 border-r border-slate-100 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-300 truncate">{task.title}</div>
                                <div className="flex-1 relative h-10">
                                     <div className="absolute inset-y-2 rounded-md text-[10px] text-black font-bold flex items-center px-2 truncate transition-colors" style={{...style, backgroundColor: task.color || '#F59E0B'}}>
                                         {task.title}
                                     </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    );
};
