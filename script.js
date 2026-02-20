/* ================================================
   APEX — PROJECT MANAGER DASHBOARD JS
   Features: localStorage, Kanban DnD, Charts (Canvas),
             Analytics, Projects CRUD, Tasks CRUD
   ================================================ */

'use strict';

// ════════════════════════════════════════
// STATE & STORAGE
// ════════════════════════════════════════

const STORAGE_KEYS = { projects: 'apex-projects', tasks: 'apex-tasks', activity: 'apex-activity' };

function loadState(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
}

function saveState(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)); } catch {}
}

// ── Seed Data ────────────────────────────────────
const PROJECT_COLORS = ['#5b8ef8','#a78bfa','#34d399','#fbbf24','#f87171','#fb923c','#38bdf8','#e879f9'];

function seedData() {
  const projects = [
    { id:'p1', name:'Website Redesign', desc:'Complete overhaul of company website with new brand identity.', color:'#5b8ef8', status:'active', start:'2025-01-15', end:'2025-03-30', createdAt: Date.now()-20*86400000 },
    { id:'p2', name:'Mobile App v2', desc:'New features for the iOS and Android apps including dark mode.', color:'#a78bfa', status:'active', start:'2025-02-01', end:'2025-04-30', createdAt: Date.now()-15*86400000 },
    { id:'p3', name:'Data Pipeline', desc:'ETL pipeline for real-time analytics and reporting.', color:'#34d399', status:'active', start:'2025-01-20', end:'2025-03-15', createdAt: Date.now()-10*86400000 },
    { id:'p4', name:'Brand Guidelines', desc:'Visual identity documentation and style guide.', color:'#fbbf24', status:'completed', start:'2024-11-01', end:'2025-01-31', createdAt: Date.now()-60*86400000 },
    { id:'p5', name:'API Integration', desc:'Third-party payment and authentication API setup.', color:'#f87171', status:'on-hold', start:'2025-02-10', end:'2025-05-10', createdAt: Date.now()-5*86400000 },
  ];

  const now = Date.now();
  const day = 86400000;
  const tasks = [
    // Website Redesign
    { id:'t1',  projectId:'p1', title:'Design homepage wireframes', desc:'Create low-fi wireframes for 5 key pages.', status:'done',       priority:'high',     due: dateStr(now-8*day),  assignee:'AL', createdAt: now-18*day },
    { id:'t2',  projectId:'p1', title:'Build navigation component', desc:'Responsive nav with mobile hamburger.', status:'done',           priority:'medium',   due: dateStr(now-5*day),  assignee:'MB', createdAt: now-16*day },
    { id:'t3',  projectId:'p1', title:'Hero section animation',     desc:'GSAP scroll-triggered animations.',    status:'inprogress',     priority:'high',     due: dateStr(now+3*day),  assignee:'AL', createdAt: now-12*day },
    { id:'t4',  projectId:'p1', title:'SEO metadata setup',         desc:'Meta tags, OG images, sitemap.',        status:'todo',          priority:'medium',   due: dateStr(now+7*day),  assignee:'JK', createdAt: now-10*day },
    { id:'t5',  projectId:'p1', title:'Performance audit',          desc:'Lighthouse score > 90 on all pages.',  status:'todo',           priority:'low',      due: dateStr(now+14*day), assignee:'MB', createdAt: now-8*day  },
    { id:'t6',  projectId:'p1', title:'Cross-browser testing',      desc:'Test on Chrome, Firefox, Safari, Edge.',status:'review',        priority:'critical', due: dateStr(now+1*day),  assignee:'JK', createdAt: now-6*day  },
    // Mobile App
    { id:'t7',  projectId:'p2', title:'Dark mode implementation',   desc:'System preference + manual toggle.',   status:'inprogress',     priority:'high',     due: dateStr(now+5*day),  assignee:'RN', createdAt: now-14*day },
    { id:'t8',  projectId:'p2', title:'Push notification system',   desc:'Firebase integration for alerts.',     status:'todo',           priority:'critical', due: dateStr(now+2*day),  assignee:'AL', createdAt: now-11*day },
    { id:'t9',  projectId:'p2', title:'Offline mode support',       desc:'Cache key screens for offline use.',   status:'todo',           priority:'medium',   due: dateStr(now+10*day), assignee:'RN', createdAt: now-9*day  },
    { id:'t10', projectId:'p2', title:'App Store screenshots',      desc:'Design 5 promotional screenshots.',   status:'review',          priority:'low',      due: dateStr(now+4*day),  assignee:'MB', createdAt: now-7*day  },
    // Data Pipeline
    { id:'t11', projectId:'p3', title:'Schema design',              desc:'Define data models and relations.',    status:'done',           priority:'critical', due: dateStr(now-6*day),  assignee:'JK', createdAt: now-15*day },
    { id:'t12', projectId:'p3', title:'ETL job setup',              desc:'Airflow DAGs for nightly batch jobs.', status:'inprogress',     priority:'high',     due: dateStr(now+6*day),  assignee:'AL', createdAt: now-13*day },
    { id:'t13', projectId:'p3', title:'Dashboard queries',          desc:'Optimized SQL for main analytics UI.', status:'todo',           priority:'medium',   due: dateStr(now+9*day),  assignee:'JK', createdAt: now-7*day  },
    // Brand Guidelines
    { id:'t14', projectId:'p4', title:'Color palette documentation',desc:'Primary, secondary, semantic colors.', status:'done',           priority:'medium',   due: dateStr(now-20*day), assignee:'MB', createdAt: now-35*day },
    { id:'t15', projectId:'p4', title:'Typography guide',           desc:'Heading scales and body text rules.',  status:'done',           priority:'medium',   due: dateStr(now-15*day), assignee:'MB', createdAt: now-30*day },
    // API Integration
    { id:'t16', projectId:'p5', title:'OAuth 2.0 setup',           desc:'Auth flow with Google and GitHub.',    status:'todo',            priority:'critical', due: dateStr(now+12*day), assignee:'AL', createdAt: now-4*day  },
    { id:'t17', projectId:'p5', title:'Payment gateway testing',    desc:'Stripe sandbox end-to-end test.',      status:'todo',           priority:'high',     due: dateStr(now+15*day), assignee:'RN', createdAt: now-3*day  },
  ];

  const activity = [
    { id:'a1', text: 'Task <strong>Cross-browser testing</strong> moved to Review', color:'#a78bfa', time: Date.now()-3600000 },
    { id:'a2', text: 'New task <strong>Hero section animation</strong> created',     color:'#5b8ef8', time: Date.now()-7200000 },
    { id:'a3', text: 'Project <strong>Brand Guidelines</strong> marked completed',   color:'#34d399', time: Date.now()-86400000 },
    { id:'a4', text: 'Task <strong>Schema design</strong> moved to Done',            color:'#34d399', time: Date.now()-90000000 },
    { id:'a5', text: '<strong>API Integration</strong> project put on hold',         color:'#fbbf24', time: Date.now()-180000000 },
  ];

  saveState(STORAGE_KEYS.projects, projects);
  saveState(STORAGE_KEYS.tasks, tasks);
  saveState(STORAGE_KEYS.activity, activity);
  return { projects, tasks, activity };
}

// Load or seed
let { projects, tasks, activity } = (() => {
  const p = loadState(STORAGE_KEYS.projects, null);
  const t = loadState(STORAGE_KEYS.tasks, null);
  const a = loadState(STORAGE_KEYS.activity, null);
  if (p && t) return { projects: p, tasks: t, activity: a || [] };
  return seedData();
})();

// ── Helpers ──────────────────────────────────────
function uid() { return Math.random().toString(36).slice(2, 10); }
function dateStr(ts) { return new Date(ts).toISOString().slice(0,10); }
function todayStr() { return dateStr(Date.now()); }

function dueClass(due) {
  if (!due) return '';
  const today = new Date(); today.setHours(0,0,0,0);
  const d = new Date(due + 'T00:00:00');
  const diff = (d - today) / 86400000;
  if (diff < 0) return 'overdue';
  if (diff <= 2) return 'soon';
  return '';
}

function dueFmt(due) {
  if (!due) return '';
  const today = new Date(); today.setHours(0,0,0,0);
  const d = new Date(due + 'T00:00:00');
  const diff = Math.round((d - today) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  if (diff < 0) return `${Math.abs(diff)}d overdue`;
  if (diff <= 14) return `${diff}d left`;
  return d.toLocaleDateString('en-US', { month:'short', day:'numeric' });
}

function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s/60)}m ago`;
  if (s < 86400) return `${Math.floor(s/3600)}h ago`;
  return `${Math.floor(s/86400)}d ago`;
}

function projectById(id) { return projects.find(p => p.id === id); }
function tasksForProject(pid) { return tasks.filter(t => t.projectId === pid); }
function projectProgress(pid) {
  const ts = tasksForProject(pid);
  if (!ts.length) return 0;
  return Math.round((ts.filter(t => t.status === 'done').length / ts.length) * 100);
}

function addActivity(text, color) {
  activity.unshift({ id: uid(), text, color: color || '#5b8ef8', time: Date.now() });
  if (activity.length > 30) activity.pop();
  saveState(STORAGE_KEYS.activity, activity);
}

function toast(msg, type='success') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<div class="toast-dot"></div>${msg}`;
  document.getElementById('toast-container').appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

// ════════════════════════════════════════
// NAVIGATION
// ════════════════════════════════════════
let currentPage = 'dashboard';

function navigateTo(page) {
  currentPage = page;
  document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.page === page));
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === `page-${page}`));

  const titles = { dashboard:'Dashboard', projects:'Projects', tasks:'Tasks', analytics:'Analytics' };
  const subtitles = { dashboard:'Overview', projects:'All Projects', tasks:'Kanban Board', analytics:'Reports & Insights' };
  document.getElementById('page-title').textContent = titles[page];
  document.getElementById('breadcrumb').textContent = subtitles[page];

  if (page === 'dashboard') renderDashboard();
  if (page === 'projects') renderProjects();
  if (page === 'tasks') renderKanban();
  if (page === 'analytics') renderAnalytics();
}

document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', e => { e.preventDefault(); navigateTo(item.dataset.page); });
});

// ════════════════════════════════════════
// CHARTS (Pure Canvas)
// ════════════════════════════════════════

function clearCanvas(id) {
  const c = document.getElementById(id);
  if (!c) return null;
  const ctx = c.getContext('2d');
  c.width = c.offsetWidth || c.parentElement.clientWidth || 400;
  ctx.clearRect(0, 0, c.width, c.height);
  return { c, ctx, w: c.width, h: c.height };
}

function drawBarChart(id, labels, data, colors, opts={}) {
  const r = clearCanvas(id);
  if (!r) return;
  const { ctx, w, h } = r;
  const pad = { top:20, right:20, bottom:40, left:40 };
  const chartW = w - pad.left - pad.right;
  const chartH = h - pad.top - pad.bottom;
  const max = Math.max(...data, 1);
  const barW = (chartW / data.length) * 0.6;
  const gap = chartW / data.length;

  // Grid lines
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + chartH - (i / 4) * chartH;
    ctx.strokeStyle = '#1e2535';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(w - pad.right, y); ctx.stroke();
    ctx.fillStyle = '#374162';
    ctx.font = `10px JetBrains Mono, monospace`;
    ctx.textAlign = 'right';
    ctx.fillText(Math.round(i / 4 * max), pad.left - 6, y + 4);
  }

  // Bars
  data.forEach((v, i) => {
    const x = pad.left + i * gap + (gap - barW) / 2;
    const barH = (v / max) * chartH;
    const y = pad.top + chartH - barH;
    const color = Array.isArray(colors) ? colors[i % colors.length] : colors;

    // Glow
    const grad = ctx.createLinearGradient(0, y, 0, y + barH);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color + '44');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(x, y, barW, barH, [4, 4, 0, 0]);
    ctx.fill();

    // Label
    ctx.fillStyle = '#64748b';
    ctx.font = '10px Bricolage Grotesque, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(labels[i], x + barW/2, h - pad.bottom + 16);

    if (opts.showValues && v > 0) {
      ctx.fillStyle = '#e2e8f8';
      ctx.font = '11px JetBrains Mono, monospace';
      ctx.fillText(v, x + barW/2, y - 5);
    }
  });
}

function drawLineChart(id, labels, datasets, opts={}) {
  const r = clearCanvas(id);
  if (!r) return;
  const { ctx, w, h } = r;
  const pad = { top:20, right:20, bottom:40, left:44 };
  const chartW = w - pad.left - pad.right;
  const chartH = h - pad.top - pad.bottom;
  const allVals = datasets.flatMap(d => d.data);
  const max = Math.max(...allVals, 1);

  // Grid
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + chartH - (i / 4) * chartH;
    ctx.strokeStyle = '#1e2535'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(w - pad.right, y); ctx.stroke();
    ctx.fillStyle = '#374162'; ctx.font = '10px JetBrains Mono, monospace'; ctx.textAlign = 'right';
    ctx.fillText(Math.round(i / 4 * max), pad.left - 6, y + 4);
  }

  // X labels
  const step = chartW / (labels.length - 1);
  labels.forEach((lbl, i) => {
    ctx.fillStyle = '#64748b'; ctx.font = '10px Bricolage Grotesque, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(lbl, pad.left + i * step, h - pad.bottom + 16);
  });

  // Lines
  datasets.forEach(ds => {
    const pts = ds.data.map((v, i) => ({ x: pad.left + i * step, y: pad.top + chartH - (v / max) * chartH }));

    // Fill
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pad.top + chartH);
    pts.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(pts[pts.length-1].x, pad.top + chartH);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + chartH);
    grad.addColorStop(0, ds.color + '55');
    grad.addColorStop(1, ds.color + '00');
    ctx.fillStyle = grad;
    ctx.fill();

    // Line
    ctx.beginPath();
    pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.strokeStyle = ds.color; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke();

    // Dots
    pts.forEach(p => {
      ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI*2);
      ctx.fillStyle = ds.color; ctx.fill();
      ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, Math.PI*2);
      ctx.fillStyle = '#13171f'; ctx.fill();
    });
  });
}

function drawDonutChart(id, segments) {
  const r = clearCanvas(id);
  if (!r) return;
  const { ctx, w, h } = r;
  const cx = w / 2, cy = h / 2;
  const outerR = Math.min(w, h) / 2 - 10;
  const innerR = outerR * 0.6;
  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;
  let angle = -Math.PI / 2;

  segments.forEach(seg => {
    const sweep = (seg.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outerR, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = seg.color;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fillStyle = '#13171f';
    ctx.fill();
    angle += sweep;
  });

  // Center text
  const done = segments.find(s => s.label === 'Done');
  const pct = done ? Math.round((done.value / total) * 100) : 0;
  ctx.fillStyle = '#e2e8f8';
  ctx.font = `bold 22px JetBrains Mono, monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(`${pct}%`, cx, cy + 3);
  ctx.fillStyle = '#64748b';
  ctx.font = `11px Bricolage Grotesque, sans-serif`;
  ctx.fillText('done', cx, cy + 18);
}

function drawHorizontalBars(id, labels, data, colors) {
  const r = clearCanvas(id);
  if (!r) return;
  const { ctx, w, h } = r;
  const max = Math.max(...data, 1);
  const barH = 22;
  const gap = h / labels.length;
  const labelW = 100;
  const pad = { right: 40 };
  const trackW = w - labelW - pad.right;

  labels.forEach((lbl, i) => {
    const y = i * gap + (gap - barH) / 2;
    const barLen = (data[i] / max) * trackW;
    const color = colors[i % colors.length];

    ctx.fillStyle = '#1a1f2b';
    ctx.beginPath(); ctx.roundRect(labelW, y, trackW, barH, 4); ctx.fill();

    const grad = ctx.createLinearGradient(labelW, 0, labelW + barLen, 0);
    grad.addColorStop(0, color); grad.addColorStop(1, color + '99');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.roundRect(labelW, y, barLen, barH, 4); ctx.fill();

    ctx.fillStyle = '#64748b'; ctx.font = '12px Bricolage Grotesque, sans-serif';
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillText(lbl, labelW - 8, y + barH / 2);

    ctx.fillStyle = '#e2e8f8'; ctx.font = 'bold 11px JetBrains Mono, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(data[i], labelW + barLen + 8, y + barH / 2);
  });
}

// ════════════════════════════════════════
// DASHBOARD
// ════════════════════════════════════════
function renderDashboard() {
  renderKPIs();
  renderActivity();
  renderProgressChart();
  renderStatusChart();
  renderUpcomingDeadlines();
  renderPriorityBars();
}

function renderKPIs() {
  const total = tasks.length;
  const done = tasks.filter(t => t.status === 'done').length;
  const inprog = tasks.filter(t => t.status === 'inprogress').length;
  const overdue = tasks.filter(t => t.due && t.due < todayStr() && t.status !== 'done').length;

  const kpis = [
    { label:'Total Tasks',   value: total, change: `${done} completed`, up: true },
    { label:'In Progress',   value: inprog, change: 'active now', up: true },
    { label:'Completed',     value: done, change: `${total ? Math.round(done/total*100) : 0}% rate`, up: true },
    { label:'Overdue',       value: overdue, change: overdue > 0 ? 'needs attention' : 'all on track', up: overdue === 0 },
  ];

  const colors = ['#5b8ef8','#fbbf24','#34d399','#f87171'];
  document.getElementById('kpi-grid').innerHTML = kpis.map((k, i) => `
    <div class="kpi-card" style="animation-delay:${i*60}ms;border-top:2px solid ${colors[i]}">
      <div class="kpi-label">${k.label}</div>
      <div class="kpi-value" style="color:${colors[i]}">${k.value}</div>
      <div class="kpi-change ${k.up ? 'up' : 'neutral'}">
        ${k.up ? '↑' : '→'} ${k.change}
      </div>
    </div>
  `).join('');
}

function renderActivity() {
  const feed = document.getElementById('activity-feed');
  if (!activity.length) { feed.innerHTML = '<div style="color:var(--text-dim);font-size:0.8rem;text-align:center;padding:1rem">No activity yet</div>'; return; }
  feed.innerHTML = activity.slice(0, 8).map(a => `
    <div class="activity-item">
      <div class="activity-dot" style="background:${a.color}"></div>
      <div class="activity-text">${a.text}</div>
      <div class="activity-time">${timeAgo(a.time)}</div>
    </div>
  `).join('');
}

function renderProgressChart() {
  // Last 7 days task completions
  const days = Array.from({length:7}, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    return dateStr(d.getTime());
  });
  const labels = days.map(d => { const dd = new Date(d+'T00:00:00'); return dd.toLocaleDateString('en-US',{weekday:'short'}); });
  const data = days.map(d => tasks.filter(t => t.status==='done' && t.due === d).length + Math.floor(Math.random()*2));

  requestAnimationFrame(() => drawBarChart('chart-progress', labels, data, '#5b8ef8', { showValues: true }));
}

function renderStatusChart() {
  const statuses = [
    { label:'To Do',      key:'todo',       color:'#374162' },
    { label:'In Progress',key:'inprogress', color:'#fbbf24' },
    { label:'Review',     key:'review',     color:'#a78bfa' },
    { label:'Done',       key:'done',       color:'#34d399' },
  ];
  const segs = statuses.map(s => ({ ...s, value: tasks.filter(t => t.status === s.key).length }));

  requestAnimationFrame(() => {
    drawDonutChart('chart-status', segs);
    document.getElementById('donut-legend').innerHTML = segs.map(s => `
      <div class="legend-item">
        <div class="legend-dot" style="background:${s.color}"></div>
        ${s.label} <strong style="color:var(--text);margin-left:2px">${s.value}</strong>
      </div>
    `).join('');
  });
}

function renderUpcomingDeadlines() {
  const upcoming = tasks
    .filter(t => t.due && t.status !== 'done')
    .sort((a, b) => a.due.localeCompare(b.due))
    .slice(0, 4);

  const el = document.getElementById('upcoming-deadlines');
  if (!upcoming.length) { el.innerHTML = '<div style="color:var(--text-dim);font-size:0.8rem;text-align:center;padding:0.75rem">No upcoming deadlines</div>'; return; }
  el.innerHTML = upcoming.map(t => {
    const proj = projectById(t.projectId);
    const dc = dueClass(t.due);
    const color = dc === 'overdue' ? 'var(--red)' : dc === 'soon' ? 'var(--yellow)' : proj?.color || 'var(--accent)';
    return `
      <div class="deadline-item">
        <div class="deadline-bar" style="background:${color}"></div>
        <div class="deadline-info">
          <div class="deadline-title">${t.title}</div>
          <div class="deadline-project">${proj?.name || '—'}</div>
        </div>
        <div class="deadline-date" style="color:${color}">${dueFmt(t.due)}</div>
      </div>
    `;
  }).join('');
}

function renderPriorityBars() {
  const priorities = ['critical','high','medium','low'];
  const colors = { critical:'#f87171', high:'#fb923c', medium:'#fbbf24', low:'#34d399' };
  const counts = Object.fromEntries(priorities.map(p => [p, tasks.filter(t => t.priority === p && t.status !== 'done').length]));
  const max = Math.max(...Object.values(counts), 1);

  document.getElementById('priority-bars').innerHTML = priorities.map(p => `
    <div class="pbar-row">
      <div class="pbar-label">${p}</div>
      <div class="pbar-track"><div class="pbar-fill" style="width:${counts[p]/max*100}%;background:${colors[p]}"></div></div>
      <div class="pbar-count">${counts[p]}</div>
    </div>
  `).join('');
}

// ════════════════════════════════════════
// PROJECTS
// ════════════════════════════════════════
let projectFilter = 'all';

function renderProjects() {
  renderSidebarProjects();
  const filtered = projectFilter === 'all' ? projects : projects.filter(p => p.status === projectFilter);
  const grid = document.getElementById('projects-grid');

  if (!filtered.length) {
    grid.innerHTML = `<div class="projects-empty"><div class="empty-icon">📁</div><h3>No projects found</h3><p>Create your first project to get started.</p></div>`;
    return;
  }

  grid.innerHTML = filtered.map((proj, i) => {
    const progress = projectProgress(proj.id);
    const tc = tasksForProject(proj.id).length;
    const badgeClass = { active:'badge-active', completed:'badge-completed', 'on-hold':'badge-on-hold' }[proj.status] || 'badge-active';
    return `
      <div class="project-card" data-project-id="${proj.id}" style="animation-delay:${i*50}ms">
        <div style="position:absolute;top:0;left:0;right:0;height:3px;background:${proj.color};border-radius:12px 12px 0 0"></div>
        <div class="project-card-header">
          <div>
            <div class="project-name">${proj.name}</div>
          </div>
          <div class="project-status-badge ${badgeClass}">${proj.status.replace('-',' ')}</div>
        </div>
        <div class="project-desc">${proj.desc || 'No description.'}</div>
        <div class="project-progress-label">
          <span>Progress</span><span style="color:${proj.color}">${progress}%</span>
        </div>
        <div class="project-progress-bar">
          <div class="project-progress-fill" style="width:${progress}%;background:${proj.color}"></div>
        </div>
        <div class="project-meta">
          <span class="project-tasks-count">${tc} task${tc !== 1 ? 's' : ''}</span>
          ${proj.end ? `<span>Due ${new Date(proj.end+'T00:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'})}</span>` : ''}
        </div>
      </div>
    `;
  }).join('');

  grid.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('click', () => openProjectModal(card.dataset.projectId));
  });
}

function renderSidebarProjects() {
  const list = document.getElementById('sidebar-project-list');
  list.innerHTML = projects.slice(0, 6).map(p => `
    <div class="sidebar-project-item" data-project-id="${p.id}">
      <div class="project-dot" style="background:${p.color}"></div>
      <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.name}</span>
    </div>
  `).join('');

  list.querySelectorAll('.sidebar-project-item').forEach(item => {
    item.addEventListener('click', () => {
      navigateTo('tasks');
      document.getElementById('task-project-filter').value = item.dataset.projectId;
      renderKanban();
    });
  });
}

// Filter buttons
document.querySelectorAll('.filter-btn[data-filter]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn[data-filter]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    projectFilter = btn.dataset.filter;
    renderProjects();
  });
});

// ════════════════════════════════════════
// KANBAN
// ════════════════════════════════════════
let draggedTask = null;
let filterProjectId = 'all';
let filterPriority = 'all';

function renderKanban() {
  updateTaskFilters();
  const statuses = ['todo','inprogress','review','done'];
  let filtered = tasks;
  if (filterProjectId !== 'all') filtered = filtered.filter(t => t.projectId === filterProjectId);
  if (filterPriority !== 'all') filtered = filtered.filter(t => t.priority === filterPriority);

  statuses.forEach(status => {
    const cards = document.getElementById(`cards-${status}`);
    const count = document.getElementById(`count-${status}`);
    const statusTasks = filtered.filter(t => t.status === status);
    count.textContent = statusTasks.length;
    cards.innerHTML = statusTasks.map(t => buildTaskCard(t)).join('');

    // Drag events on cards
    cards.querySelectorAll('.task-card').forEach(card => {
      card.addEventListener('dragstart', onDragStart);
      card.addEventListener('dragend', onDragEnd);
      card.querySelector('.task-edit-btn')?.addEventListener('click', e => {
        e.stopPropagation();
        openTaskModal(card.dataset.taskId);
      });
    });

    // Drop zone
    cards.addEventListener('dragover', e => { e.preventDefault(); cards.classList.add('drag-over'); });
    cards.addEventListener('dragleave', () => cards.classList.remove('drag-over'));
    cards.addEventListener('drop', e => { e.preventDefault(); onDrop(status); });
  });
}

function buildTaskCard(task) {
  const proj = projectById(task.projectId);
  const dc = dueClass(task.due);
  return `
    <div class="task-card" draggable="true" data-task-id="${task.id}">
      <div class="task-card-top">
        <div class="task-card-title">${task.title}</div>
        <span class="priority-chip priority-${task.priority}">${task.priority}</span>
      </div>
      ${proj ? `<div class="task-card-project"><div class="project-dot" style="background:${proj.color}"></div>${proj.name}</div>` : ''}
      <div class="task-card-footer">
        ${task.due ? `<div class="task-due ${dc}">${dueFmt(task.due)}</div>` : '<div></div>'}
        <div style="display:flex;align-items:center;gap:0.4rem">
          ${task.assignee ? `<div class="task-assignee">${task.assignee.slice(0,2).toUpperCase()}</div>` : ''}
          <button class="task-edit-btn">✎</button>
        </div>
      </div>
    </div>
  `;
}

function onDragStart(e) {
  draggedTask = e.currentTarget.dataset.taskId;
  e.currentTarget.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
}

function onDragEnd(e) {
  e.currentTarget.classList.remove('dragging');
  document.querySelectorAll('.kanban-cards').forEach(c => c.classList.remove('drag-over'));
}

function onDrop(newStatus) {
  if (!draggedTask) return;
  const task = tasks.find(t => t.id === draggedTask);
  if (task && task.status !== newStatus) {
    const oldStatus = task.status;
    task.status = newStatus;
    saveState(STORAGE_KEYS.tasks, tasks);
    addActivity(`Task <strong>${task.title}</strong> moved to ${newStatus.replace('inprogress','In Progress').replace('todo','To Do').replace('review','Review').replace('done','Done')}`, '#a78bfa');
    renderKanban();
    if (currentPage === 'dashboard') renderDashboard();
    toast(`Moved to ${newStatus}`, 'success');
  }
  draggedTask = null;
}

function updateTaskFilters() {
  const sel = document.getElementById('task-project-filter');
  const current = sel.value;
  sel.innerHTML = '<option value="all">All Projects</option>' + projects.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
  if (current) sel.value = current;
}

document.getElementById('task-project-filter').addEventListener('change', e => { filterProjectId = e.target.value; renderKanban(); });
document.getElementById('task-priority-filter').addEventListener('change', e => { filterPriority = e.target.value; renderKanban(); });

// Kanban add buttons
document.querySelectorAll('.kanban-add-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    openTaskModal(null, btn.dataset.status);
  });
});

// ════════════════════════════════════════
// ANALYTICS
// ════════════════════════════════════════
function renderAnalytics() {
  // KPIs
  const total = tasks.length;
  const done = tasks.filter(t => t.status === 'done').length;
  const rate = total ? Math.round(done / total * 100) : 0;
  const overdue = tasks.filter(t => t.due && t.due < todayStr() && t.status !== 'done').length;
  const avgTasks = projects.length ? (total / projects.length).toFixed(1) : 0;

  document.getElementById('analytics-kpis').innerHTML = [
    { label:'Completion Rate', value:`${rate}%`, color:'#34d399' },
    { label:'Active Projects', value: projects.filter(p=>p.status==='active').length, color:'#5b8ef8' },
    { label:'Overdue Tasks',   value: overdue, color: overdue > 0 ? '#f87171' : '#34d399' },
    { label:'Avg Tasks/Project', value: avgTasks, color:'#a78bfa' },
  ].map((k, i) => `
    <div class="kpi-card" style="animation-delay:${i*60}ms;border-top:2px solid ${k.color}">
      <div class="kpi-label">${k.label}</div>
      <div class="kpi-value" style="color:${k.color}">${k.value}</div>
    </div>
  `).join('');

  // Trend chart (last 8 weeks mock + real)
  const weeks = Array.from({length:8}, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (7 - i) * 7);
    return d.toLocaleDateString('en-US',{month:'short',day:'numeric'});
  });
  const trendData = [2,3,5,4,7,6,8,done || 5].map((v,i) => Math.max(0, v + Math.floor(Math.random()*2)));

  requestAnimationFrame(() => {
    drawLineChart('chart-trend', weeks, [{ data: trendData, color: '#34d399' }]);

    // By project bar chart
    const projNames = projects.map(p => p.name.split(' ')[0]);
    const projCounts = projects.map(p => tasksForProject(p.id).length);
    const projColors = projects.map(p => p.color);
    drawBarChart('chart-by-project', projNames, projCounts, projColors, { showValues: true });

    // Priority donut → horizontal bars
    const priorities = ['Critical','High','Medium','Low'];
    const priColors = ['#f87171','#fb923c','#fbbf24','#34d399'];
    const priData = ['critical','high','medium','low'].map(p => tasks.filter(t => t.priority === p).length);
    drawHorizontalBars('chart-priority', priorities, priData, priColors);
  });

  // Project health
  const healthList = document.getElementById('project-health-list');
  healthList.innerHTML = projects.map(proj => {
    const ts = tasksForProject(proj.id);
    const progress = projectProgress(proj.id);
    const od = ts.filter(t => t.due && t.due < todayStr() && t.status !== 'done').length;
    return `
      <div class="health-row">
        <div class="health-name">${proj.name}</div>
        <div class="health-bar-track"><div class="health-bar-fill" style="width:${progress}%;background:${proj.color}"></div></div>
        <div class="health-stat"><strong>${progress}%</strong>done</div>
        <div class="health-stat"><strong>${ts.length}</strong>tasks</div>
        <div class="health-stat" style="color:${od>0?'var(--red)':'var(--green)'}"><strong>${od}</strong>overdue</div>
      </div>
    `;
  }).join('');
}

// ════════════════════════════════════════
// TASK MODAL
// ════════════════════════════════════════
let editingTaskId = null;

function openTaskModal(taskId, defaultStatus='todo') {
  editingTaskId = taskId;
  const task = taskId ? tasks.find(t => t.id === taskId) : null;

  document.getElementById('task-modal-title').textContent = task ? 'Edit Task' : 'New Task';
  document.getElementById('task-name-input').value = task?.title || '';
  document.getElementById('task-desc-input').value = task?.desc || '';
  document.getElementById('task-status-input').value = task?.status || defaultStatus;
  document.getElementById('task-priority-input').value = task?.priority || 'medium';
  document.getElementById('task-due-input').value = task?.due || '';
  document.getElementById('task-assignee-input').value = task?.assignee || '';

  // Project dropdown
  const pSel = document.getElementById('task-project-input');
  pSel.innerHTML = projects.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
  pSel.value = task?.projectId || projects[0]?.id || '';

  document.getElementById('task-delete-btn').style.display = task ? 'flex' : 'none';

  document.getElementById('task-modal-overlay').classList.remove('hidden');
  document.getElementById('task-name-input').focus();
}

function closeTaskModal() { document.getElementById('task-modal-overlay').classList.add('hidden'); }

document.getElementById('task-modal-close').addEventListener('click', closeTaskModal);
document.getElementById('task-cancel-btn').addEventListener('click', closeTaskModal);
document.getElementById('task-modal-overlay').addEventListener('click', e => { if (e.target === e.currentTarget) closeTaskModal(); });

document.getElementById('task-save-btn').addEventListener('click', () => {
  const name = document.getElementById('task-name-input').value.trim();
  if (!name) { document.getElementById('task-name-input').style.borderColor = 'var(--red)'; return; }
  document.getElementById('task-name-input').style.borderColor = '';

  const projectId = document.getElementById('task-project-input').value;
  const data = {
    title:    name,
    desc:     document.getElementById('task-desc-input').value.trim(),
    projectId,
    status:   document.getElementById('task-status-input').value,
    priority: document.getElementById('task-priority-input').value,
    due:      document.getElementById('task-due-input').value,
    assignee: document.getElementById('task-assignee-input').value.trim(),
  };

  if (editingTaskId) {
    Object.assign(tasks.find(t => t.id === editingTaskId), data);
    addActivity(`Task <strong>${data.title}</strong> updated`, '#fbbf24');
    toast('Task updated', 'success');
  } else {
    const newTask = { id: uid(), createdAt: Date.now(), ...data };
    tasks.push(newTask);
    addActivity(`New task <strong>${data.title}</strong> created`, '#5b8ef8');
    toast('Task created', 'success');
  }

  saveState(STORAGE_KEYS.tasks, tasks);
  closeTaskModal();
  if (currentPage === 'tasks') renderKanban();
  if (currentPage === 'dashboard') renderDashboard();
  if (currentPage === 'analytics') renderAnalytics();
});

document.getElementById('task-delete-btn').addEventListener('click', () => {
  if (!editingTaskId) return;
  const task = tasks.find(t => t.id === editingTaskId);
  if (!confirm(`Delete "${task?.title}"?`)) return;
  tasks = tasks.filter(t => t.id !== editingTaskId);
  saveState(STORAGE_KEYS.tasks, tasks);
  addActivity(`Task <strong>${task?.title}</strong> deleted`, '#f87171');
  toast('Task deleted', 'info');
  closeTaskModal();
  if (currentPage === 'tasks') renderKanban();
  if (currentPage === 'dashboard') renderDashboard();
});

// ════════════════════════════════════════
// PROJECT MODAL
// ════════════════════════════════════════
let editingProjectId = null;
let selectedColor = PROJECT_COLORS[0];

function openProjectModal(projectId) {
  editingProjectId = projectId;
  const proj = projectId ? projects.find(p => p.id === projectId) : null;

  document.getElementById('project-modal-title').textContent = proj ? 'Edit Project' : 'New Project';
  document.getElementById('project-name-input').value = proj?.name || '';
  document.getElementById('project-desc-input').value = proj?.desc || '';
  document.getElementById('project-status-input').value = proj?.status || 'active';
  document.getElementById('project-start-input').value = proj?.start || '';
  document.getElementById('project-end-input').value = proj?.end || '';
  selectedColor = proj?.color || PROJECT_COLORS[0];

  // Color swatches
  const picker = document.getElementById('project-color-picker');
  picker.innerHTML = PROJECT_COLORS.map(c => `
    <div class="color-swatch ${c === selectedColor ? 'selected' : ''}" data-color="${c}" style="background:${c}"></div>
  `).join('');
  picker.querySelectorAll('.color-swatch').forEach(sw => {
    sw.addEventListener('click', () => {
      picker.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('selected'));
      sw.classList.add('selected');
      selectedColor = sw.dataset.color;
    });
  });

  document.getElementById('project-delete-btn').style.display = proj ? 'flex' : 'none';
  document.getElementById('project-modal-overlay').classList.remove('hidden');
  document.getElementById('project-name-input').focus();
}

function closeProjectModal() { document.getElementById('project-modal-overlay').classList.add('hidden'); }

document.getElementById('project-modal-close').addEventListener('click', closeProjectModal);
document.getElementById('project-cancel-btn').addEventListener('click', closeProjectModal);
document.getElementById('project-modal-overlay').addEventListener('click', e => { if (e.target === e.currentTarget) closeProjectModal(); });

document.getElementById('project-save-btn').addEventListener('click', () => {
  const name = document.getElementById('project-name-input').value.trim();
  if (!name) { document.getElementById('project-name-input').style.borderColor = 'var(--red)'; return; }
  document.getElementById('project-name-input').style.borderColor = '';

  const data = {
    name,
    desc:   document.getElementById('project-desc-input').value.trim(),
    status: document.getElementById('project-status-input').value,
    color:  selectedColor,
    start:  document.getElementById('project-start-input').value,
    end:    document.getElementById('project-end-input').value,
  };

  if (editingProjectId) {
    Object.assign(projects.find(p => p.id === editingProjectId), data);
    addActivity(`Project <strong>${data.name}</strong> updated`, data.color);
    toast('Project updated', 'success');
  } else {
    const newProj = { id: uid(), createdAt: Date.now(), ...data };
    projects.push(newProj);
    addActivity(`New project <strong>${data.name}</strong> created`, data.color);
    toast('Project created', 'success');
  }

  saveState(STORAGE_KEYS.projects, projects);
  closeProjectModal();
  renderSidebarProjects();
  if (currentPage === 'projects') renderProjects();
  if (currentPage === 'tasks') renderKanban();
});

document.getElementById('project-delete-btn').addEventListener('click', () => {
  if (!editingProjectId) return;
  const proj = projects.find(p => p.id === editingProjectId);
  if (!confirm(`Delete "${proj?.name}" and all its tasks?`)) return;
  projects = projects.filter(p => p.id !== editingProjectId);
  tasks = tasks.filter(t => t.projectId !== editingProjectId);
  saveState(STORAGE_KEYS.projects, projects);
  saveState(STORAGE_KEYS.tasks, tasks);
  addActivity(`Project <strong>${proj?.name}</strong> deleted`, '#f87171');
  toast('Project deleted', 'info');
  closeProjectModal();
  renderSidebarProjects();
  if (currentPage === 'projects') renderProjects();
  if (currentPage === 'tasks') renderKanban();
});

// ════════════════════════════════════════
// GLOBAL CONTROLS
// ════════════════════════════════════════

// Global Add Task
document.getElementById('global-add-btn').addEventListener('click', () => openTaskModal(null));

// New Project buttons
document.getElementById('new-project-btn').addEventListener('click', () => openProjectModal(null));
document.getElementById('sidebar-new-project-btn').addEventListener('click', () => openProjectModal(null));
document.getElementById('new-task-btn').addEventListener('click', () => openTaskModal(null));

// Global Search
document.getElementById('global-search').addEventListener('input', e => {
  const q = e.target.value.toLowerCase().trim();
  if (!q) return;
  const matches = tasks.filter(t => t.title.toLowerCase().includes(q) || (t.desc||'').toLowerCase().includes(q));
  if (matches.length) {
    navigateTo('tasks');
    setTimeout(() => {
      document.querySelectorAll('.task-card').forEach(card => {
        const task = tasks.find(t => t.id === card.dataset.taskId);
        card.style.opacity = task && (task.title.toLowerCase().includes(q)) ? '1' : '0.3';
      });
    }, 100);
  }
});

// ESC close modals
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeTaskModal(); closeProjectModal(); }
});

// Resize → redraw charts
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (currentPage === 'dashboard') renderDashboard();
    if (currentPage === 'analytics') renderAnalytics();
  }, 200);
});

// ════════════════════════════════════════
// INIT
// ════════════════════════════════════════
navigateTo('dashboard');