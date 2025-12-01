import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { User, Chat, Message } from '../types';
import { X, Send, User as UserIcon } from 'lucide-react';

export const GlobalChat: React.FC<{ currentUser: User; onClose: () => void }> = ({ currentUser, onClose }) => {
    const [users, setUsers] = useState<User[]>([]);
    const [activeChatUser, setActiveChatUser] = useState<User | null>(null);
    const [chats, setChats] = useState<Chat[]>([]);
    const [input, setInput] = useState('');

    useEffect(() => {
        setUsers(db.getUsers().filter(u => u.id !== currentUser.id));
        setChats(db.getChats(currentUser.id));
    }, []);

    const sendMessage = () => {
        if (!input.trim() || !activeChatUser) return;
        
        let chat = chats.find(c => c.participants.includes(activeChatUser.id));
        const msg: Message = {
            id: Date.now().toString(),
            userId: currentUser.id,
            text: input,
            timestamp: new Date().toISOString()
        };

        if (!chat) {
            chat = {
                id: `c${Date.now()}`,
                participants: [currentUser.id, activeChatUser.id],
                messages: [msg],
                lastUpdated: new Date().toISOString()
            };
        } else {
            chat.messages.push(msg);
            chat.lastUpdated = new Date().toISOString();
        }

        db.saveChat(chat);
        setChats(db.getChats(currentUser.id));
        setInput('');
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/80 flex justify-end">
            <div className="w-full md:w-96 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-700 flex flex-col h-full animate-in slide-in-from-right duration-300">
                <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center text-slate-800 dark:text-white">
                    <h3 className="font-bold font-mono">GLOBAL_COMMS</h3>
                    <button onClick={onClose}><X className="w-5 h-5 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"/></button>
                </div>

                <div className="flex-1 flex flex-col overflow-hidden">
                    {!activeChatUser ? (
                        <div className="p-4 space-y-2 overflow-y-auto">
                            <p className="text-xs text-slate-500 uppercase font-mono mb-2">Select Personnel</p>
                            {users.map(u => (
                                <button key={u.id} onClick={() => setActiveChatUser(u)} className="w-full p-3 flex items-center gap-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded hover:border-amber-500 transition-colors text-left group">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${u.role === 'OWNER' ? 'bg-amber-500 text-black' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-white'}`}>
                                        <UserIcon className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-amber-600 dark:group-hover:text-amber-500">{u.name}</div>
                                        <div className="text-[10px] text-slate-500">{u.jobTitle}</div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <>
                            <div className="p-2 bg-slate-100 dark:bg-black border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
                                <button onClick={() => setActiveChatUser(null)} className="text-xs text-amber-600 dark:text-amber-500 px-2 font-mono hover:text-amber-700 dark:hover:text-amber-400">{'<< BACK'}</button>
                                <span className="text-sm font-bold text-slate-800 dark:text-white">{activeChatUser.name}</span>
                            </div>
                            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white dark:bg-slate-900">
                                {chats.find(c => c.participants.includes(activeChatUser.id))?.messages.map(m => (
                                    <div key={m.id} className={`flex ${m.userId === currentUser.id ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`px-3 py-2 rounded text-sm max-w-[80%] ${m.userId === currentUser.id ? 'bg-amber-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200'}`}>
                                            {m.text}
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="p-3 bg-slate-100 dark:bg-black border-t border-slate-200 dark:border-slate-800 flex gap-2">
                                <input 
                                    className="flex-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded px-3 py-2 text-slate-900 dark:text-white text-sm focus:border-amber-500 outline-none font-mono"
                                    placeholder="Message..."
                                    value={input}
                                    onChange={e => setInput(e.target.value)}
                                    onKeyPress={e => e.key === 'Enter' && sendMessage()}
                                />
                                <button onClick={sendMessage} className="bg-amber-500 text-black p-2 rounded hover:bg-amber-600"><Send className="w-4 h-4"/></button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};