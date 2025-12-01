
import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { Project, User, Task, TaskStatus, Blueprint } from '../types';
import { MapPin, Calendar, Edit2, Check, Layout, Plus, ArrowLeft, Upload, CheckSquare, ImageIcon, Save, X, FileText, Palette } from 'lucide-react';

interface ProjectsProps {
    currentUser: User;
    companyId: string;
}

export const Projects: React.FC<ProjectsProps> = ({ currentUser, companyId }) => {
    const [view, setView] = useState<'LIST' | 'DETAIL'>('LIST');
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [projects, setProjects] = useState<Project[]>([]);
    
    // Add Project State
    const [showAddProject, setShowAddProject] = useState(false);
    const [newProject, setNewProject] = useState<Partial<Project>>({
        name: '', location: '', stage: 'PLANNING', budget: 0
    });

    useEffect(() => {
        setProjects(db.getProjects(companyId));
    }, [view, companyId]);

    const handleAddProject = () => {
        if (!newProject.name) return;
        const project: Project = {
            id: `p${Date.now()}`,
            name: newProject.name,
            location: newProject.location || '',
            stage: 'PLANNING',
            startDate: new Date().toISOString(),
            endDate: new Date(Date.now() + 31536000000).toISOString(),
            budget: Number(newProject.budget),
            progress: 0,
            blueprints: [],
            backgroundImage: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=2070&auto=format&fit=crop',
            companyId: companyId
        };
        db.saveProject(project);
        setProjects(db.getProjects(companyId));
        setShowAddProject(false);
    };

    if (view === 'DETAIL' && selectedProject) {
        return <ProjectDetail project={selectedProject} currentUser={currentUser} onBack={() => { setView('LIST'); setProjects(db.getProjects(companyId)); }} />;
    }

    return (
        <div className="space-y-6 max-w-6xl mx-auto">
             <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                        <Layout className="w-8 h-8 text-amber-500" />
                        Project Portfolio
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400">Manage lifecycle stages and project details.</p>
                </div>
                {currentUser.role !== 'SITE_ENGINEER' && (
                    <button onClick={() => setShowAddProject(true)} className="bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-900 px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-slate-800 dark:hover:bg-amber-600 transition-colors">
                        <Plus className="w-4 h-4" /> Add Project
                    </button>
                )}
             </div>

             {/* Add Project Modal */}
             {showAddProject && (
                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                     <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl w-full max-w-lg shadow-2xl">
                         <h3 className="text-xl font-bold mb-4 dark:text-white">Create New Project</h3>
                         <div className="space-y-4">
                             <input className="w-full p-2 border rounded dark:bg-slate-900 dark:border-slate-600 dark:text-white" placeholder="Project Name" value={newProject.name} onChange={e => setNewProject({...newProject, name: e.target.value})} />
                             <input className="w-full p-2 border rounded dark:bg-slate-900 dark:border-slate-600 dark:text-white" placeholder="Location" value={newProject.location} onChange={e => setNewProject({...newProject, location: e.target.value})} />
                             <input type="number" className="w-full p-2 border rounded dark:bg-slate-900 dark:border-slate-600 dark:text-white" placeholder="Budget (INR)" value={newProject.budget || ''} onChange={e => setNewProject({...newProject, budget: Number(e.target.value)})} />
                         </div>
                         <div className="flex gap-2 mt-6">
                             <button onClick={() => setShowAddProject(false)} className="flex-1 py-2 text-slate-500 dark:text-slate-400">Cancel</button>
                             <button onClick={handleAddProject} className="flex-1 py-2 bg-amber-500 text-slate-900 font-bold rounded">Create Portfolio Item</button>
                         </div>
                     </div>
                 </div>
             )}

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.length === 0 && <p className="text-slate-500 col-span-3 text-center py-10">No projects active in this company. Create one to get started.</p>}
                {projects.map(project => (
                    <div 
                        key={project.id} 
                        onClick={() => { setSelectedProject(project); setView('DETAIL'); }}
                        className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden hover:shadow-lg transition-all cursor-pointer group"
                    >
                        <div className="h-40 bg-slate-100 dark:bg-slate-700 relative overflow-hidden">
                            {project.backgroundImage ? (
                                <img src={project.backgroundImage} alt="cover" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                            ) : (
                                <div className="w-full h-full bg-slate-200 dark:bg-slate-600 flex items-center justify-center">
                                    <ImageIcon className="text-slate-400 w-10 h-10"/>
                                </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                                <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide bg-white/20 text-white backdrop-blur-sm border border-white/10`}>
                                    {project.stage.replace('_', ' ')}
                                </span>
                            </div>
                        </div>
                        <div className="p-5">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1 group-hover:text-amber-500 transition-colors">{project.name}</h3>
                            <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400 text-sm mb-4">
                                <MapPin className="w-3 h-3" /> {project.location}
                            </div>
                            
                            <div className="space-y-3">
                                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                                    <span>Progress</span>
                                    <span className="font-bold text-slate-800 dark:text-white">{project.progress}%</span>
                                </div>
                                <div className="w-full bg-slate-100 dark:bg-slate-600 h-2 rounded-full overflow-hidden">
                                    <div className="bg-amber-500 h-full rounded-full transition-all duration-500" style={{ width: `${project.progress}%` }}></div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
             </div>
        </div>
    );
};

// --- SUB-COMPONENT: PROJECT DETAIL VIEW ---

const ProjectDetail: React.FC<{ project: Project; currentUser: User; onBack: () => void }> = ({ project, currentUser, onBack }) => {
    const [tab, setTab] = useState<'OVERVIEW' | 'PLANNING' | 'WORK_DONE'>('OVERVIEW');
    const [tasks, setTasks] = useState<Task[]>([]);
    const [blueprints, setBlueprints] = useState<Blueprint[]>(project.blueprints || []);
    const [showEdit, setShowEdit] = useState(false);
    const [editForm, setEditForm] = useState(project);

    // Planning State
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [newTaskStart, setNewTaskStart] = useState('');
    const [newTaskEnd, setNewTaskEnd] = useState('');
    const [newTaskColor, setNewTaskColor] = useState('#F59E0B');

    useEffect(() => {
        setTasks(db.getTasks(project.id));
        setEditForm(project);
    }, [project.id, project]);

    const handleAddTask = () => {
        if (!newTaskTitle || !newTaskStart || !newTaskEnd) return;
        const task: Task = {
            id: `t${Date.now()}`,
            projectId: project.id,
            title: newTaskTitle,
            location: project.location,
            status: TaskStatus.PENDING,
            assigneeId: currentUser.id,
            startDate: new Date(newTaskStart).toISOString(),
            endDate: new Date(newTaskEnd).toISOString(),
            chatHistory: [],
            color: newTaskColor
        };
        db.saveTask(task);
        setTasks(db.getTasks(project.id));
        setNewTaskTitle('');
        setNewTaskStart('');
        setNewTaskEnd('');
    };

    const toggleTaskStatus = (task: Task) => {
        const newStatus = task.status === TaskStatus.COMPLETED ? TaskStatus.IN_PROGRESS : TaskStatus.COMPLETED;
        const updatedTask = { ...task, status: newStatus };
        db.saveTask(updatedTask);
        setTasks(db.getTasks(project.id));
    };

    const handleSaveProject = () => {
        db.saveProject(editForm);
        setShowEdit(false);
    };

    const handleBlueprintUpload = () => {
        const mockUrl = `https://placehold.co/800x600/png?text=Blueprint+${blueprints.length + 1}`;
        const newBlueprint: Blueprint = {
            id: `bp${Date.now()}`,
            name: `Blueprint ${blueprints.length + 1}`,
            url: mockUrl
        };
        const updated = [...blueprints, newBlueprint];
        setBlueprints(updated);
        const updatedProject = { ...project, blueprints: updated };
        db.saveProject(updatedProject);
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-amber-500 transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back to Portfolio
            </button>

            {/* Project Header with Background Image */}
            <div className="relative h-64 rounded-2xl overflow-hidden group">
                <img 
                    src={editForm.backgroundImage || 'https://via.placeholder.com/1200x400'} 
                    alt="Project Background" 
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent p-8 flex flex-col justify-end">
                     <div className="flex justify-between items-end">
                         <div>
                            <h1 className="text-4xl font-bold text-white mb-2">{editForm.name}</h1>
                            <div className="flex gap-4 text-sm text-slate-300">
                                <span className="flex items-center gap-1"><MapPin className="w-4 h-4 text-amber-500"/> {editForm.location}</span>
                                <span className="flex items-center gap-1"><Calendar className="w-4 h-4 text-amber-500"/> {new Date(editForm.startDate).toLocaleDateString()} - {new Date(editForm.endDate).toLocaleDateString()}</span>
                            </div>
                         </div>
                         <button onClick={() => setShowEdit(true)} className="bg-white/20 hover:bg-white/30 backdrop-blur-md text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
                             <Edit2 className="w-4 h-4" /> Edit Profile
                         </button>
                     </div>
                </div>
            </div>

            {/* Edit Modal */}
            {showEdit && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl w-full max-w-lg shadow-2xl">
                         <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold dark:text-white">Edit Project Profile</h3>
                            <button onClick={() => setShowEdit(false)}><X className="w-5 h-5 text-slate-400"/></button>
                         </div>
                         <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                             <div>
                                 <label className="text-xs text-slate-500 block mb-1">Project Name</label>
                                 <input className="w-full p-2 border rounded dark:bg-slate-900 dark:border-slate-600 dark:text-white" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} />
                             </div>
                             <div>
                                 <label className="text-xs text-slate-500 block mb-1">Location</label>
                                 <input className="w-full p-2 border rounded dark:bg-slate-900 dark:border-slate-600 dark:text-white" value={editForm.location} onChange={e => setEditForm({...editForm, location: e.target.value})} />
                             </div>
                             <div className="flex gap-2">
                                 <div className="flex-1">
                                    <label className="text-xs text-slate-500 block mb-1">Start Date</label>
                                    <input type="date" className="w-full p-2 border rounded dark:bg-slate-900 dark:border-slate-600 dark:text-white" value={editForm.startDate.split('T')[0]} onChange={e => setEditForm({...editForm, startDate: new Date(e.target.value).toISOString()})} />
                                 </div>
                                 <div className="flex-1">
                                    <label className="text-xs text-slate-500 block mb-1">Deadline</label>
                                    <input type="date" className="w-full p-2 border rounded dark:bg-slate-900 dark:border-slate-600 dark:text-white" value={editForm.endDate.split('T')[0]} onChange={e => setEditForm({...editForm, endDate: new Date(e.target.value).toISOString()})} />
                                 </div>
                             </div>
                             <div>
                                 <label className="text-xs text-slate-500 block mb-1">Background Image URL</label>
                                 <input className="w-full p-2 border rounded dark:bg-slate-900 dark:border-slate-600 dark:text-white" value={editForm.backgroundImage || ''} onChange={e => setEditForm({...editForm, backgroundImage: e.target.value})} />
                             </div>
                         </div>
                         <div className="flex gap-2 mt-6">
                             <button onClick={() => setShowEdit(false)} className="flex-1 py-2 text-slate-500 dark:text-slate-400">Cancel</button>
                             <button onClick={handleSaveProject} className="flex-1 py-2 bg-amber-500 text-slate-900 font-bold rounded flex items-center justify-center gap-2"><Save className="w-4 h-4"/> Save Changes</button>
                         </div>
                    </div>
                </div>
            )}

            <div className="flex border-b border-slate-200 dark:border-slate-700">
                <button onClick={() => setTab('OVERVIEW')} className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${tab === 'OVERVIEW' ? 'border-amber-500 text-amber-600' : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>Overview</button>
                <button onClick={() => setTab('PLANNING')} className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${tab === 'PLANNING' ? 'border-amber-500 text-amber-600' : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>Planning & Blueprints</button>
                <button onClick={() => setTab('WORK_DONE')} className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${tab === 'WORK_DONE' ? 'border-amber-500 text-amber-600' : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>Work Done (Execution)</button>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {tab === 'OVERVIEW' && (
                    <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                <div className="text-xs text-slate-500 dark:text-slate-400 uppercase">Total Tasks</div>
                                <div className="text-2xl font-bold dark:text-white">{tasks.length}</div>
                            </div>
                            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                <div className="text-xs text-slate-500 dark:text-slate-400 uppercase">Completed</div>
                                <div className="text-2xl font-bold text-green-600">{tasks.filter(t => t.status === 'COMPLETED').length}</div>
                            </div>
                             <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                <div className="text-xs text-slate-500 dark:text-slate-400 uppercase">Pending</div>
                                <div className="text-2xl font-bold text-amber-600">{tasks.filter(t => t.status === 'PENDING' || t.status === 'IN_PROGRESS').length}</div>
                            </div>
                        </div>
                    </div>
                )}

                {tab === 'PLANNING' && (
                    <div className="space-y-6">
                        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
                             <h3 className="font-bold text-lg mb-4 dark:text-white flex items-center gap-2"><Layout className="w-5 h-5"/> Gantt / Tracking Plan</h3>
                             <div className="flex flex-col md:flex-row gap-2 mb-4">
                                 <input 
                                    className="flex-[2] p-2 border rounded dark:bg-slate-800 dark:border-slate-600 dark:text-white"
                                    placeholder="Task Title..."
                                    value={newTaskTitle}
                                    onChange={e => setNewTaskTitle(e.target.value)}
                                 />
                                 <input 
                                    type="datetime-local"
                                    className="flex-1 p-2 border rounded dark:bg-slate-800 dark:border-slate-600 dark:text-white text-xs"
                                    value={newTaskStart}
                                    onChange={e => setNewTaskStart(e.target.value)}
                                 />
                                 <input 
                                    type="datetime-local"
                                    className="flex-1 p-2 border rounded dark:bg-slate-800 dark:border-slate-600 dark:text-white text-xs"
                                    value={newTaskEnd}
                                    onChange={e => setNewTaskEnd(e.target.value)}
                                 />
                                 <input 
                                     type="color"
                                     className="w-10 h-10 p-1 border rounded dark:bg-slate-800 dark:border-slate-600 cursor-pointer"
                                     value={newTaskColor}
                                     onChange={e => setNewTaskColor(e.target.value)}
                                 />
                                 <button onClick={handleAddTask} className="bg-amber-500 text-slate-900 font-bold px-4 rounded hover:bg-amber-600">Add Plan</button>
                             </div>
                             <div className="space-y-2">
                                 {tasks.map(task => (
                                     <div key={task.id} className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-800/50 rounded border border-slate-100 dark:border-slate-700">
                                         <div>
                                            <div className="dark:text-white font-medium flex items-center gap-2">
                                                <div className="w-3 h-3 rounded-full" style={{backgroundColor: task.color || '#F59E0B'}}></div>
                                                {task.title}
                                            </div>
                                            <div className="text-xs text-slate-400">{new Date(task.startDate).toLocaleString()} - {new Date(task.endDate).toLocaleString()}</div>
                                         </div>
                                         <span className="text-xs px-2 py-1 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">Planned</span>
                                     </div>
                                 ))}
                             </div>
                        </div>

                         <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-lg dark:text-white flex items-center gap-2"><FileText className="w-5 h-5"/> Blueprints & Docs</h3>
                                <button onClick={handleBlueprintUpload} className="text-sm bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 px-3 py-1.5 rounded flex items-center gap-2 transition-colors dark:text-white">
                                    <Upload className="w-4 h-4"/> Upload New
                                </button>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {blueprints.map((bp, i) => (
                                    <div key={bp.id} className="group relative aspect-video bg-slate-100 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-600 cursor-pointer">
                                        <img src={bp.url} alt={bp.name} className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-bold">View</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {tab === 'WORK_DONE' && (
                    <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
                        <h3 className="font-bold text-lg mb-4 dark:text-white flex items-center gap-2"><CheckSquare className="w-5 h-5"/> Execution Log</h3>
                        <div className="space-y-3">
                            {tasks.map(task => (
                                <div key={task.id} className={`flex items-center p-4 rounded-xl border transition-all ${task.status === 'COMPLETED' ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800' : 'bg-white border-slate-200 dark:bg-slate-800/50 dark:border-slate-600'}`}>
                                    <button 
                                        onClick={() => toggleTaskStatus(task)}
                                        className={`w-6 h-6 rounded border flex items-center justify-center mr-4 transition-colors ${task.status === 'COMPLETED' ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300 hover:border-amber-500'}`}
                                    >
                                        {task.status === 'COMPLETED' && <Check className="w-4 h-4" />}
                                    </button>
                                    <div className="flex-1">
                                        <div className={`font-medium ${task.status === 'COMPLETED' ? 'text-green-800 dark:text-green-300 line-through' : 'text-slate-800 dark:text-white'}`}>{task.title}</div>
                                        <div className="text-xs text-slate-500 dark:text-slate-400">Assigned: {currentUser.name}</div>
                                    </div>
                                    <div className="text-right">
                                         <div className={`text-xs font-bold px-2 py-1 rounded ${task.status === 'COMPLETED' ? 'bg-green-200 text-green-800' : task.status === 'BLOCKED' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}`}>
                                             {task.status}
                                         </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
