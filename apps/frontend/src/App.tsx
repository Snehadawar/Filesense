import React, { useState } from 'react';
import { FileIcon, SearchIcon, ChevronRight, InboxIcon, Clock, HardDrive, ArrowRight, CornerDownRight, Loader2, Sparkles, Download, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

import { useEmailContext } from './providers/EmailProvider';

const API_BASE = 'http://localhost:3000';

function App() {
  const { emailData, loading, error } = useEmailContext();
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);

  const fetchHistory = async () => {
    try {
      const res = await axios.get(`${API_BASE}/history`);
      setHistory(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  React.useEffect(() => {
    fetchHistory();
  }, []);

  const handleAnalyze = async () => {
    if (!emailData || !emailData.attachment) return;
    setAnalyzing(true);
    try {
      const res = await axios.post(`${API_BASE}/analyze`, {
        emailContext: {
          subject: emailData.subject,
          sender: emailData.sender,
          recipients: emailData.recipients,
          body: emailData.body
        },
        attachmentMetadata: emailData.attachment
      });
      setResult(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleUpload = async () => {
    if (!emailData) return;
    setUploading(true);
    try {
      await axios.post(`${API_BASE}/upload`, {
        metadata: result.metadata,
        finalFilename: result.generatedFilename,
        finalFolder: result.generatedFolder,
        fileHash: "mock-hash",
        emailContext: {
          subject: emailData.subject,
          sender: emailData.sender,
          recipients: emailData.recipients,
          body: emailData.body
        }
      });
      await fetchHistory();
      setResult(null); // Reset after upload
    } catch (e) {
      console.error(e);
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-background flex items-center justify-center text-sm font-medium">Loading context...</div>;
  }

  if (error) {
    return <div className="min-h-screen bg-background flex items-center justify-center text-red-500 text-sm font-medium">{error}</div>;
  }

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden font-sans selection:bg-blue-100 selection:text-blue-900">

      {/* -------------------------------------------------------------------------
          LEFT PANE: Activity Timeline (History)
      -------------------------------------------------------------------------- */}
      <div className="w-[300px] border-r border-border bg-muted/30 flex flex-col hidden md:flex">
        <div className="h-12 border-b border-border flex items-center px-5 justify-between bg-background">
          <div className="flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground">
            <Clock className="w-4 h-4 text-muted-foreground" />
            Activity
          </div>
        </div>

        <div className="p-4 border-b border-border bg-background/50">
          <div className="relative">
            <SearchIcon className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Filter activity..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-card border border-border rounded-md shadow-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-normal"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-muted/30">
          {history.length === 0 ? (
            <div className="text-center text-xs text-muted-foreground mt-10 font-normal">No recent activity</div>
          ) : (
            history.map((item) => (
              <div key={item.id} className="bg-card border border-border rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-2">
                  <div className="text-xs text-muted-foreground font-medium">{new Date(item.createdAt).toLocaleDateString()}</div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-green-400 bg-green-500/10 px-1.5 py-0.5 rounded border border-green-500/20">
                    {Math.round(item.confidence * 100)}% Match
                  </div>
                </div>
                <div className="text-sm font-semibold leading-tight text-foreground mb-2 break-all">{item.newFilename}</div>
                <div className="text-xs text-muted-foreground flex flex-wrap gap-1.5 items-center font-normal">
                  <span className="px-1.5 py-0.5 bg-muted rounded border border-border/50 text-[10px] uppercase font-semibold text-foreground/80">{item.documentType}</span>
                  <span className="text-border">•</span>
                  <span>{item.company}</span>
                </div>

                {/* Activity sub-logs */}
                <div className="mt-3 pt-3 border-t border-border/50 space-y-1.5">
                  {item.activityLogs?.map((log: any) => (
                    <div key={log.id} className="flex items-center gap-2 text-[11px] text-muted-foreground font-normal">
                      <div className="w-1 h-1 rounded-full bg-primary/40" />
                      <span>{log.action}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* -------------------------------------------------------------------------
          CENTER PANE: Email Client View
      -------------------------------------------------------------------------- */}
      <div className="flex-1 flex flex-col min-w-0 bg-background shadow-[inset_1px_0_0_0_var(--color-border)] z-10">
        <div className="h-12 border-b border-border flex items-center px-6 bg-card/50 backdrop-blur-sm sticky top-0">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <InboxIcon className="w-4 h-4" />
            <span className="font-semibold text-foreground/80">Inbox</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-foreground font-semibold truncate">{emailData?.subject || "No Subject"}</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 md:p-10 lg:p-14">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-3xl font-semibold mb-8 tracking-tight text-foreground leading-tight">
              {emailData?.subject || "No Subject"}
            </h1>

            <div className="flex items-start justify-between mb-8 pb-6 border-b border-border">
              <div className="flex gap-4 items-center">
                <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold text-base flex-shrink-0 shadow-[0_0_10px_rgba(168,85,247,0.2)]">
                  {emailData?.sender?.charAt(0).toUpperCase() || "?"}
                </div>
                <div>
                  <div className="text-sm font-semibold text-foreground">{emailData?.sender || "Unknown Sender"}</div>
                  <div className="text-xs text-muted-foreground mt-0.5 font-normal">To: {emailData?.recipients?.join(', ') || "Unknown"}</div>
                </div>
              </div>
              <div className="text-xs font-medium text-muted-foreground/80 bg-muted px-2 py-1 rounded-md border border-border/50">Just now</div>
            </div>

            <div className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap font-normal max-w-none prose prose-stone">
              {emailData?.body || "No email body content."}
            </div>

            {/* Email Attachments */}
            {emailData?.attachment && (
              <div className="mt-14">
                <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Attachments (1)</p>
                <div className="inline-flex flex-col sm:flex-row items-start sm:items-center gap-4 px-4 py-3 border border-border rounded-xl bg-card shadow-sm hover:shadow-md transition-all group">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-red-50 text-red-600 rounded-lg border border-red-100">
                      <FileIcon className="w-5 h-5" />
                    </div>
                    <div className="pr-6">
                      <p className="text-sm font-semibold text-foreground truncate max-w-[250px]">{emailData.attachment.filename}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 font-medium uppercase">
                        {(emailData.attachment.sizeBytes / 1024).toFixed(1)} KB • PDF
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 border-t sm:border-t-0 sm:border-l border-border pt-3 sm:pt-0 sm:pl-4 w-full sm:w-auto">
                    <button className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-foreground bg-muted hover:bg-muted-foreground/10 rounded-md transition-colors">
                      <Eye className="w-3.5 h-3.5" /> Preview
                    </button>
                    <button className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-foreground bg-muted hover:bg-muted-foreground/10 rounded-md transition-colors">
                      <Download className="w-3.5 h-3.5" /> Download
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* -------------------------------------------------------------------------
          RIGHT PANE: FileSense Extension
      -------------------------------------------------------------------------- */}
      <div className="w-[360px] border-l border-border bg-card flex flex-col z-20 shadow-xl md:shadow-none">
        <div className="h-12 border-b border-border flex items-center px-4 justify-between bg-card/50 backdrop-blur-sm relative">
          <div className="flex items-center gap-2 font-semibold text-sm tracking-tight text-foreground">
            <div className="w-6 h-6 bg-primary text-primary-foreground rounded-md flex items-center justify-center shadow-[0_1px_3px_rgba(15,118,110,0.4)]">
              <HardDrive className="w-3.5 h-3.5" />
            </div>
            FileSense
          </div>
          {/* Status Badge */}
          <div className="flex items-center gap-1.5 px-2 py-1 bg-purple-500/10 border border-purple-500/30 rounded-full shadow-[0_0_8px_rgba(168,85,247,0.2)]">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse shadow-[0_0_5px_rgba(168,85,247,0.8)]"></span>
            <span className="text-[9px] uppercase font-bold tracking-widest text-primary">
              {import.meta.env.VITE_EMAIL_PROVIDER || 'Simulation'}
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 bg-background/30">
          {!emailData?.attachment ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-4">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4 border border-border">
                <FileIcon className="w-5 h-5 text-muted-foreground" />
              </div>
              <p className="text-sm font-semibold text-foreground">No Attachment</p>
              <p className="text-xs text-muted-foreground mt-1.5 font-normal max-w-[200px]">Select an email with a valid attachment to begin intelligence analysis.</p>
            </div>
          ) : (
            <div className="space-y-5">

              {/* Pre-Analysis State */}
              <div className="space-y-2.5 mb-6">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Target File</p>
                <div className="p-3 border border-border rounded-xl bg-card shadow-sm flex gap-3 items-center">
                  <div className="p-1.5 bg-red-50 text-red-600 rounded border border-red-100 shrink-0">
                    <FileIcon className="w-4 h-4" />
                  </div>
                  <div className="overflow-hidden">
                    <div className="text-xs font-semibold truncate text-foreground" title={emailData.attachment.filename}>
                      {emailData.attachment.filename}
                    </div>
                  </div>
                </div>
              </div>

              {!result && (
                <button
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-bold py-3 rounded-xl shadow-[0_0_15px_rgba(168,85,247,0.4)] transition-all disabled:opacity-50 border border-primary/30 hover:shadow-[0_0_25px_rgba(168,85,247,0.6)]"
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-primary-foreground/80" />
                      Analyzing Context...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-primary-foreground/90" />
                      Analyze with AI
                    </>
                  )}
                </button>
              )}

              {/* Post-Analysis State */}
              <AnimatePresence>
                {result && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    className="space-y-5"
                  >

                    {/* Before/After Visualization */}
                    <div className="space-y-2.5">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Transformation</p>
                      <div className="p-3.5 border border-border rounded-xl bg-card shadow-sm relative">
                        <div className="text-[11px] text-muted-foreground font-medium line-through decoration-muted-foreground/40 truncate mb-2.5">
                          {emailData.attachment.filename}
                        </div>
                        <div className="absolute left-3.5 top-[30px] bg-card z-10">
                          <CornerDownRight className="w-3.5 h-3.5 text-primary" />
                        </div>
                        <div className="text-sm font-semibold text-primary truncate pl-5">
                          {result.generatedFilename}
                        </div>
                      </div>
                    </div>

                    {/* Metadata Grid */}
                    <div className="space-y-2.5 pt-2">
                      <div className="flex items-center justify-between ml-1">
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Extracted Data</p>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider border ${result.action === 'auto-accept'
                            ? 'bg-green-500/10 text-green-400 border-green-500/30 shadow-[0_0_8px_rgba(34,197,94,0.2)]'
                            : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30'
                          }`}>
                          {Math.round(result.metadata.confidence * 100)}% Match
                        </span>
                      </div>

                      <div className="border border-border rounded-xl overflow-hidden bg-card text-xs shadow-sm">
                        <div className="grid grid-cols-[90px_1fr] border-b border-border/60">
                          <div className="py-2.5 px-3 bg-muted/40 text-muted-foreground font-medium border-r border-border/60">Type</div>
                          <div className="py-2.5 px-3 font-semibold text-foreground truncate">{result.metadata.documentType}</div>
                        </div>
                        <div className="grid grid-cols-[90px_1fr] border-b border-border/60">
                          <div className="py-2.5 px-3 bg-muted/40 text-muted-foreground font-medium border-r border-border/60">Company</div>
                          <div className="py-2.5 px-3 font-semibold text-foreground truncate">{result.metadata.company || '—'}</div>
                        </div>
                        <div className="grid grid-cols-[90px_1fr] border-b border-border/60">
                          <div className="py-2.5 px-3 bg-muted/40 text-muted-foreground font-medium border-r border-border/60">Date</div>
                          <div className="py-2.5 px-3 font-semibold text-foreground truncate">{result.metadata.documentDate || '—'}</div>
                        </div>
                        <div className="grid grid-cols-[90px_1fr]">
                          <div className="py-2.5 px-3 bg-muted/40 text-muted-foreground font-medium border-r border-border/60">Destination</div>
                          <div className="py-2.5 px-3 font-semibold text-foreground truncate">{result.generatedFolder}</div>
                        </div>
                      </div>
                    </div>

                    {/* Collapsible Reasoning */}
                    <details className="group border border-border rounded-xl bg-card shadow-sm overflow-hidden [&_summary::-webkit-details-marker]:hidden">
                      <summary className="flex items-center justify-between cursor-pointer py-2.5 px-3 text-xs font-semibold bg-muted/20 hover:bg-muted/50 transition-colors">
                        <span className="flex items-center gap-2 text-foreground">
                          <Sparkles className="w-3.5 h-3.5 text-primary" />
                          AI Reasoning
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-muted-foreground group-open:rotate-90 transition-transform" />
                      </summary>
                      <div className="p-3 pt-2 text-[11px] font-normal text-muted-foreground leading-relaxed border-t border-border/60 bg-card">
                        {result.metadata.reasoning}
                      </div>
                    </details>

                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          )}
        </div>

        {/* Fixed Bottom Action Area */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="p-4 border-t border-border bg-muted/10"
            >
              <button
                onClick={handleUpload}
                disabled={uploading}
                className="relative w-full flex items-center justify-center gap-2 bg-foreground hover:bg-foreground/90 text-background text-sm font-semibold py-2.5 rounded-xl shadow-sm transition-colors overflow-hidden group disabled:pointer-events-none"
              >
                {/* Smooth Progress Overlay */}
                {uploading && (
                  <motion.div
                    initial={{ x: '-100%' }}
                    animate={{ x: '0%' }}
                    transition={{ duration: 1.5, ease: 'linear' }}
                    className="absolute inset-0 bg-primary/80"
                  />
                )}

                <div className="relative flex items-center gap-2 z-10">
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin opacity-80" />
                      Saving to Drive...
                    </>
                  ) : (
                    <>
                      Confirm & Save
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform opacity-80" />
                    </>
                  )}
                </div>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default App;
