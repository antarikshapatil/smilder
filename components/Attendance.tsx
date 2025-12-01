import React, { useState, useEffect, useRef } from 'react';
import { UserCheck, MapPin, Truck, Camera, History, Plus, AlertTriangle } from 'lucide-react';
import { db } from '../services/db';
import { User, AttendanceLog, Machine, Project } from '../types';

export const Attendance: React.FC<{ currentUser: User }> = ({ currentUser }) => {
  const [mode, setMode] = useState<'STAFF' | 'MACHINERY'>('STAFF');
  const [geoStatus, setGeoStatus] = useState<'CHECKING' | 'INSIDE' | 'OUTSIDE'>('CHECKING');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(false);
  const [clockedIn, setClockedIn] = useState(false);
  const [logs, setLogs] = useState<AttendanceLog[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  // Machinery State
  const [machines, setMachines] = useState<Machine[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [newMachineName, setNewMachineName] = useState('');
  const [showAddMachine, setShowAddMachine] = useState(false);

  useEffect(() => {
    setMachines(db.getMachines());
    setProjects(db.getProjects());
    refreshLogs();
    setTimeout(() => setGeoStatus('INSIDE'), 1500);
  }, [currentUser.id]);

  const refreshLogs = () => {
    const allLogs = db.getAttendance();
    const userLogs = allLogs.filter(l => l.userId === currentUser.id && !l.machineId);
    // Sort logs descending to find latest
    userLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    
    // Filter for today's logs only for display list
    const todayLogs = userLogs.filter(l => new Date(l.timestamp).toDateString() === new Date().toDateString());
    setLogs(todayLogs);
    
    // Determine status based on the VERY LAST log (even if yesterday)
    if(userLogs.length > 0) {
        setClockedIn(userLogs[0].type === 'CHECK_IN');
    } else {
        setClockedIn(false);
    }
  };

  const startCamera = async () => {
    setCameraError(false);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(true);
        setCameraActive(true); 
        return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      setCameraActive(true);
      setTimeout(() => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(() => setCameraError(true));
          }
      }, 100);
    } catch (err) {
      console.warn("Camera access failed", err);
      setCameraError(true);
      setCameraActive(true);
    }
  };

  const captureAndLog = () => {
    let imageUrl = '';
    if (!cameraError && videoRef.current) {
        try {
            const canvas = document.createElement('canvas');
            canvas.width = videoRef.current.videoWidth;
            canvas.height = videoRef.current.videoHeight;
            const ctx = canvas.getContext('2d');
            if(ctx) {
                ctx.drawImage(videoRef.current, 0, 0);
                imageUrl = canvas.toDataURL('image/jpeg');
            }
            const stream = videoRef.current.srcObject as MediaStream;
            stream?.getTracks().forEach(t => t.stop());
        } catch(e) { console.error(e); }
    } else {
        return; // Strict mode: No image, no log
    }
    finalizeLog(imageUrl);
  };

  const finalizeLog = (imageUrl: string) => {
    setCameraActive(false);
    setCameraError(false);

    const type = clockedIn ? 'CHECK_OUT' : 'CHECK_IN';
    const newLog: AttendanceLog = {
      id: Date.now().toString(),
      userId: currentUser.id,
      timestamp: new Date().toISOString(),
      type: type,
      location: 'Zone A - Gate 1',
      method: 'FACE_SCAN',
      imageUrl: imageUrl
    };

    db.logAttendance(newLog);
    refreshLogs();
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2 font-mono">
            <UserCheck className="w-8 h-8 text-amber-500" />
            ATTENDANCE_LOG
        </h2>
        <div className="text-right">
             <div className="text-sm font-bold text-slate-500 dark:text-slate-300 font-mono">{new Date().toLocaleDateString()}</div>
        </div>
      </div>

      <div className="flex p-1 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
        <button onClick={() => setMode('STAFF')} className={`flex-1 py-3 rounded-lg font-medium transition-colors ${mode === 'STAFF' ? 'bg-amber-500 text-black font-bold' : 'text-slate-500 hover:bg-white dark:hover:bg-slate-800'}`}>Staff Log</button>
        <button onClick={() => setMode('MACHINERY')} className={`flex-1 py-3 rounded-lg font-medium transition-colors ${mode === 'MACHINERY' ? 'bg-amber-500 text-black font-bold' : 'text-slate-500 hover:bg-white dark:hover:bg-slate-800'}`}>Machinery Log</button>
      </div>

      {mode === 'STAFF' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
            <div className={`flex items-center gap-3 p-4 rounded-lg mb-6 border border-dashed ${geoStatus === 'INSIDE' ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 text-red-500 border-red-200 dark:border-red-800'}`}>
              <MapPin className="w-5 h-5 animate-bounce" />
              <span className="font-semibold font-mono">{geoStatus === 'INSIDE' ? 'GEO_FENCE: ACTIVE [ZONE_A]' : 'LOCATING...'}</span>
            </div>

            <div className="text-center space-y-4">
               {cameraActive && !clockedIn ? (
                  <div className="relative aspect-video bg-black rounded-lg overflow-hidden border-2 border-slate-700 flex flex-col items-center justify-center">
                     {cameraError ? (
                         <div className="text-center p-6">
                             <Camera className="w-12 h-12 text-red-500 mx-auto mb-2" />
                             <p className="text-red-400 mb-2 text-sm font-mono font-bold">CAMERA_ACCESS_DENIED</p>
                             <p className="text-xs text-slate-500">Live camera feed is mandatory for attendance.</p>
                             <button onClick={startCamera} className="mt-4 text-amber-500 underline text-xs">Retry Access</button>
                         </div>
                     ) : (
                         <>
                            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                            <button onClick={captureAndLog} className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-amber-500 text-black px-6 py-2 rounded-full font-bold">CAPTURE</button>
                         </>
                     )}
                  </div>
               ) : (
                  <div className="py-12 bg-slate-50 dark:bg-black/50 rounded-xl border border-slate-200 dark:border-slate-800">
                     <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${clockedIn ? 'bg-green-100 dark:bg-green-900' : 'bg-slate-200 dark:bg-slate-800'}`}>
                        <UserCheck className={`w-10 h-10 ${clockedIn ? 'text-green-600 dark:text-green-400' : 'text-slate-500'}`} />
                     </div>
                     <h3 className="text-2xl font-bold text-slate-800 dark:text-white font-mono">{clockedIn ? 'STATUS: ON_SITE' : 'STATUS: OFF_SITE'}</h3>
                     <div className="mt-6">
                        {!clockedIn ? (
                            <button onClick={startCamera} disabled={geoStatus !== 'INSIDE'} className="bg-amber-500 text-black px-8 py-3 rounded-lg font-bold hover:bg-amber-600 disabled:opacity-50">CLOCK IN</button>
                        ) : (
                            <button onClick={() => finalizeLog('')} className="bg-red-50 dark:bg-red-900/50 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 px-8 py-3 rounded-lg font-bold hover:bg-red-100 dark:hover:bg-red-900/80">CLOCK OUT</button>
                        )}
                     </div>
                  </div>
               )}
            </div>
            
            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800">
                <h4 className="font-bold text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2 font-mono"><History className="w-4 h-4"/> TODAY'S ACTIVITY</h4>
                <div className="space-y-2">
                    {logs.length === 0 && <p className="text-xs text-slate-500 dark:text-slate-600 font-mono">NO LOGS RECORDED TODAY</p>}
                    {logs.map(log => (
                        <div key={log.id} className="flex justify-between items-center text-sm p-3 bg-slate-50 dark:bg-black rounded border border-slate-200 dark:border-slate-800">
                            <span className={`font-bold font-mono ${log.type === 'CHECK_IN' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                {log.type === 'CHECK_IN' ? '>> IN' : '<< OUT'}
                            </span>
                            <div className="flex items-center gap-2">
                                {log.imageUrl && <img src={log.imageUrl} className="w-6 h-6 rounded border border-slate-200 dark:border-slate-700" alt="p" />}
                                <span className="text-slate-500 dark:text-slate-400 font-mono">{new Date(log.timestamp).toLocaleTimeString()}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      )}

      {mode === 'MACHINERY' && (
        <div className="space-y-4">
             <div className="flex justify-end">
                <button onClick={() => setShowAddMachine(true)} className="text-sm bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-white px-3 py-1 rounded flex items-center gap-1 border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-800">
                  <Plus className="w-4 h-4" /> Add Machine
                </button>
             </div>
             {showAddMachine && (
                 <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex gap-2">
                     <input placeholder="Machine ID" className="flex-1 bg-white dark:bg-black border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white p-2 rounded" value={newMachineName} onChange={e => setNewMachineName(e.target.value)} />
                     <button onClick={() => { if(newMachineName) { db.saveMachine({id:`m${Date.now()}`, name:newMachineName, status:'IDLE'}); setMachines(db.getMachines()); setShowAddMachine(false); setNewMachineName(''); } }} className="bg-amber-500 text-black px-4 rounded font-bold">Save</button>
                 </div>
             )}
             {machines.length === 0 && <p className="text-slate-500 text-center py-4">No machinery logged.</p>}
             {machines.map((machine, i) => (
                 <div key={i} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-between items-center shadow-sm">
                     <div>
                         <h3 className="font-bold text-slate-800 dark:text-white">{machine.name}</h3>
                         <span className={`text-xs px-2 py-0.5 rounded ${machine.status === 'WORKING' ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>{machine.status}</span>
                     </div>
                     <select className="bg-slate-50 dark:bg-black text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 p-1 rounded text-xs" value={machine.status} onChange={(e) => { 
                         const updated = {...machine, status: e.target.value as any};
                         db.saveMachine(updated);
                         setMachines(db.getMachines());
                     }}>
                         <option value="IDLE">IDLE</option>
                         <option value="WORKING">WORKING</option>
                         <option value="BREAKDOWN">BREAKDOWN</option>
                     </select>
                 </div>
             ))}
        </div>
      )}
    </div>
  );
};