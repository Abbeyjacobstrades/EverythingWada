'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Activity, AppWindow, ArrowDownUp, ArrowUpRight, Bell, BookOpen, BriefcaseBusiness,
  Check, ChevronDown, CircleHelp, Code2, Command, Compass, ExternalLink, Folder,
  FolderPlus, GraduationCap, Grid2X2, Heart, LayoutDashboard, List, LogOut, Menu,
  MoreHorizontal, Plus, Search, Settings, ShieldCheck, Sparkles, Star, Trash2,
  Wallet, X, Zap
} from 'lucide-react';

type Project = {
  id: string; name: string; url: string; description: string; category: string;
  icon: string; color: string; favorite: boolean; createdAt: number; lastOpened?: number;
};

const starterProjects: Project[] = [
  { id: 'wadalearn', name: 'Wadalearn', url: 'https://example.com', description: 'Education, exam preparation and admission guidance.', category: 'Education', icon: 'graduation', color: 'blue', favorite: true, createdAt: 1 },
  { id: 'wadaask', name: 'WadaAsk', url: 'https://example.com', description: 'An AI-powered question and learning platform.', category: 'Wada Inc.', icon: 'sparkles', color: 'violet', favorite: true, createdAt: 2 },
  { id: 'wadaguide', name: 'WadaGuide', url: 'https://example.com', description: 'Guidance and useful digital resources.', category: 'Wada Inc.', icon: 'compass', color: 'orange', favorite: false, createdAt: 3 },
  { id: 'wadachess', name: 'WadaChess', url: 'https://example.com', description: 'A digital home for chess learning and play.', category: 'Technology', icon: 'grid', color: 'slate', favorite: false, createdAt: 4 },
  { id: 'wadawealth', name: 'Wada Wealth', url: 'https://example.com', description: 'Financial knowledge, markets and investing.', category: 'Finance', icon: 'wallet', color: 'green', favorite: false, createdAt: 5 },
  { id: 'wadatek', name: 'WadaTek', url: 'https://example.com', description: 'Technology, software and digital products.', category: 'Technology', icon: 'code', color: 'cyan', favorite: false, createdAt: 6 },
];

const categories = ['Wada Inc.', 'Education', 'Finance', 'Technology', 'Personal Projects', 'Other'];
const iconMap: Record<string, typeof AppWindow> = { graduation: GraduationCap, sparkles: Sparkles, compass: Compass, grid: Grid2X2, wallet: Wallet, code: Code2, app: AppWindow, book: BookOpen, work: BriefcaseBusiness };
const colorMap: Record<string, string> = { blue: 'blue', violet: 'violet', orange: 'orange', slate: 'slate', green: 'green', cyan: 'cyan', rose: 'rose' };

function normalizeUrl(value: string) {
  const trimmed = value.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export default function Home() {
  const [projects, setProjects] = useState<Project[]>(starterProjects);
  const [activePage, setActivePage] = useState('Overview');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [toast, setToast] = useState('');
  const [form, setForm] = useState({ name: '', url: '', description: '', category: 'Wada Inc.', icon: 'app', color: 'blue' });

  useEffect(() => {
    try {
      const saved = localStorage.getItem('everythingwada-projects-v1');
      if (saved) setProjects(JSON.parse(saved));
    } catch { /* Start with the sample workspace if saved data is unavailable. */ }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem('everythingwada-projects-v1', JSON.stringify(projects));
  }, [projects, loaded]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const filtered = useMemo(() => {
    let result = [...projects];
    if (activePage === 'Favorites') result = result.filter(p => p.favorite);
    if (activePage === 'Recently Opened') result = result.filter(p => p.lastOpened).sort((a, b) => (b.lastOpened || 0) - (a.lastOpened || 0));
    if (activePage === 'Categories' && categoryFilter !== 'All') result = result.filter(p => p.category === categoryFilter);
    if (activePage === 'Monitoring') result = result;
    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter(p => `${p.name} ${p.description} ${p.category} ${p.url}`.toLowerCase().includes(q));
    }
    return result;
  }, [projects, activePage, categoryFilter, query]);

  const openProject = (project: Project) => {
    const opened = { ...project, lastOpened: Date.now() };
    setProjects(prev => prev.map(p => p.id === project.id ? opened : p));
    window.open(project.url, '_blank', 'noopener,noreferrer');
  };

  const startAdd = () => {
    setEditing(null);
    setForm({ name: '', url: '', description: '', category: 'Wada Inc.', icon: 'app', color: 'blue' });
    setModalOpen(true);
  };

  const startEdit = (project: Project) => {
    setEditing(project);
    setForm({ name: project.name, url: project.url, description: project.description, category: project.category, icon: project.icon, color: project.color });
    setMenuId(null);
    setModalOpen(true);
  };

  const saveProject = (e: React.FormEvent) => {
    e.preventDefault();
    const url = normalizeUrl(form.url);
    try { new URL(url); } catch { setToast('Please enter a valid website URL.'); return; }
    if (!form.name.trim()) { setToast('Please enter an application name.'); return; }
    if (editing) {
      setProjects(prev => prev.map(p => p.id === editing.id ? { ...p, ...form, name: form.name.trim(), url } : p));
      setToast('Application updated successfully.');
    } else {
      const project: Project = { id: crypto.randomUUID(), ...form, name: form.name.trim(), url, favorite: false, createdAt: Date.now() };
      setProjects(prev => [project, ...prev]);
      setToast('Application added to your workspace.');
    }
    setModalOpen(false);
  };

  const deleteProject = (project: Project) => {
    if (!window.confirm(`Remove ${project.name} from EverythingWada?`)) return;
    setProjects(prev => prev.filter(p => p.id !== project.id));
    setMenuId(null);
    setToast('Application removed.');
  };

  const toggleFavorite = (project: Project) => setProjects(prev => prev.map(p => p.id === project.id ? { ...p, favorite: !p.favorite } : p));

  const navGroups = [
    { label: 'WORKSPACE', items: [{ name: 'Overview', icon: LayoutDashboard }, { name: 'My Applications', icon: AppWindow }, { name: 'Categories', icon: Folder }, { name: 'Favorites', icon: Star }, { name: 'Recently Opened', icon: Activity }] },
    { label: 'MANAGEMENT', items: [{ name: 'Monitoring', icon: ShieldCheck }, { name: 'Settings', icon: Settings }] },
  ];

  const pageTitle = activePage === 'Overview' ? 'Overview' : activePage;
  const pageSubtitle = activePage === 'Overview' ? 'Here’s what’s happening across your digital workspace.' : activePage === 'Monitoring' ? 'Keep an eye on the availability of your websites.' : `Manage and explore your ${activePage.toLowerCase()}.`;

  return (
    <main className="app-shell">
      {mobileNav && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="brand"><div className="brand-mark">W<span>.</span></div><div><div className="brand-name">EverythingWada</div><div className="brand-caption">YOUR DIGITAL SPACE</div></div><button className="mobile-close icon-button" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
        <div className="workspace-switch"><div className="workspace-avatar">W</div><div className="workspace-copy"><strong>Wada Workspace</strong><span>Personal workspace</span></div><ChevronDown size={15} className="muted-icon"/></div>
        <nav className="side-nav">
          {navGroups.map(group => <div className="nav-group" key={group.label}><div className="nav-label">{group.label}</div>{group.items.map(item => { const Icon = item.icon; return <button key={item.name} className={`nav-item ${activePage === item.name ? 'active' : ''}`} onClick={() => { setActivePage(item.name); setMobileNav(false); setQuery(''); }}><Icon size={18}/><span>{item.name}</span>{item.name === 'My Applications' && <span className="nav-count">{projects.length}</span>}</button>; })}</div>)}
        </nav>
        <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><strong>Need a hand?</strong><p>Your digital workspace, all in one place.</p><button onClick={() => setToast('Help resources will be available in a future update.')}>Explore help <ArrowUpRight size={13}/></button></div><div className="profile-row"><div className="profile-avatar">W</div><div className="profile-copy"><strong>Workspace owner</strong><span>Administrator</span></div><button className="icon-button profile-more" aria-label="Profile options"><MoreHorizontal size={19}/></button></div></div>
      </aside>

      <section className="main-panel">
        <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu size={20}/></button><div className="breadcrumb">Workspace <span>/</span> <strong>{pageTitle}</strong></div></div><div className="topbar-right"><label className="top-search"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search anything..."/><kbd>⌘ K</kbd></label><button className="icon-button notification-button" aria-label="Notifications" onClick={() => setToast('You’re all caught up.')}><Bell size={18}/><i/></button><div className="top-avatar">W</div></div></header>

        <div className="content-wrap">
          <div className="page-heading"><div><div className="eyebrow"><Sparkles size={13}/> YOUR DIGITAL HEADQUARTERS</div><h1>{activePage === 'Overview' ? 'Good afternoon!' : pageTitle}</h1><p>{activePage === 'Overview' ? 'Welcome back. Everything you build, organized in one place.' : pageSubtitle}</p></div>{activePage !== 'Monitoring' && activePage !== 'Settings' && <button className="primary-button" onClick={startAdd}><Plus size={17}/> Add application</button>}</div>

          {activePage === 'Overview' && <>
            <section className="welcome-banner"><div className="welcome-copy"><div className="welcome-kicker"><span className="sparkle-dot"/> YOUR WORKSPACE, CONNECTED</div><h2>One hub. Everything Wada.</h2><p>Your websites, tools and ideas — all within reach.</p><button className="banner-button" onClick={() => setActivePage('My Applications')}>Explore applications <ArrowUpRight size={15}/></button></div><div className="banner-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit-center"><Command size={29}/></div><div className="orbit-node node-one"><GraduationCap size={17}/></div><div className="orbit-node node-two"><Code2 size={17}/></div><div className="orbit-node node-three"><Wallet size={17}/></div><div className="orbit-node node-four"><Sparkles size={17}/></div></div></section>
            <section className="stats-grid"><StatCard icon={<AppWindow size={18}/>} label="Total applications" value={projects.length.toString().padStart(2, '0')} note="In your workspace" tone="blue"/><StatCard icon={<Folder size={18}/>} label="Categories" value={new Set(projects.map(p => p.category)).size.toString().padStart(2, '0')} note="Organizing your projects" tone="violet"/><StatCard icon={<Star size={18}/>} label="Favorites" value={projects.filter(p => p.favorite).length.toString().padStart(2, '0')} note="Your pinned applications" tone="amber"/><StatCard icon={<Activity size={18}/>} label="Recently opened" value={projects.filter(p => p.lastOpened).length.toString().padStart(2, '0')} note="Applications visited" tone="green"/></section>
          </>}

          {activePage === 'Settings' ? <SettingsPanel onToast={setToast}/> : <>
            <div className="section-toolbar"><div><h2>{activePage === 'Overview' ? 'Your applications' : activePage === 'Monitoring' ? 'Website monitoring' : activePage === 'Categories' ? 'Browse by category' : activePage === 'Favorites' ? 'Your favorites' : activePage === 'Recently Opened' ? 'Recently opened' : 'All applications'}</h2><p>{activePage === 'Overview' ? 'Jump back into your projects.' : `${filtered.length} ${filtered.length === 1 ? 'application' : 'applications'} found`}</p></div><div className="toolbar-actions">{activePage === 'Categories' && <select className="filter-select" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}><option>All</option>{categories.map(c => <option key={c}>{c}</option>)}</select>}<div className="view-toggle"><button className={view === 'grid' ? 'selected' : ''} onClick={() => setView('grid')} aria-label="Grid view"><Grid2X2 size={16}/></button><button className={view === 'list' ? 'selected' : ''} onClick={() => setView('list')} aria-label="List view"><List size={17}/></button></div><button className="sort-button" onClick={() => setProjects(prev => [...prev].reverse())}><ArrowDownUp size={15}/> Sort</button></div></div>

            {activePage === 'Categories' && <div className="category-pills"><button className={categoryFilter === 'All' ? 'chosen' : ''} onClick={() => setCategoryFilter('All')}>All categories</button>{Array.from(new Set([...categories, ...projects.map(p => p.category)])).map(c => <button key={c} className={categoryFilter === c ? 'chosen' : ''} onClick={() => setCategoryFilter(c)}>{c}<span>{projects.filter(p => p.category === c).length}</span></button>)}</div>}

            {activePage === 'Monitoring' && <div className="monitor-note"><div className="monitor-note-icon"><ShieldCheck size={19}/></div><div><strong>Monitoring foundation</strong><p>Website availability checks require a server-side monitoring service. Status is shown as unknown until that integration is configured. This avoids incorrectly reporting sites as offline due to browser security restrictions.</p></div></div>}

            {filtered.length > 0 ? <div className={view === 'grid' ? 'apps-grid' : 'apps-list'}>{filtered.map(project => <ProjectCard key={project.id} project={project} list={view === 'list'} menuOpen={menuId === project.id} onOpen={() => openProject(project)} onFavorite={() => toggleFavorite(project)} onMenu={() => setMenuId(menuId === project.id ? null : project.id)} onEdit={() => startEdit(project)} onDelete={() => deleteProject(project)} showStatus={activePage === 'Monitoring'}/>)}</div> : <div className="empty-state"><div className="empty-icon"><AppWindow size={25}/></div><h3>{query ? 'No matching applications' : activePage === 'Favorites' ? 'No favorites yet' : activePage === 'Recently Opened' ? 'Nothing opened yet' : 'Your workspace is ready'}</h3><p>{query ? 'Try another search term or clear your search.' : 'Add a website or application to start building your digital headquarters.'}</p>{!query && <button className="primary-button" onClick={startAdd}><Plus size={16}/> Add your first application</button>}</div>}
          </>}

          <footer className="footer"><span>© {new Date().getFullYear()} EverythingWada</span><span>One Hub. Everything Wada.</span><span className="footer-status"><i/> Workspace ready</span></footer>
        </div>
      </section>

      {modalOpen && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModalOpen(false); }}><form className="project-modal" onSubmit={saveProject}><div className="modal-heading"><div><div className="modal-eyebrow">WORKSPACE LIBRARY</div><h2>{editing ? 'Edit application' : 'Add an application'}</h2><p>Save a website so you can find and launch it anytime.</p></div><button type="button" className="icon-button" onClick={() => setModalOpen(false)}><X size={19}/></button></div><div className="form-field"><label htmlFor="app-name">Application name <span>*</span></label><input id="app-name" autoFocus required placeholder="e.g. WadaLearn" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}/></div><div className="form-field"><label htmlFor="app-url">Website URL <span>*</span></label><input id="app-url" required placeholder="https://example.com" value={form.url} onChange={e => setForm({ ...form, url: e.target.value })}/><small>Include your website address. We’ll add https:// if needed.</small></div><div className="form-field"><label htmlFor="app-description">Description</label><textarea id="app-description" rows={3} placeholder="What is this application used for?" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}/></div><div className="form-row"><div className="form-field"><label htmlFor="app-category">Category</label><select id="app-category" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{categories.map(c => <option key={c}>{c}</option>)}{!categories.includes(form.category) && <option>{form.category}</option>}</select></div><div className="form-field"><label htmlFor="app-icon">Icon</label><select id="app-icon" value={form.icon} onChange={e => setForm({ ...form, icon: e.target.value })}><option value="app">App window</option><option value="graduation">Education</option><option value="code">Technology</option><option value="wallet">Finance</option><option value="sparkles">AI / Tools</option><option value="compass">Guide</option><option value="book">Learning</option><option value="work">Business</option></select></div></div><div className="form-field"><label>Icon colour</label><div className="color-options">{Object.keys(colorMap).map(c => <button type="button" key={c} aria-label={`${c} icon colour`} className={`color-choice ${c} ${form.color === c ? 'chosen' : ''}`} onClick={() => setForm({ ...form, color: c })}>{form.color === c && <Check size={13}/>}</button>)}</div></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModalOpen(false)}>Cancel</button><button type="submit" className="primary-button"><Check size={16}/>{editing ? 'Save changes' : 'Add application'}</button></div></form></div>}
      {toast && <div className="toast"><Check size={16}/>{toast}</div>}
    </main>
  );
}

function StatCard({ icon, label, value, note, tone }: { icon: React.ReactNode; label: string; value: string; note: string; tone: string }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-value">{value}</div><div className="stat-label">{label}</div><div className="stat-note">{note}</div></div>;
}

function ProjectCard({ project, list, menuOpen, onOpen, onFavorite, onMenu, onEdit, onDelete, showStatus }: { project: Project; list: boolean; menuOpen: boolean; onOpen: () => void; onFavorite: () => void; onMenu: () => void; onEdit: () => void; onDelete: () => void; showStatus: boolean }) {
  const Icon = iconMap[project.icon] || AppWindow;
  return <article className={`project-card ${list ? 'list-card' : ''}`}><div className={`project-icon ${colorMap[project.color] || 'blue'}`}><Icon size={22}/></div><div className="project-info"><div className="project-title-row"><h3>{project.name}</h3><span className="category-tag">{project.category}</span></div><p>{project.description || 'No description added yet.'}</p><div className="project-meta"><span className="url-text"><ExternalLink size={12}/>{project.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>{showStatus && <span className="status-unknown"><i/> Status unknown</span>}</div></div><div className="project-actions"><button className={`icon-button favorite-button ${project.favorite ? 'is-favorite' : ''}`} onClick={onFavorite} aria-label={project.favorite ? 'Remove from favorites' : 'Add to favorites'}><Star size={17} fill={project.favorite ? 'currentColor' : 'none'}/></button><button className="launch-button" onClick={onOpen}>Open <ArrowUpRight size={14}/></button><div className="menu-wrap"><button className="icon-button" onClick={onMenu} aria-label="More options"><MoreHorizontal size={19}/></button>{menuOpen && <div className="context-menu"><button onClick={onEdit}><Settings size={14}/> Edit details</button><button className="danger-action" onClick={onDelete}><Trash2 size={14}/> Remove</button></div>}</div></div></article>;
}

function SettingsPanel({ onToast }: { onToast: (message: string) => void }) {
  return <div className="settings-layout"><div className="settings-intro"><div className="settings-icon"><Settings size={22}/></div><div><h2>Workspace settings</h2><p>Manage the preferences for your EverythingWada workspace.</p></div></div><div className="settings-card"><div><strong>Workspace identity</strong><p>Customize how your workspace is presented.</p></div><div className="settings-setting"><div><strong>Workspace name</strong><span>Wada Workspace</span></div><button className="secondary-button small" onClick={() => onToast('Workspace naming will be configurable in a future update.')}>Edit</button></div><div className="settings-setting"><div><strong>Appearance</strong><span>Light theme</span></div><span className="preference-pill">Default</span></div><div className="settings-setting"><div><strong>Default landing page</strong><span>Overview</span></div><span className="preference-pill">Selected</span></div></div><div className="settings-card"><div><strong>Data & privacy</strong><p>Your current starter workspace stores application records in this browser.</p></div><div className="settings-setting"><div><strong>Local workspace storage</strong><span>Saved on this device using browser storage.</span></div><span className="status-unknown"><i/> Local</span></div><div className="settings-setting"><div><strong>Cloud sync</strong><span>Connect a database to sync across devices and users.</span></div><span className="coming-soon">Next phase</span></div></div><div className="settings-tip"><Zap size={17}/><span><strong>Coming next:</strong> Secure sign-in, cloud database, and workspace sync.</span></div></div>;
}
