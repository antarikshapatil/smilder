import React, { useState, useEffect } from 'react';
import { MessageSquare, Paperclip, Mic, Send, X, Plus, Edit } from 'lucide-react';
import { db } from '../services/db';
import { Task, Message, User, TaskStatus, Project } from '../types';

export const ContextChat: React.FC<{ currentUser: User }> = ({ currentUser }) => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [newMessage, setNewMessage] = useState('');
    const users = db.getUsers();

    useEffect(() => {
        setTasks(db.getTasks());
    }, []);

    const handleSendMessage = () => {
        if (!newMessage.trim() || !selectedTask) return;
        const msg: Message = {
            id: Date.now().toString(),
            userId: currentUser.id,
            text: newMessage,
            timestamp: new Date().toISOString()
        };
        const updatedTask = { ...selectedTask, chatHistory: [...selectedTask.chatHistory, msg] };
        setSelectedTask(updatedTask);
        db.saveTask(updatedTask);
        setTasks(db.getTasks());
        setNewMessage('');
    };

    const getBubbleStyle = (userId: string) => {
        const sender = users.find(u => u.id === userId);
        if (sender?.role === 'OWNER') return 'bg-amber-500 text-black font-bold';
        if (sender?.role === 'EXECUTIVE') return 'bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white';
        return 'bg-blue-600 text-white';
    };

    const getSenderLabel = (userId: string) => {
        const sender = users.find(u => u.id === userId);
        return sender ? `${sender.name} (${sender.jobTitle})` : 'Unknown';
    };

    return (
        <div className="h-[calc(100vh-8rem)] flex gap-4">
            <div className={`w-full md:w-1/3 flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 ${selectedTask ? 'hidden md:flex' : 'flex'}`}>
                <div className="p-4 border-b border-slate-200 dark:border-slate-800">
                    <h3 className="font-bold text-slate-800 dark:text-white font-mono">ACTIVE_TASKS</h3>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {tasks.map(task => (
                        <div key={task.id} onClick={() => setSelectedTask(task)} className={`p-4 border-b border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 ${selectedTask?.id === task.id ? 'bg-slate-50 dark:bg-slate-800 border-l-4 border-l-amber-500' : ''}`}>
                            <div className="font-bold text-slate-800 dark:text-slate-200">{task.title}</div>
                            <div className="flex justify-between text-xs text-slate-500 mt-1">
                                <span>{task.status}</span>
                                <span>{task.chatHistory.length} msgs</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className={`flex-1 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex-col ${selectedTask ? 'flex' : 'hidden md:flex'}`}>
                {selectedTask ? (
                    <>
                        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center text-slate-800 dark:text-white">
                            <div>
                                <h3 className="font-bold">{selectedTask.title}</h3>
                                <p className="text-xs text-slate-500">{selectedTask.location}</p>
                            </div>
                            <button onClick={() => setSelectedTask(null)} className="md:hidden"><X className="w-5 h-5"/></button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-black/50">
                            {selectedTask.chatHistory.map(msg => (
                                <div key={msg.id} className={`flex flex-col ${msg.userId === currentUser.id ? 'items-end' : 'items-start'}`}>
                                    <span className="text-[10px] text-slate-500 mb-1 ml-1 font-mono">{getSenderLabel(msg.userId)}</span>
                                    <div className={`max-w-[80%] px-4 py-3 rounded-xl text-sm ${getBubbleStyle(msg.userId)}`}>
                                        {msg.text}
                                    </div>
                                    <span className="text-[10px] text-slate-500 dark:text-slate-600 mt-1">{new Date(msg.timestamp).toLocaleTimeString()}</span>
                                </div>
                            ))}
                        </div>
                        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-black rounded-b-xl flex gap-2">
                            <input className="flex-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded px-3 py-2 text-sm focus:border-amber-500 outline-none" placeholder="Message..." value={newMessage} onChange={e => setNewMessage(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleSendMessage()} />
                            <button onClick={handleSendMessage} className="bg-amber-500 text-black p-2 rounded hover:bg-amber-600"><Send className="w-4 h-4"/></button>
                        </div>
                    </>
                ) : (
                    <div className="flex items-center justify-center h-full text-slate-400 dark:text-slate-600 font-mono">Select a task to view context</div>
                )}
            </div>
        </div>
    );
};