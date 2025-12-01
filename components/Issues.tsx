import React, { useState, useEffect } from 'react';
import { Camera, MapPin, Mic, Send, AlertTriangle, Lock, CheckCircle, Disc } from 'lucide-react';
import { analyzeIssuePhoto } from '../services/geminiService';
import { db } from '../services/db';
import { Issue, IssuePriority, User, Project, Blueprint } from '../types';

export const Issues: React.FC<{ currentUser: User }> = ({ currentUser }) => {
  const [step, setStep] = useState(1);
  const [selectedLocation, setSelectedLocation] = useState<{x: number, y: number} | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [description, setDescription] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  
  const [allIssues, setAllIssues] = useState<Issue[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [selectedBlueprintId, setSelectedBlueprintId] = useState<string>('');
  const [viewMode, setViewMode] = useState<'ALL' | 'MINE'>('ALL');

  useEffect(() => {
    const issues = db.getIssues();
    const projs = db.getProjects();
    setAllIssues(issues);
    setProjects(projs);
    if(projs.length > 0) setSelectedProjectId(projs[0].id);
    if (currentUser.role === 'SITE_ENGINEER') setViewMode('MINE');
  }, [currentUser]);

  const handleStartRecording = () => {
      setIsRecording(true);
      // Simulate recording delay
      setTimeout(() => {
          setIsRecording(false);
          setAudioBlob("mock_audio_base64_string"); // In real app, use MediaRecorder
          alert("Voice Note Recorded!");
      }, 3000);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if(ev.target?.result) {
            setPhoto(ev.target.result as string);
            setStep(3);
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleSubmit = () => {
    if (!selectedLocation || !photo) return;
    const currentProject = projects.find(p => p.id === selectedProjectId);
    const bpName = currentProject?.blueprints.find(b => b.id === selectedBlueprintId)?.name || 'General';

    const newIssue: Issue = {
        id: `i${Date.now()}`,
        projectId: selectedProjectId,
        title: description.substring(0, 30) || "Site Issue",
        location: { 
            lat: selectedLocation.x, 
            lng: selectedLocation.y, 
            name: bpName
        },
        floorName: bpName,
        priority: IssuePriority.HIGH, 
        status: 'OPEN',
        imageUrl: photo,
        audioUrl: audioBlob || undefined,
        description: description + (aiSuggestion ? `\n\nAI Analysis: ${aiSuggestion}` : ''),
        reportedBy: currentUser.name,
        reporterId: currentUser.id,
        timestamp: new Date().toISOString()
    };

    db.saveIssue(newIssue);
    setAllIssues(db.getIssues()); 
    setStep(1); setPhoto(null); setDescription(''); setAiSuggestion(null); setSelectedLocation(null); setAudioBlob(null);
  };

  const currentProject = projects.find(p => p.id === selectedProjectId);
  const currentBlueprint = currentProject?.blueprints.find(b => b.id === selectedBlueprintId) || currentProject?.blueprints[0];
  const filteredIssues = (viewMode === 'ALL' ? allIssues : allIssues.filter(i => i.reporterId === currentUser.id))
    .filter(i => selectedProjectId ? i.projectId === selectedProjectId : true);

  return (
    <div className="max-w-4xl mx-auto h-full flex flex-col gap-6">
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
         <div>
             <h2 className="text-2xl font-bold text-slate-800 dark:text-white font-mono">ISSUE_RESOLUTION</h2>
             <p className="text-slate-500 text-sm">Site Snagging & RFI</p>
         </div>
         <div className="flex gap-2 w-full md:w-auto">
             <select 
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white rounded-lg px-2 py-1 text-sm flex-1"
                value={selectedProjectId}
                onChange={e => { setSelectedProjectId(e.target.value); setSelectedBlueprintId(''); }}
             >
                 {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
             </select>
             {currentProject && (
                 <select
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white rounded-lg px-2 py-1 text-sm flex-1"
                    value={selectedBlueprintId || currentBlueprint?.id}
                    onChange={e => setSelectedBlueprintId(e.target.value)}
                 >
                     {currentProject.blueprints.map(bp => <option key={bp.id} value={bp.id}>{bp.name}</option>)}
                 </select>
             )}
         </div>
       </div>

       {/* Step 1: Map with Specific Floor Plan */}
       {step === 1 && (
           <div className="relative w-full h-64 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden group cursor-crosshair">
               {currentBlueprint ? (
                   <>
                    <img src={currentBlueprint.url} className="w-full h-full object-contain opacity-50 hover:opacity-100 transition-opacity" alt="Plan" onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        setSelectedLocation({ x: ((e.clientX - rect.left) / rect.width) * 100, y: ((e.clientY - rect.top) / rect.height) * 100 });
                        setStep(2);
                    }}/>
                    <div className="absolute top-2 left-2 bg-black/80 text-amber-500 text-xs px-2 py-1 rounded font-mono pointer-events-none">
                        PLAN: {currentBlueprint.name.toUpperCase()}
                    </div>
                    {filteredIssues.map(i => (
                        <div key={i.id} className={`absolute -translate-x-1/2 -translate-y-1/2 ${i.status === 'RESOLVED' ? 'text-green-500' : 'text-amber-500'}`} style={{ left: `${i.location.lat}%`, top: `${i.location.lng}%` }}>
                            <MapPin className="w-6 h-6"/>
                        </div>
                    ))}
                   </>
               ) : (
                   <div className="absolute inset-0 flex items-center justify-center text-slate-400 dark:text-slate-600 font-mono">NO PLAN UPLOADED</div>
               )}
           </div>
       )}
       
       {step === 2 && (
            <div className="h-64 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl flex items-center justify-center relative bg-slate-50 dark:bg-slate-900">
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                <div className="text-center text-slate-400">
                    <Camera className="w-12 h-12 mx-auto mb-2" />
                    <p className="font-mono">UPLOAD PHOTO</p>
                </div>
            </div>
       )}

       {/* Step 3: Describe & Voice Note */}
       {step === 3 && (
           <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-700 space-y-4 shadow-sm">
               <div className="flex gap-4">
                   <img src={photo!} className="w-20 h-20 rounded object-cover border border-slate-200 dark:border-slate-700" alt="issue"/>
                   <textarea 
                        className="flex-1 bg-white dark:bg-black border border-slate-200 dark:border-slate-700 rounded p-2 text-slate-900 dark:text-white text-sm" 
                        placeholder="Description..."
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                   />
               </div>
               <div className="flex gap-2">
                   <button 
                        onClick={handleStartRecording}
                        className={`flex-1 py-3 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-2 ${isRecording ? 'bg-red-50 dark:bg-red-900/50 text-red-500 animate-pulse' : 'bg-slate-50 dark:bg-black text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                   >
                       {isRecording ? 'RECORDING...' : <><Mic className="w-4 h-4"/> ADD VOICE NOTE</>}
                   </button>
                   {audioBlob && <div className="p-3 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-500 rounded border border-green-200 dark:border-green-900 flex items-center"><Disc className="w-4 h-4 animate-spin"/></div>}
               </div>
               <button onClick={handleSubmit} className="w-full bg-amber-500 text-black font-bold py-3 rounded hover:bg-amber-600">LOG ISSUE</button>
           </div>
       )}

       <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex-1 overflow-y-auto shadow-sm">
            <h3 className="font-bold text-slate-800 dark:text-white mb-4 font-mono">ISSUE_REGISTER</h3>
            <div className="space-y-3">
                {filteredIssues.map(issue => (
                    <div key={issue.id} className="p-3 bg-slate-50 dark:bg-black border border-slate-200 dark:border-slate-800 rounded flex gap-3">
                        {issue.imageUrl && <img src={issue.imageUrl} className="w-16 h-16 object-cover rounded" alt="p"/>}
                        <div className="flex-1">
                            <div className="flex justify-between">
                                <h4 className="font-bold text-slate-800 dark:text-white">{issue.title}</h4>
                                <span className={`text-[10px] px-2 py-0.5 rounded ${issue.status === 'OPEN' ? 'bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400' : 'bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400'}`}>{issue.status}</span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{issue.description}</p>
                            {issue.audioUrl && <div className="mt-1 text-xs text-amber-600 dark:text-amber-500 flex items-center gap-1"><Mic className="w-3 h-3"/> Voice Note Attached</div>}
                            <div className="mt-2 text-[10px] text-slate-400 dark:text-slate-600 font-mono">LOC: {issue.location.name} • {new Date(issue.timestamp).toLocaleDateString()}</div>
                        </div>
                    </div>
                ))}
            </div>
       </div>
    </div>
  );
};