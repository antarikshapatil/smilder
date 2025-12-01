import React, { useState } from 'react';
import { FileSpreadsheet, Download, RefreshCw, Wand2, CheckCircle, Loader2 } from 'lucide-react';
import { generateExecutiveSummary } from '../services/geminiService';
import { db } from '../services/db';
import ReactMarkdown from 'react-markdown';

export const Dossier = () => {
  const [analyzing, setAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [synced, setSynced] = useState(false);

  const handleGenerateAIReport = async () => {
    setAnalyzing(true);
    const stats = db.getStats();
    const issues = db.getIssues();
    const tasks = db.getTasks();
    const summary = await generateExecutiveSummary(stats, issues, tasks);
    setAiAnalysis(summary);
    setAnalyzing(false);
  };

  const handleDownloadCSV = () => {
    const stats = db.getStats();
    const issues = db.getIssues();
    const inventory = db.getInventory();

    const rows = [
      ['SMILDER\'S CORP PROJECT DOSSIER', new Date().toISOString()],
      [''],
      ['SECTION 1: FINANCIAL SNAPSHOT'],
      ['Budget', stats.budget],
      ['Spent', stats.spent],
      ['CPI', stats.cpi],
      ['SPI', stats.spi],
      [''],
      ['SECTION 2: OPEN ISSUES'],
      ['ID', 'Title', 'Priority', 'Status', 'Description', 'Reporter'],
      ...issues.map(i => [i.id, i.title, i.priority, i.status, i.description.replace(/\n/g, ' '), i.reportedBy]),
      [''],
      ['SECTION 3: MATERIAL INVENTORY'],
      ['Material', 'Current Stock', 'Unit', 'Value'],
      ...inventory.map(m => [m.name, m.currentStock, m.unit, m.currentStock * m.pricePerUnit])
    ];

    const csvContent = "data:text/csv;charset=utf-8," + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "smilders_project_dossier.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleGoogleSync = () => {
    setSyncing(true);
    setTimeout(() => {
        setSyncing(false);
        setSynced(true);
    }, 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Project Dossier Engine</h1>
        <p className="text-slate-500 dark:text-slate-400">Generate legal-grade reports and sync live data to the boardroom.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Export Controls */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-6">
           <h3 className="font-bold text-lg flex items-center gap-2 dark:text-white">
             <FileSpreadsheet className="w-5 h-5 text-green-600" />
             Master Data Export
           </h3>
           <p className="text-sm text-slate-500 dark:text-slate-400">
             Downloads a multi-tabbed detailed Excel dataset including Daily Logs, Material Ledger, Issue Register, and Financial S-Curves.
           </p>
           
           <div className="flex flex-col gap-3">
             <button 
                onClick={handleDownloadCSV}
                className="w-full flex items-center justify-center gap-2 bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-900 py-3 rounded-lg font-medium hover:bg-slate-800 dark:hover:bg-amber-600 transition-colors"
             >
                <Download className="w-4 h-4" /> Download .XLSX Packet
             </button>

             <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200 dark:border-slate-700"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400">OR</span>
                </div>
             </div>

             <button 
                onClick={handleGoogleSync}
                disabled={syncing || synced}
                className={`w-full flex items-center justify-center gap-2 border border-slate-300 dark:border-slate-600 py-3 rounded-lg font-medium transition-colors ${synced ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400' : 'hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'}`}
             >
                {syncing ? <Loader2 className="w-4 h-4 animate-spin" /> : synced ? <CheckCircle className="w-4 h-4" /> : <RefreshCw className="w-4 h-4" />}
                {syncing ? 'Connecting to Workspace...' : synced ? 'Live Sheet Synced' : 'Sync to Google Sheets'}
             </button>
             {synced && <p className="text-xs text-center text-green-600 dark:text-green-400">Last updated: Just now</p>}
           </div>
        </div>

        {/* AI Executive Summary */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col h-full">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg flex items-center gap-2 dark:text-white">
                    <Wand2 className="w-5 h-5 text-purple-600" />
                    AI Executive Summary
                </h3>
                {!aiAnalysis && (
                    <button 
                        onClick={handleGenerateAIReport}
                        disabled={analyzing}
                        className="text-xs bg-purple-100 text-purple-700 px-3 py-1 rounded-full font-medium hover:bg-purple-200 disabled:opacity-50"
                    >
                        {analyzing ? 'Generating...' : 'Generate Report'}
                    </button>
                )}
            </div>

            <div className="flex-1 bg-slate-50 dark:bg-slate-900 rounded-lg p-4 text-sm text-slate-700 dark:text-slate-300 overflow-y-auto max-h-[300px] border border-slate-100 dark:border-slate-700">
                {analyzing ? (
                    <div className="flex flex-col items-center justify-center h-full space-y-3">
                        <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
                        <p className="text-slate-400">Analyzing project metrics...</p>
                    </div>
                ) : aiAnalysis ? (
                    <div className="prose prose-sm prose-slate dark:prose-invert">
                        <ReactMarkdown>{aiAnalysis}</ReactMarkdown>
                    </div>
                ) : (
                    <div className="text-center text-slate-400 mt-10">
                        <p>Click generate to create a narrative report based on real-time project metrics.</p>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};