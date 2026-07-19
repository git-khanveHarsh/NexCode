import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Editor from '@monaco-editor/react';
import { 
  Terminal, Sun, Moon, Plus, X, Download, Copy, Share2, 
  Save, LogIn, LogOut, UserPlus, FileCode, Play, Loader2, Cpu, HardDrive, Check
} from 'lucide-react';

const BACKEND_ENDPOINT = 'http://localhost:5000/api';

const AVAILABLE_THEMES = [
  { value: 'vs-dark', label: '📟 Charcoal Dark' },
  { value: 'light', label: '☀️ Studio Light' },
  { value: 'hc-black', label: '🕶️ High Contrast' }
];

const INITIAL_LANGUAGES = [
  { name: 'JavaScript', id: 63, value: 'javascript', code: 'console.log("Hello Matrix World!");' },
  { name: 'Python', id: 71, value: 'python', code: 'print("Hello Python Grid!")' },
  { name: 'C++', id: 54, value: 'cpp', code: '#include <iostream>\nusing namespace std;\nint main() {\n    cout << "Hello C++";\n    return 0;\n}' }
];

export default function App() {
  // Auth Tracking States
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [username, setUsername] = useState(localStorage.getItem('username') || '');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [authForm, setAuthForm] = useState({ username: '', email: '', password: '' });

  // System Core States
  const [theme, setTheme] = useState('vs-dark');
  const [stdin, setStdin] = useState('');
  const [outputDetails, setOutputDetails] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [globalNotification, setGlobalNotification] = useState('');
  const [workspaceSnippets, setWorkspaceSnippets] = useState([]);

  // Multi-Tab Tracking File Array Matrix
  const [tabs, setTabs] = useState([
    { id: '1', name: 'main.js', code: INITIAL_LANGUAGES[0].code, language: 'javascript', languageId: 63 }
  ]);
  const [activeTabId, setActiveTabId] = useState('1');

  // Utility copied status flags
  const [outputCopied, setOutputCopied] = useState(false);

  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];

  useEffect(() => {
    if (token) fetchMySavedSnippets();
    checkForSharedLink();
  }, [token]);

  const notify = (msg) => {
    setGlobalNotification(msg);
    setTimeout(() => setGlobalNotification(''), 4500);
  };

  // Check if accessing via shared unique workspace parameter URL
  const checkForSharedLink = async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const sharedId = urlParams.get('workspace');
    if (sharedId) {
      try {
        const res = await axios.get(`${BACKEND_ENDPOINT}/snippets/shared/${sharedId}`);
        if (res.data.files && res.data.files.length > 0) {
          setTabs(res.data.files.map((f, idx) => ({ ...f, id: String(idx + 1) })));
          setActiveTabId('1');
          notify(`Loaded shared repository workspace: "${res.data.title}"`);
        }
      } catch (err) {
        notify('Requested shared link context has expired or structural signature is corrupt.');
      }
    }
  };

  // Auth Operations
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    const endpoint = isRegistering ? '/auth/register' : '/auth/login';
    try {
      const res = await axios.post(`${BACKEND_ENDPOINT}${endpoint}`, authForm);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('username', res.data.username);
      setToken(res.data.token);
      setUsername(res.data.username);
      setShowAuthModal(false);
      notify(`Authorization sequence complete. welcome ${res.data.username}`);
    } catch (err) {
      notify(err.response?.data?.error || 'Authentication credential mapping failed.');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setToken('');
    setUsername('');
    setWorkspaceSnippets([]);
    notify('Secure user profile state destroyed. Disconnected.');
  };

  // Multi-Tab Actions
  const handleAddNewTab = () => {
    const newId = String(Date.now());
    const targetLang = INITIAL_LANGUAGES[tabs.length % INITIAL_LANGUAGES.length];
    setTabs(prev => [...prev, {
      id: newId,
      name: `script_${tabs.length + 1}.${targetLang.value === 'cpp' ? 'cpp' : targetLang.value === 'javascript' ? 'js' : 'py'}`,
      code: targetLang.code,
      language: targetLang.value,
      languageId: targetLang.id
    }]);
    setActiveTabId(newId);
  };

  const handleCloseTab = (idToClose, e) => {
    e.stopPropagation();
    if (tabs.length === 1) return notify('Core terminal layout constraint: At least one tab component context mandatory.');
    const remainingTabs = tabs.filter(t => t.id !== idToClose);
    setTabs(remainingTabs);
    if (activeTabId === idToClose) {
      setActiveTabId(remainingTabs[remainingTabs.length - 1].id);
    }
  };

  const updateActiveCode = (newVal) => {
    setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, code: newVal } : t));
  };

  const updateActiveLanguage = (langValue) => {
    const selectTemplate = INITIAL_LANGUAGES.find(l => l.value === langValue);
    setTabs(prev => prev.map(t => t.id === activeTabId ? { 
      ...t, 
      language: langValue,
      languageId: selectTemplate ? selectTemplate.id : 63,
      code: selectTemplate ? selectTemplate.code : t.code
    } : t));
  };

  // Execution Process
  const handleTriggerExecution = async () => {
    setIsRunning(true);
    setOutputDetails(null);
    try {
      const payload = {
        code: activeTab.code,
        language: activeTab.language,
        languageId: activeTab.languageId,
        stdin
      };
      const res = await axios.post(`${BACKEND_ENDPOINT}/compiler/run`, payload);
      setOutputDetails(res.data);
    } catch (err) {
      notify('Execution loop terminal pipeline communication crash.');
    } finally {
      setIsRunning(false);
    }
  };

  // Save, Copy, Download, Share Functions
  const fetchMySavedSnippets = async () => {
    try {
      const res = await axios.get(`${BACKEND_ENDPOINT}/snippets/my-snippets`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setWorkspaceSnippets(res.data);
    } catch (err) {}
  };

  const handleSaveWorkspace = async () => {
    const titlePrompt = prompt('Enter a recognizable title for this workspace state:', activeTab.name);
    if (!titlePrompt) return;
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      await axios.post(`${BACKEND_ENDPOINT}/snippets/save`, { title: titlePrompt, files: tabs }, { headers });
      notify('Project snapshot metrics indexed securely inside database.');
      if (token) fetchMySavedSnippets();
    } catch (err) {
      notify('Could not save workspace snapshot state.');
    }
  };

  const handleGenerateShareLink = async () => {
    try {
      const res = await axios.post(`${BACKEND_ENDPOINT}/snippets/save`, { title: 'Shared Link Space', files: tabs });
      const generatedUrl = `${window.location.origin}${window.location.pathname}?workspace=${res.data._id}`;
      await navigator.clipboard.writeText(generatedUrl);
      notify('Unique global shared snapshot workspace link copied to clipboard!');
    } catch (err) {
      notify('Failed to generate global public sandbox linkage paths.');
    }
  };

  const handleDownloadCode = () => {
    const element = document.createElement("a");
    const file = new Blob([activeTab.code], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = activeTab.name;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    notify(`Downloaded current target active file asset: ${activeTab.name}`);
  };

  const handleCopyConsoleOutput = () => {
    if (!outputDetails) return;
    const textToCopy = outputDetails.stdout || outputDetails.stderr || outputDetails.compileOutput || '';
    navigator.clipboard.writeText(textToCopy);
    setOutputCopied(true);
    setTimeout(() => setOutputCopied(false), 2000);
  };

  return (
    <div className={`min-h-screen flex flex-col font-mono text-xs transition-colors duration-200 ${theme === 'light' ? 'bg-gray-100 text-gray-900' : 'bg-[#0f0f17] text-[#cdd6f4]'}`}>
      
      {/* Dynamic Global Dashboard Command Line Notification Track HUD */}
      {globalNotification && (
        <div className="bg-blue-600 text-white font-bold py-2 px-6 text-center shadow-lg sticky top-0 z-50 transition duration-300">
          ⚡ [SYSTEM MESSAGE]: {globalNotification}
        </div>
      )}

      {/* Primary Header Interface Control Deck HUD */}
      <header className={`flex flex-wrap items-center justify-between px-4 py-3 border-b ${theme === 'light' ? 'bg-white border-gray-300 shadow-sm' : 'bg-[#161622] border-[#2b2b3d]'}`}>
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-gradient-to-tr from-blue-600 to-indigo-600 text-white rounded-lg shadow-md">
            <Terminal className="w-4 h-4" />
          </div>
          <div>
            <h1 className={`text-sm font-black tracking-wider ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>QUANTUM_IDE_STUDIO</h1>
            <p className="text-[9px] opacity-60">Engine Protocol Connected // Cloud Compiler Grid Enabled</p>
          </div>
        </div>

        {/* Global Configuration Controls Section HUD */}
        <div className="flex flex-wrap items-center gap-3 mt-2 sm:mt-0">
          <select 
            value={theme} 
            onChange={(e) => setTheme(e.target.value)}
            className={`px-2 py-1.5 border rounded cursor-pointer ${theme === 'light' ? 'bg-gray-50 border-gray-300' : 'bg-[#1e1e2e] border-[#313244] text-white'}`}
          >
            {AVAILABLE_THEMES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>

          <button onClick={handleDownloadCode} className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded font-bold shadow-sm transition">
            <Download className="w-3.5 h-3.5" /> Download
          </button>
          
          <button onClick={handleGenerateShareLink} className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-bold shadow-sm transition">
            <Share2 className="w-3.5 h-3.5" /> Share Link
          </button>

          <button onClick={handleSaveWorkspace} className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded font-bold shadow-sm transition">
            <Save className="w-3.5 h-3.5" /> Save Config
          </button>

          <div className="h-5 w-[1px] bg-gray-400 opacity-30 mx-1" />

          {/* Authentication Authentication Profile HUD Segment */}
          {token ? (
            <div className="flex items-center gap-2">
              <span className="font-bold text-emerald-400">👤 {username}</span>
              <button onClick={handleLogout} className="p-1.5 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white rounded border border-rose-500/30 transition">
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button onClick={() => { setIsRegistering(false); setShowAuthModal(true); }} className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold shadow-sm transition">
              <LogIn className="w-3.5 h-3.5" /> Account Portal
            </button>
          )}
        </div>
      </header>

      {/* Main Workspace Workspace Dashboard Matrix */}
      <main className="flex-grow p-4 grid grid-cols-1 lg:grid-cols-4 gap-4 overflow-hidden">
        
        {/* Workspace Code Execution & Tab Editor Block Wrapper Container */}
        <div className="col-span-1 lg:col-span-3 flex flex-col gap-4">
          
          {/* Dynamic Core Tab Matrix Layer View Module Component */}
          <div className={`flex flex-col rounded-lg border overflow-hidden ${theme === 'light' ? 'bg-white border-gray-300' : 'bg-[#161622] border-[#2b2b3d]'}`}>
            <div className={`flex items-center justify-between px-2 pt-2 border-b overflow-x-auto ${theme === 'light' ? 'bg-gray-50 border-gray-200' : 'bg-[#0b0b11] border-[#2b2b3d]'}`}>
              <div className="flex items-center gap-1 overflow-x-auto max-w-[75%]">
                {tabs.map(tab => (
                  <div
                    key={tab.id}
                    onClick={() => setActiveTabId(tab.id)}
                    className={`flex items-center gap-2 px-3 py-1.5 text-[11px] font-bold rounded-t-md border-t border-x cursor-pointer transition whitespace-nowrap ${
                      activeTabId === tab.id
                        ? (theme === 'light' ? 'bg-white border-gray-300 text-blue-600 font-extrabold' : 'bg-[#1e1e2e] border-[#2b2b3d] text-white')
                        : 'opacity-50 border-transparent hover:opacity-80'
                    }`}
                  >
                    <FileCode className="w-3 h-3 text-blue-400" />
                    <input 
                      type="text" 
                      value={tab.name} 
                      onChange={(e) => {
                        const newName = e.target.value;
                        setTabs(prev => prev.map(t => t.id === tab.id ? { ...t, name: newName } : t));
                      }}
                      onClick={(e) => e.stopPropagation()}
                      className="bg-transparent border-none focus:outline-none w-20 font-mono text-xs font-bold select-all"
                    />
                    <X className="w-3 h-3 text-gray-500 hover:text-red-400 ml-1 rounded-full cursor-pointer" onClick={(e) => handleCloseTab(tab.id, e)} />
                  </div>
                ))}
                <button onClick={handleAddNewTab} className="p-1 hover:bg-gray-500/20 text-blue-400 rounded-full transition ml-1">
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Dynamic Active File Language Selection Mapping Matrix */}
              <select
                value={activeTab.language}
                onChange={(e) => updateActiveLanguage(e.target.value)}
                className={`mb-2 mr-2 px-2 py-0.5 text-[11px] rounded font-mono border ${theme === 'light' ? 'bg-white border-gray-300' : 'bg-[#1e1e2e] border-[#313244] text-white'}`}
              >
                {INITIAL_LANGUAGES.map(l => <option key={l.id} value={l.value}>{l.name}</option>)}
              </select>
            </div>

            {/* Core Editor Layer Canvas Container */}
            <div className="w-full h-[400px]">
              <Editor
                height="100%"
                language={activeTab.language}
                theme={theme === 'light' ? 'light' : 'vs-dark'}
                value={activeTab.code}
                onChange={updateActiveCode}
                options={{
                  fontSize: 13,
                  minimap: { enabled: false },
                  automaticLayout: true,
                  fontFamily: 'Fira Code, monospace',
                  padding: { top: 8 }
                }}
              />
            </div>
          </div>

          {/* Core Input Terminal UI Block Module Component */}
          <div className={`flex flex-col border rounded-lg overflow-hidden ${theme === 'light' ? 'bg-white border-gray-300' : 'bg-[#161622] border-[#2b2b3d]'}`}>
            <div className={`flex items-center justify-between px-4 py-2 border-b ${theme === 'light' ? 'bg-gray-50 border-gray-200' : 'bg-[#0b0b11] border-[#2b2b3d]'}`}>
              <span className="font-bold tracking-wider text-blue-400">CONSOLE_RUNTIME_IO</span>
              <button
                onClick={handleTriggerExecution}
                disabled={isRunning}
                className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-1.5 rounded transition shadow disabled:opacity-40"
              >
                {isRunning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                {isRunning ? 'COMPILE_RUNNING...' : 'EXECUTE RUN'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x border-transparent">
              <div className="flex flex-col p-3">
                <label className="text-[10px] uppercase font-bold text-gray-400 mb-1">Custom Input (stdin)</label>
                <textarea
                  value={stdin}
                  onChange={(e) => setStdin(e.target.value)}
                  placeholder="Inject standard runtime initialization criteria flags here..."
                  className={`w-full h-24 p-2 text-xs border rounded resize-none focus:outline-none font-mono ${theme === 'light' ? 'bg-gray-50 border-gray-300' : 'bg-[#1e1e2e] border-[#313244] text-[#cdd6f4]'}`}
                />
              </div>

              <div className={`flex flex-col p-3 ${theme === 'light' ? 'bg-gray-50' : 'bg-[#0b0b14]'}`}>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] uppercase font-bold text-gray-400">Output Log Stream (stdout)</label>
                  {outputDetails && (
                    <button onClick={handleCopyConsoleOutput} className="text-gray-400 hover:text-white flex items-center gap-1">
                      {outputCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />} Copy
                    </button>
                  )}
                </div>
                <div className={`w-full h-24 p-2 border rounded overflow-y-auto ${theme === 'light' ? 'bg-white border-gray-300' : 'bg-[#1e1e2e] border-[#313244]'}`}>
                  {isRunning && <span className="text-blue-400 animate-pulse">Routing package strings into isolated system clusters...</span>}
                  {!isRunning && !outputDetails && <span className="text-gray-500 italic">Engine idle. Dispatched trace outcomes map context dynamically here.</span>}
                  {outputDetails && (
                    <div className="space-y-1 text-[11px]">
                      {outputDetails.compileOutput && <pre className="text-amber-400 whitespace-pre-wrap">{outputDetails.compileOutput}</pre>}
                      {outputDetails.stderr && <pre className="text-rose-400 whitespace-pre-wrap">{outputDetails.stderr}</pre>}
                      {outputDetails.stdout && <pre className="text-emerald-400 whitespace-pre-wrap">{outputDetails.stdout}</pre>}
                    </div>
                  )}
                </div>

                {outputDetails && !isRunning && (
                  <div className="flex items-center gap-4 text-[10px] text-gray-400 mt-2">
                    <span>Status: <b className="text-emerald-400">{outputDetails.verdict}</b></span>
                    <span className="flex items-center gap-0.5"><Cpu className="w-3 h-3"/> {outputDetails.time}s</span>
                    <span className="flex items-center gap-0.5"><HardDrive className="w-3 h-3"/> {outputDetails.memory} KB</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Workspace Snippet History Registry Module Block Container */}
        <div className={`col-span-1 rounded-lg border p-4 flex flex-col gap-3 ${theme === 'light' ? 'bg-white border-gray-300' : 'bg-[#161622] border-[#2b2b3d]'}`}>
          <h2 className={`font-black tracking-wider border-b pb-2 ${theme === 'light' ? 'text-gray-900 border-gray-200' : 'text-white border-[#2b2b3d]'}`}>SAVED_WORKSPACES</h2>
          <div className="flex-grow overflow-y-auto space-y-2 max-h-[250px] lg:max-h-none">
            {!token ? (
              <p className="text-gray-500 italic text-center pt-4">Sign in to save multiple workspaces securely across local and cloud environments.</p>
            ) : workspaceSnippets.length === 0 ? (
              <p className="text-gray-500 italic text-center pt-4">No structural configuration profiles indexed yet.</p>
            ) : (
              workspaceSnippets.map(snip => (
                <div 
                  key={snip._id}
                  onClick={() => {
                    if (snip.files && snip.files.length > 0) {
                      setTabs(snip.files.map((f, idx) => ({ ...f, id: String(idx + 1) })));
                      setActiveTabId('1');
                      notify(`Loaded workspace structure: "${snip.title}"`);
                    }
                  }}
                  className={`p-2.5 border rounded cursor-pointer transition group flex items-center justify-between ${theme === 'light' ? 'bg-gray-50 hover:bg-gray-100 border-gray-200' : 'bg-[#1e1e2e] hover:bg-[#252538] border-[#313244]'}`}
                >
                  <div className="truncate pr-2">
                    <div className="font-bold text-blue-400 truncate group-hover:text-blue-300">{snip.title}</div>
                    <div className="text-[10px] opacity-40">{snip.files?.length || 1} file tab(s)</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      {/* Account Authentication Interactive Overlay Window Portal Component */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className={`w-full max-w-sm border rounded-lg p-5 shadow-2xl font-mono relative ${theme === 'light' ? 'bg-white border-gray-300' : 'bg-[#161622] border-[#313244]'}`}>
            <button onClick={() => setShowAuthModal(false)} className="absolute top-3 right-3 text-gray-400 hover:text-white font-bold">✕</button>
            <h3 className={`text-sm font-black tracking-widest border-b pb-2 mb-4 ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
              {isRegistering ? 'INITIALIZE_NEW_PROFILE' : 'AUTHORIZE_SESSION_GRID'}
            </h3>
            
            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {isRegistering && (
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Username</label>
                  <input
                    type="text" required
                    className={`w-full p-2 border rounded focus:outline-none ${theme === 'light' ? 'bg-gray-50 border-gray-300' : 'bg-[#1e1e2e] border-[#313244] text-white'}`}
                    value={authForm.username} onChange={e => setAuthForm({...authForm, username: e.target.value})}
                  />
                </div>
              )}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Email Address</label>
                <input
                  type="email" required
                  className={`w-full p-2 border rounded focus:outline-none ${theme === 'light' ? 'bg-gray-50 border-gray-300' : 'bg-[#1e1e2e] border-[#313244] text-white'}`}
                  value={authForm.email} onChange={e => setAuthForm({...authForm, email: e.target.value})}
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Password Key String</label>
                <input
                  type="password" required
                  className={`w-full p-2 border rounded focus:outline-none ${theme === 'light' ? 'bg-gray-50 border-gray-300' : 'bg-[#1e1e2e] border-[#313244] text-white'}`}
                  value={authForm.password} onChange={e => setAuthForm({...authForm, password: e.target.value})}
                />
              </div>
              
              <button type="submit" className="w-full py-2 bg-blue-600 hover:bg-blue-500 font-bold text-white rounded transition shadow mt-2">
                {isRegistering ? 'EXECUTE REGISTRATION' : 'CONFIRM ACCESS'}
              </button>
            </form>

            <div className="text-center mt-4 border-t pt-3 border-gray-400/20">
              <button 
                onClick={() => setIsRegistering(prev => !prev)}
                className="text-blue-400 hover:underline text-[11px]"
              >
                {isRegistering ? 'Already indexed? Toggle login session portal' : 'Need profile arrays? Initialize new account registration mapping'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}