// CampusPulse MVP – Mobile-first SPA Router
import './mockData.js';
import state from './state.js';
import {
    getEventCardHTML,
    getEventModalDetailHTML,
    getLoginHTML,
    getRegisterHTML,
    getCreateEventHTML,
    getDashboardHTML,
    getMapHTML,
    getStoriesHTML,
    getMediaWallHTML,
    getOrganizationsHTML,
    getSpinnerHTML
} from './components.js';

/* ──────────── Helpers ──────────── */
function debounce(fn, ms) {
    let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}
function toggleTheme() {
    const isLight = document.documentElement.classList.contains('light-mode');
    if (isLight) {
        document.documentElement.classList.remove('light-mode');
        document.documentElement.classList.add('dark-mode');
        localStorage.setItem('cp_theme', 'dark');
    } else {
        document.documentElement.classList.add('light-mode');
        document.documentElement.classList.remove('dark-mode');
        localStorage.setItem('cp_theme', 'light');
    }
}
function showSpinner() {
    if (document.getElementById('app-spinner')) return;
    const el = document.createElement('div');
    el.id = 'app-spinner'; el.className = 'spinner-overlay';
    el.innerHTML = '<div class="spinner"></div>';
    document.body.appendChild(el);
}
function hideSpinner() { document.getElementById('app-spinner')?.remove(); }

/* ── Toast notification ── */
function showToast(msg, duration = 3000) {
    const t = document.createElement('div');
    t.className = 'cp-toast';
    t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, duration);
}

/* ── Notifications ── */
const NOTIF_KEY = 'cp_notifications';
function getNotifs() { return JSON.parse(localStorage.getItem(NOTIF_KEY) || '[]'); }
function saveNotifs(n) { localStorage.setItem(NOTIF_KEY, JSON.stringify(n)); }
function addNotif(icon, title, body) {
    const notifs = getNotifs();
    notifs.unshift({ id: Date.now(), icon, title, body, read: false, ts: Date.now() });
    if (notifs.length > 30) notifs.pop();
    saveNotifs(notifs);
    updateNotifBadge();
}
function updateNotifBadge() {
    const count = getNotifs().filter(n => !n.read).length;
    const badge = document.getElementById('notif-badge');
    if (!badge) return;
    badge.textContent = count > 9 ? '9+' : count;
    badge.style.display = count > 0 ? 'flex' : 'none';
}
function renderNotifPanel() {
    const existing = document.getElementById('notif-panel');
    if (existing) { existing.remove(); return; } // toggle
    const notifs = getNotifs();
    // Mark all read
    notifs.forEach(n => n.read = true);
    saveNotifs(notifs);
    updateNotifBadge();
    const panel = document.createElement('div');
    panel.id = 'notif-panel';
    panel.className = 'notif-panel';
    panel.innerHTML = `
        <div class="notif-header">
            <span>🔔 Notifications</span>
            <button id="notif-clear" style="font-size:0.75rem;color:var(--primary);background:none;border:none;cursor:pointer;">Clear all</button>
        </div>
        <div class="notif-list">
            ${notifs.length ? notifs.map(n => `
                <div class="notif-item">
                    <div class="notif-icon">${n.icon}</div>
                    <div class="notif-body">
                        <div class="notif-title">${n.title}</div>
                        <div class="notif-desc">${n.body}</div>
                        <div class="notif-time">${timeAgo(n.ts)}</div>
                    </div>
                </div>`).join('') : `<div class="notif-empty">🎉 You're all caught up!</div>`}
        </div>
    `;
    document.body.appendChild(panel);
    document.getElementById('notif-clear')?.addEventListener('click', () => {
        saveNotifs([]);
        updateNotifBadge();
        panel.remove();
    });
    // Close when clicking outside
    setTimeout(() => {
        document.addEventListener('click', function outside(e) {
            if (!panel.contains(e.target) && !e.target.closest('#notif-bell')) {
                panel.remove();
                document.removeEventListener('click', outside);
            }
        });
    }, 100);
}
function timeAgo(ts) {
    const diff = Math.floor((Date.now() - ts) / 1000);
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff/3600)}h ago`;
    return `${Math.floor(diff/86400)}d ago`;
}
// Seed some notifications for demo
(function seedNotifs() {
    if (getNotifs().length === 0) {
        addNotif('🎉', 'New event near you', 'CS Night Party 2026 is happening this Friday at Trenchard Hall');
        addNotif('❤️', '47 people are interested', 'Your event “Tech Summit UI” is trending on campus');
        addNotif('📸', 'Photos uploaded', 'Chioma posted 3 new photos from last week’s hackathon');
        addNotif('📊', 'Weekly digest', 'This week: 12 events, 340 RSVPs across campus');
    }
})();

/* ──────────── Restore theme + auto night mode ──────────── */
function applyTheme() {
    const saved = localStorage.getItem('cp_theme');
    if (saved === 'light') {
        document.documentElement.classList.add('light-mode');
        document.documentElement.classList.remove('dark-mode');
    } else if (saved === 'dark') {
        document.documentElement.classList.add('dark-mode');
        document.documentElement.classList.remove('light-mode');
    } else {
        // Auto: dark between 7pm (19:00) and 6am (06:00)
        const hr = new Date().getHours();
        const isNight = hr >= 19 || hr < 6;
        document.documentElement.classList.toggle('dark-mode', isNight);
        document.documentElement.classList.toggle('light-mode', !isNight);
    }
}
applyTheme();
// Re-check every minute in case the app is left open across 7pm
setInterval(applyTheme, 60000);

/* ──────────── DOM refs ──────────── */
const appEl   = document.getElementById('app');
const modalOverlay = document.getElementById('event-modal-overlay');
const modalInner   = document.getElementById('modal-inner-content');
const modalClose   = document.getElementById('modal-close-btn');
const userWidget   = document.getElementById('user-nav-widget');
const themeBtn     = document.getElementById('theme-toggle-btn');
const bottomNav    = document.getElementById('bottom-nav');

/* ──────────── App state ──────────── */
let currentView = 'feed';
let activeCategory = 'All';
let searchQuery = '';
let editingEventId = null;

/* ──────────── Init ──────────── */
function init() {
    state.subscribe(() => {
        renderUserWidget();
        renderActiveView();
        syncNavTabs();
    });

    // Theme toggle
    if (themeBtn) {
        updateThemeIcon();
        themeBtn.addEventListener('click', () => { toggleTheme(); updateThemeIcon(); });
    }

    // Modal close
    modalClose?.addEventListener('click', closeModal);
    modalOverlay?.addEventListener('click', e => { if (e.target === modalOverlay) closeModal(); });

    // Notification bell
    const notifBell = document.getElementById('notif-bell');
    notifBell?.addEventListener('click', renderNotifPanel);
    updateNotifBadge();

    // Bottom nav tabs
    bottomNav?.querySelectorAll('.nav-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const view = tab.dataset.view;
            if (!view) return;
            if (view === 'create-event') {
                editingEventId = null;
                if (!state.currentUser) { navigateTo('auth-login'); return; }
            }
            navigateTo(view);
        });
    });

    // Hash routing
    window.addEventListener('hashchange', handleHash);
    handleHash();
    renderUserWidget();
}

function updateThemeIcon() {
    if (!themeBtn) return;
    const isLight = document.documentElement.classList.contains('light-mode');
    themeBtn.innerHTML = isLight ? '<i class="fa-regular fa-moon"></i>' : '<i class="fa-regular fa-sun"></i>';
}

function navigateTo(view) {
    currentView = view;
    window.location.hash = `#/${view}`;
}

function handleHash() {
    const hash = window.location.hash;
    const routeMap = {
        '#/feed': 'feed',
        '#/map': 'map',
        '#/media': 'media',
        '#/create-event': 'create-event',
        '#/profile': 'profile',
        '#/dashboard': 'dashboard',
        '#/auth-login': 'auth-login',
        '#/auth-register': 'auth-register',
    };
    currentView = routeMap[hash] ?? 'feed';

    // Guard dashboard/create-event
    if ((currentView === 'dashboard' || currentView === 'create-event') && !state.currentUser) {
        currentView = 'auth-login';
    }
    renderActiveView();
    syncNavTabs();
}

function syncNavTabs() {
    const tabMap = { feed: 'tab-feed', map: 'tab-map', media: 'tab-media', profile: 'tab-profile', 'create-event': 'tab-post' };
    bottomNav?.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    const activeId = tabMap[currentView];
    if (activeId) document.getElementById(activeId)?.classList.add('active');
}

/* ──────────── User Widget ──────────── */
function renderUserWidget() {
    if (!userWidget) return;
    const user = state.currentUser;
    if (!user) {
        userWidget.innerHTML = `<button class="btn-primary" id="top-signin-btn" style="padding:8px 16px;font-size:0.82rem;width:auto;border-radius:20px;margin-top:0;">Sign In</button>`;
        document.getElementById('top-signin-btn')?.addEventListener('click', () => navigateTo('auth-login'));
    } else {
        userWidget.innerHTML = `<div class="user-avatar-btn" id="top-avatar-btn" title="${user.name}">${user.name.charAt(0).toUpperCase()}</div>`;
        document.getElementById('top-avatar-btn')?.addEventListener('click', () => navigateTo('profile'));
    }
}

/* ──────────── View router ──────────── */
function renderActiveView() {
    appEl.innerHTML = '';
    switch (currentView) {
        case 'feed':         renderFeed(); break;
        case 'map':          renderMap(); break;
        case 'media':        renderMedia(); break;
        case 'create-event': renderCreateEvent(); break;
        case 'profile':      renderProfile(); break;
        case 'dashboard':    renderDashboard(); break;
        case 'auth-login':   renderLogin(); break;
        case 'auth-register':renderRegister(); break;
        default:             renderFeed();
    }
}

/* ──────────── STORIES ──────────── */

// Seed demo story users from mockData users if none exist
function getStoryUsers() {
    const users = state.getUsers();
    // Give each user a "story" — in a real app this would be time-gated
    return users.map(u => ({
        id: u.id,
        name: u.name,
        username: u.name.split(' ')[0].toLowerCase() + '...',
        avatar: null, // no real photos; use initials
        initial: u.name.charAt(0).toUpperCase(),
        viewed: false
    }));
}

let viewedStories = JSON.parse(localStorage.getItem('cp_viewed_stories') || '[]');

function markViewed(userId) {
    if (!viewedStories.includes(userId)) {
        viewedStories.push(userId);
        localStorage.setItem('cp_viewed_stories', JSON.stringify(viewedStories));
    }
}

function renderStoriesBar() {
    const stories = getStoryUsers();
    const bar = document.getElementById('stories-bar');
    if (!bar) return;

    const bubblesHTML = stories.map((s, i) => {
        const isViewed = viewedStories.includes(s.id);
        return `
        <div class="story-bubble ${isViewed ? 'viewed' : ''}" data-story-index="${i}">
            <div class="story-ring">
                <div class="story-inner">
                    <div class="story-avatar-init">${s.initial}</div>
                </div>
            </div>
            <span class="story-name">${s.name.split(' ')[0].toLowerCase().substring(0,9)}...</span>
        </div>`;
    }).join('');

    bar.innerHTML = `
        <div class="stories-bar">
            <div class="stories-scroll" id="stories-scroll">${bubblesHTML}</div>
            <button class="stories-more-btn" id="stories-more-btn"><i class="fa-solid fa-chevron-right"></i></button>
        </div>
    `;

    // Attach click listeners
    bar.querySelectorAll('.story-bubble').forEach(bubble => {
        bubble.addEventListener('click', () => {
            const idx = parseInt(bubble.dataset.storyIndex);
            openStoryViewer(stories, idx);
        });
    });

    document.getElementById('stories-more-btn')?.addEventListener('click', () => {
        document.getElementById('stories-scroll')?.scrollBy({ left: 200, behavior: 'smooth' });
    });
}

let storyViewerTimer = null;

function openStoryViewer(stories, startIndex) {
    let current = startIndex;

    function buildViewer(idx) {
        const s = stories[idx];
        markViewed(s.id);

        // refresh ring on the bar
        const bubble = document.querySelector(`.story-bubble[data-story-index="${idx}"]`);
        if (bubble) bubble.classList.add('viewed');

        const progressBars = stories.map((_, i) =>
            `<div class="story-progress-bar"><div class="story-progress-fill ${i < idx ? 'done' : i === idx ? 'animating' : ''}" id="spf-${i}"></div></div>`
        ).join('');

        const overlay = document.createElement('div');
        overlay.className = 'story-viewer-overlay';
        overlay.id = 'story-viewer';
        overlay.innerHTML = `
            <div class="story-viewer-progress-bars">${progressBars}</div>
            <div class="story-viewer-header">
                <div class="story-viewer-avatar-init">${s.initial}</div>
                <span class="story-viewer-username">${s.name}</span>
                <span class="story-viewer-time">now</span>
                <button class="story-viewer-close" id="sv-close"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:${randomGradient(s.initial)}">
                <span style="font-size:6rem;font-weight:900;color:rgba(255,255,255,0.15);font-family:var(--font-display)">${s.initial}</span>
            </div>
            <div class="story-viewer-tap-left" id="sv-tap-left"></div>
            <div class="story-viewer-tap-right" id="sv-tap-right"></div>
        `;

        document.body.appendChild(overlay);

        // Auto-advance after 5s
        clearTimeout(storyViewerTimer);
        storyViewerTimer = setTimeout(() => advance(1), 5000);

        // Controls
        document.getElementById('sv-close').addEventListener('click', closeViewer);
        document.getElementById('sv-tap-right').addEventListener('click', () => advance(1));
        document.getElementById('sv-tap-left').addEventListener('click', () => advance(-1));
    }

    function advance(dir) {
        clearTimeout(storyViewerTimer);
        document.getElementById('story-viewer')?.remove();
        const next = current + dir;
        if (next < 0 || next >= stories.length) { closeViewer(); return; }
        current = next;
        buildViewer(current);
    }

    function closeViewer() {
        clearTimeout(storyViewerTimer);
        document.getElementById('story-viewer')?.remove();
    }

    buildViewer(current);
}

function randomGradient(seed) {
    const gradients = [
        'linear-gradient(135deg,#667eea,#764ba2)',
        'linear-gradient(135deg,#f093fb,#f5576c)',
        'linear-gradient(135deg,#4facfe,#00f2fe)',
        'linear-gradient(135deg,#43e97b,#38f9d7)',
        'linear-gradient(135deg,#fa709a,#fee140)',
        'linear-gradient(135deg,#a18cd1,#fbc2eb)',
        'linear-gradient(135deg,#fd7979,#ff6a00)',
    ];
    return gradients[seed.charCodeAt(0) % gradients.length];
}

/* ──────────── FEED ──────────── */
function renderFeed() {
    const user = state.currentUser;
    const greeting = user ? `Hey, <span>${user.name.split(' ')[0]}</span> 👋` : `What's on <span>campus?</span>`;

    appEl.innerHTML = `
        <div class="feed-page">
            <div class="feed-top">
                <h1 class="feed-greeting">${greeting}</h1>
                <div class="search-bar">
                    <i class="fa-solid fa-magnifying-glass"></i>
                    <input type="text" id="feed-search" placeholder="Search events, venues..." value="${searchQuery}" autocomplete="off">
                </div>
            </div>
            <div id="stories-bar"></div>
            <div class="chip-row" id="chip-row"></div>
            <div id="feed-content"></div>
        </div>
    `;

    // Category chips
    const categories = ['All','Parties','Tech','Fellowships','Sports','Seminars'];
    const chipRow = document.getElementById('chip-row');
    categories.forEach(cat => {
        const btn = document.createElement('button');
        btn.className = 'chip' + (activeCategory === cat ? ' active' : '');
        btn.textContent = cat;
        btn.addEventListener('click', () => {
            activeCategory = cat;
            chipRow.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            renderFeedContent();
        });
        chipRow.appendChild(btn);
    });

    // Search
    const searchInput = document.getElementById('feed-search');
    searchInput?.addEventListener('input', debounce(e => {
        searchQuery = e.target.value.toLowerCase();
        renderFeedContent();
    }, 280));

    renderStoriesBar();
    renderFeedContent();
}

function renderFeedContent() {
    const container = document.getElementById('feed-content');
    if (!container) return;
    container.innerHTML = '';

    const all = state.getEvents();
    const filtered = all.filter(ev => {
        const catOk = activeCategory === 'All' || ev.category === activeCategory;
        const q = searchQuery;
        const searchOk = !q || [ev.title, ev.description, ev.organizer, ev.venue].some(f => f.toLowerCase().includes(q));
        return catOk && searchOk;
    });

    if (!filtered.length) {
        container.innerHTML = `<div class="empty-state"><i class="fa-regular fa-folder-open"></i><p>No events match your search. Try a different filter!</p></div>`;
        return;
    }

    const today = new Date().toISOString().split('T')[0];
    const tomorrow = (() => { const d = new Date(); d.setDate(d.getDate()+1); return d.toISOString().split('T')[0]; })();

    // Trending (horizontal scroll)
    if (!searchQuery) {
        const trending = [...filtered].sort((a,b) => b.interestedCount - a.interestedCount).slice(0,5);
        if (trending.length) {
            container.innerHTML += `<div class="feed-section"><div class="section-label">🔥 Trending</div><div class="events-scroll" id="trending-scroll"></div></div>`;
            const scroll = document.getElementById('trending-scroll');
            trending.forEach(ev => {
                const wrap = document.createElement('div');
                wrap.className = 'event-card event-card-snap';
                wrap.innerHTML = buildCardInner(ev, false);
                wrap.dataset.id = ev.id;
                scroll.appendChild(wrap);
            });
        }
    }

    // Today / Tomorrow
    const todayEvents = filtered.filter(ev => ev.date === today || ev.date === tomorrow);
    if (!searchQuery && todayEvents.length) {
        container.innerHTML += `<div class="feed-section"><div class="section-label">📅 Today & Tomorrow</div><div class="events-list" id="today-list"></div></div>`;
        const list = document.getElementById('today-list');
        todayEvents.forEach(ev => {
            const card = buildHorizontalCard(ev);
            list.appendChild(card);
        });
    }

    // All upcoming
    const sorted = [...filtered].sort((a,b) => new Date(a.date) - new Date(b.date));
    const label = searchQuery || activeCategory !== 'All' ? `${activeCategory === 'All' ? 'Results' : activeCategory}` : 'All Events';
    container.innerHTML += `<div class="feed-section"><div class="section-label">${label}</div><div class="events-list" id="all-list"></div></div>`;
    const allList = document.getElementById('all-list');
    sorted.forEach(ev => {
        const card = buildCard(ev);
        allList.appendChild(card);
    });

    // Delegate card clicks
    container.querySelectorAll('.event-card').forEach(card => {
        card.addEventListener('click', e => {
            if (e.target.closest('.rsvp-btn')) return;
            openModal(card.dataset.id);
        });
    });
    // Delegate RSVP
    container.querySelectorAll('.rsvp-btn').forEach(btn => {
        btn.addEventListener('click', e => {
            e.stopPropagation();
            if (!state.currentUser) { navigateTo('auth-login'); return; }
            const res = state.toggleInterested(btn.dataset.id);
            if (res.success) patchRSVPBtn(btn, res);
        });
    });
}

function buildCardInner(ev, isInterested) {
    const date = new Date(ev.date + 'T00:00:00').toLocaleDateString('en-NG', {weekday:'short', month:'short', day:'numeric'});
    return `
        <img class="event-thumb" src="${ev.flyer}" alt="${ev.title}" loading="lazy">
        <span class="event-badge">${ev.category}</span>
        <div class="event-body">
            <div class="event-date-line">${date} · ${ev.time}</div>
            <div class="event-title">${ev.title}</div>
            <div class="event-meta-row"><i class="fa-solid fa-location-dot"></i> ${ev.venue}</div>
            <div class="event-footer">
                <div class="interest-count"><i class="fa-solid fa-heart"></i> ${ev.interestedCount}</div>
                <button class="rsvp-btn ${isInterested ? 'active' : ''}" data-id="${ev.id}">
                    <i class="${isInterested ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
                    ${isInterested ? 'Going' : 'RSVP'}
                </button>
            </div>
        </div>
    `;
}

function buildCard(ev) {
    const isInterested = state.currentUser?.interestedEvents?.includes(ev.id) ?? false;
    const card = document.createElement('div');
    card.className = 'event-card';
    card.dataset.id = ev.id;
    card.innerHTML = buildCardInner(ev, isInterested);
    return card;
}

function buildHorizontalCard(ev) {
    const isInterested = state.currentUser?.interestedEvents?.includes(ev.id) ?? false;
    const date = new Date(ev.date + 'T00:00:00').toLocaleDateString('en-NG', {weekday:'short', month:'short', day:'numeric'});
    const card = document.createElement('div');
    card.className = 'event-card event-card-horizontal';
    card.dataset.id = ev.id;
    card.innerHTML = `
        <img class="event-thumb" src="${ev.flyer}" alt="" loading="lazy">
        <span class="event-badge">${ev.category}</span>
        <div class="event-body">
            <div class="event-date-line">${date}</div>
            <div class="event-title">${ev.title}</div>
            <div class="event-meta-row"><i class="fa-solid fa-location-dot"></i> ${ev.venue.split(',')[0]}</div>
        </div>
    `;
    return card;
}

function patchRSVPBtn(btn, res) {
    btn.className = 'rsvp-btn' + (res.isInterested ? ' active' : '');
    btn.innerHTML = `<i class="${res.isInterested ? 'fa-solid' : 'fa-regular'} fa-heart"></i> ${res.isInterested ? 'Going' : 'RSVP'}`;
    // Also patch the nearby count
    const countEl = btn.closest('.event-footer')?.querySelector('.interest-count');
    if (countEl) countEl.innerHTML = `<i class="fa-solid fa-heart"></i> ${res.count}`;
}

/* ──────────── MODAL (bottom sheet) ──────────── */
function openModal(eventId) {
    const ev = state.getEventById(eventId);
    if (!ev || !modalInner) return;
    const isInterested = state.currentUser?.interestedEvents?.includes(ev.id) ?? false;
    const date = new Date(ev.date + 'T00:00:00').toLocaleDateString('en-NG', {weekday:'long', year:'numeric', month:'long', day:'numeric'});

    modalInner.innerHTML = `
        <img class="sheet-hero" src="${ev.flyer}" alt="${ev.title}">
        <div class="sheet-body">
            <div class="sheet-category">${ev.category}</div>
            <div class="sheet-title">${ev.title}</div>
            <div class="sheet-info-item">
                <div class="sheet-info-icon"><i class="fa-regular fa-calendar-days"></i></div>
                <div class="sheet-info-text"><h4>Date & Time</h4><p>${date} at ${ev.time}</p></div>
            </div>
            <div class="sheet-info-item">
                <div class="sheet-info-icon"><i class="fa-solid fa-location-dot"></i></div>
                <div class="sheet-info-text"><h4>Venue</h4><p>${ev.venue}</p></div>
            </div>
            <div class="sheet-info-item">
                <div class="sheet-info-icon"><i class="fa-solid fa-user-tie"></i></div>
                <div class="sheet-info-text"><h4>Organizer</h4><p>${ev.organizer}</p></div>
            </div>
            <p class="sheet-description">${ev.description}</p>
        </div>
        <div class="sheet-actions">
            <div class="sheet-interested-count">
                <strong id="modal-count">${ev.interestedCount}</strong>
                <span>Going</span>
            </div>
            <button class="sheet-rsvp-btn ${isInterested ? 'active' : ''}" id="modal-rsvp-btn" data-id="${ev.id}">
                <i class="${isInterested ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
                ${isInterested ? 'You\'re Going!' : 'RSVP Now'}
            </button>
        </div>
    `;

    modalOverlay.classList.add('active');
    modalOverlay.setAttribute('aria-hidden', 'false');

    document.getElementById('modal-rsvp-btn')?.addEventListener('click', () => {
        if (!state.currentUser) { closeModal(); navigateTo('auth-login'); return; }
        const res = state.toggleInterested(ev.id);
        if (res.success) {
            const btn = document.getElementById('modal-rsvp-btn');
            btn.className = 'sheet-rsvp-btn' + (res.isInterested ? ' active' : '');
            btn.innerHTML = `<i class="${res.isInterested ? 'fa-solid' : 'fa-regular'} fa-heart"></i> ${res.isInterested ? "You're Going!" : 'RSVP Now'}`;
            document.getElementById('modal-count').textContent = res.count;
            renderFeedContent(); // sync feed counts
        }
    });
}

function closeModal() {
    modalOverlay?.classList.remove('active');
    modalOverlay?.setAttribute('aria-hidden', 'true');
}

/* ──────────── AUTH ──────────── */
function renderLogin() {
    appEl.innerHTML = `
        <div class="auth-page">
            <div class="auth-brand">
                <div class="auth-brand-icon"><i class="fa-solid fa-graduation-cap"></i></div>
                <h1>CampusPulse</h1>
                <p>Your campus, always alive 🎉</p>
            </div>

            <div class="auth-card">
                <h2 class="auth-card-title">Welcome back</h2>
                <p class="auth-card-sub">Sign in to RSVP events and connect with campus</p>

                <div class="form-group">
                    <label class="form-label"><i class="fa-regular fa-envelope"></i> Campus Email</label>
                    <input type="email" id="login-email" class="form-control" placeholder="name@ui.edu.ng" autocomplete="email">
                </div>
                <div class="form-group" style="position:relative">
                    <label class="form-label"><i class="fa-solid fa-lock"></i> Password</label>
                    <input type="password" id="login-pass" class="form-control" placeholder="••••••••" autocomplete="current-password">
                    <button type="button" class="pass-toggle" id="pass-toggle"><i class="fa-regular fa-eye"></i></button>
                </div>

                <button class="btn-primary auth-btn" id="login-btn">
                    <i class="fa-solid fa-right-to-bracket"></i> Sign In
                </button>

                <div class="auth-divider"><span>or sign in with demo account</span></div>

                <div class="demo-accounts">
                    <button class="demo-btn" data-email="adeola@ui.edu.ng" data-pass="password123">
                        <div class="demo-avatar">A</div>
                        <div><div class="demo-name">Adeola Williams</div><div class="demo-role">Organizer</div></div>
                    </button>
                    <button class="demo-btn" data-email="tobi.alade@ui.edu.ng" data-pass="password123">
                        <div class="demo-avatar" style="background:#10b981">T</div>
                        <div><div class="demo-name">Tobi Alade</div><div class="demo-role">Student</div></div>
                    </button>
                    <button class="demo-btn" data-email="chioma@ui.edu.ng" data-pass="password123">
                        <div class="demo-avatar" style="background:#8b5cf6">C</div>
                        <div><div class="demo-name">Chioma Okafor</div><div class="demo-role">Photographer</div></div>
                    </button>
                </div>

                <div class="auth-switch">New to CampusPulse? <span id="go-register">Create account →</span></div>
            </div>
        </div>
    `;

    // Password show/hide
    document.getElementById('pass-toggle')?.addEventListener('click', () => {
        const input = document.getElementById('login-pass');
        const icon  = document.querySelector('#pass-toggle i');
        if (input.type === 'password') { input.type = 'text'; icon.className = 'fa-regular fa-eye-slash'; }
        else { input.type = 'password'; icon.className = 'fa-regular fa-eye'; }
    });

    // Demo account one-tap login
    document.querySelectorAll('.demo-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.getElementById('login-email').value = btn.dataset.email;
            document.getElementById('login-pass').value  = btn.dataset.pass;
            document.getElementById('login-btn').click();
        });
    });

    document.getElementById('go-register')?.addEventListener('click', () => navigateTo('auth-register'));
    document.getElementById('login-btn')?.addEventListener('click', () => {
        const email = document.getElementById('login-email').value.trim();
        const pass  = document.getElementById('login-pass').value;
        if (!email || !pass) { alert('Please enter your email and password.'); return; }
        showSpinner();
        setTimeout(() => {
            const res = state.login(email, pass);
            hideSpinner();
            if (res.success) { showToast(`Welcome back, ${res.user.name.split(' ')[0]}! 👋`); navigateTo('feed'); }
            else alert(res.message);
        }, 400);
    });
}

function renderRegister() {
    appEl.innerHTML = `
        <div class="auth-page">
            <div class="auth-logo">
                <i class="fa-solid fa-graduation-cap"></i>
                <h1>Join CampusPulse</h1>
                <p>Never miss a campus event again</p>
            </div>
            <div class="form-group"><label class="form-label">Full Name</label><input type="text" id="reg-name" class="form-control" placeholder="e.g. Tobi Alade"></div>
            <div class="form-group"><label class="form-label">Campus Email</label><input type="email" id="reg-email" class="form-control" placeholder="name@ui.edu.ng"></div>
            <div class="form-group"><label class="form-label">Password</label><input type="password" id="reg-pass" class="form-control" placeholder="Min 6 characters"></div>
            <div class="form-group">
                <label class="form-label">I am a...</label>
                <select id="reg-role" class="form-control">
                    <option value="student">Student (Browse & RSVP)</option>
                    <option value="organizer">Event Organizer</option>
                    <option value="photographer">Photographer</option>
                </select>
            </div>
            <button class="btn-primary" id="reg-btn"><i class="fa-solid fa-user-plus"></i> Create Account</button>
            <div class="auth-switch">Already have an account? <span id="go-login">Sign In</span></div>
        </div>
    `;
    document.getElementById('go-login')?.addEventListener('click', () => navigateTo('auth-login'));
    document.getElementById('reg-btn')?.addEventListener('click', () => {
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const pass = document.getElementById('reg-pass').value;
        const role = document.getElementById('reg-role').value;
        const res = state.register(name, email, pass, role);
        if (res.success) navigateTo('feed');
        else alert(res.message);
    });
}

/* ──────────── CREATE EVENT ──────────── */
function renderCreateEvent() {
    if (!state.currentUser) { navigateTo('auth-login'); return; }
    const isOrg = ['organizer','photographer'].includes(state.currentUser.role);
    if (!isOrg) {
        appEl.innerHTML = `<div class="empty-state" style="margin-top:60px;"><i class="fa-solid fa-lock"></i><p>Only organizers can post events.<br>Update your account role to continue.</p></div>`;
        return;
    }

    const editingEvent = editingEventId ? state.getEventById(editingEventId) : null;

    const tomorrow = (() => { const d = new Date(); d.setDate(d.getDate()+1); return d.toISOString().split('T')[0]; })();
    const now = new Date();
    const hh = String(now.getHours()).padStart(2,'0');
    const mm = String(now.getMinutes()).padStart(2,'0');

    const timeTo24h = (t12) => {
        if (!t12) return '';
        const match = t12.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
        if (!match) return '';
        let h = parseInt(match[1]);
        const m = match[2];
        const ampm = match[3].toUpperCase();
        if (ampm === 'PM' && h < 12) h += 12;
        if (ampm === 'AM' && h === 12) h = 0;
        return `${String(h).padStart(2,'0')}:${m}`;
    };

    const timeVal = editingEvent ? timeTo24h(editingEvent.time) : `${hh}:${mm}`;
    const optSelected = (cat) => editingEvent && editingEvent.category === cat ? 'selected' : '';
    const previewSrc = editingEvent ? editingEvent.flyer : '';
    const previewClass = editingEvent && editingEvent.flyer ? 'upload-preview visible' : 'upload-preview';
    let flyerPreviewSrc = editingEvent ? editingEvent.flyer : '';

    appEl.innerHTML = `
        <div class="create-page">
            <h2>${editingEvent ? 'Edit Event 📝' : 'Post an Event ✨'}</h2>
            <p>${editingEvent ? 'Make changes to your event' : 'Share what\'s happening on campus'}</p>
            <div class="form-group"><label class="form-label">Event Title *</label><input type="text" id="ev-title" class="form-control" placeholder="e.g. CS Night Party 2026" value="${editingEvent ? editingEvent.title : ''}" required></div>
            <div class="form-group">
                <label class="form-label">Category</label>
                <select id="ev-cat" class="form-control">
                    <option value="Parties" ${optSelected('Parties')}>Party</option>
                    <option value="Tech" ${optSelected('Tech')}>Tech</option>
                    <option value="Fellowships" ${optSelected('Fellowships')}>Fellowship</option>
                    <option value="Sports" ${optSelected('Sports')}>Sports</option>
                    <option value="Seminars" ${optSelected('Seminars')}>Seminar</option>
                </select>
            </div>
            <div class="date-time-grid">
                <div class="form-group"><label class="form-label">Date *</label><input type="date" id="ev-date" class="form-control" value="${editingEvent ? editingEvent.date : tomorrow}"></div>
                <div class="form-group"><label class="form-label">Time</label><input type="time" id="ev-time" class="form-control" value="${timeVal}"></div>
            </div>
            <div class="form-group"><label class="form-label">Venue *</label><input type="text" id="ev-venue" class="form-control" placeholder="e.g. Trenchard Hall, UI" value="${editingEvent ? editingEvent.venue : ''}"></div>
            <div class="form-group"><label class="form-label">Flyer URL (optional)</label><input type="url" id="ev-flyer" class="form-control" placeholder="https://..." value="${editingEvent ? editingEvent.flyer : ''}"></div>
            <div class="form-group">
                <label class="form-label">Or Upload Flyer</label>
                <div class="image-upload-zone" id="upload-zone">
                    <i class="fa-regular fa-image"></i>
                    <p>Tap to upload image</p>
                    <input type="file" id="ev-flyer-file" accept="image/*">
                    <img class="${previewClass}" id="flyer-preview" src="${previewSrc}" alt="Preview">
                </div>
            </div>
            <div class="form-group"><label class="form-label">Description *</label><textarea id="ev-desc" class="form-control" rows="4" placeholder="What's this event about?" style="resize:none;">${editingEvent ? editingEvent.description : ''}</textarea></div>
            <button class="btn-submit" id="submit-event-btn">${editingEvent ? '🚀 Save Changes' : '🚀 Post Event'}</button>
        </div>
    `;

    // Flyer preview
    document.getElementById('ev-flyer-file')?.addEventListener('change', e => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
            const preview = document.getElementById('flyer-preview');
            preview.src = ev.target.result;
            preview.classList.add('visible');
            flyerPreviewSrc = ev.target.result;
        };
        reader.readAsDataURL(file);
    });

    document.getElementById('submit-event-btn')?.addEventListener('click', () => {
        const title = document.getElementById('ev-title').value.trim();
        const category = document.getElementById('ev-cat').value;
        const date = document.getElementById('ev-date').value;
        const rawTime = document.getElementById('ev-time').value;
        const venue = document.getElementById('ev-venue').value.trim();
        const flyerUrl = document.getElementById('ev-flyer').value.trim();
        const description = document.getElementById('ev-desc').value.trim();

        if (!title || !venue || !description) { alert('Please fill in title, venue, and description.'); return; }

        let timeFormatted = rawTime;
        if (rawTime) {
            const [h, m] = rawTime.split(':');
            const hh = parseInt(h);
            timeFormatted = `${String(hh % 12 || 12).padStart(2,'0')}:${m} ${hh >= 12 ? 'PM' : 'AM'}`;
        }

        const payload = { title, category, date, time: timeFormatted, venue, flyer: flyerUrl || flyerPreviewSrc, description };

        if (editingEvent) {
            const res = state.updateEvent(editingEvent.id, payload);
            if (res.success) {
                editingEventId = null;
                showToast('Event updated successfully!');
                navigateTo('dashboard');
            } else {
                alert(res.message);
            }
        } else {
            const res = state.createEvent(payload);
            if (res.success) {
                showToast('Event created successfully!');
                navigateTo('feed');
            } else {
                alert(res.message);
            }
        }
    });
}

/* ──────────── MAP ──────────── */
function renderMap() {
    appEl.innerHTML = `<div class="map-page"><div id="global-map"></div></div>`;

    // UI tiles (campus-style warm satellite / street hybrid)
    const TILE_URL   = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    const TILE_ATTR  = '© <a href="https://openstreetmap.org">OpenStreetMap</a>';

    // Campus locations for events (lat/lng near UI landmarks)
    const venueCoords = {
        'Lander Hall Conference Centre, UI': [7.3792, 3.9035],
        'Indy Hall Quadrangle, UI':          [7.3760, 3.9015],
        'Trenchard Hall, UI':                [7.3778, 3.9050],
        'CS Dept Seminar Room, UI':          [7.3805, 3.9062],
        'UI Sports Complex':                 [7.3820, 3.9080],
        'Faculty of Technology, UI':         [7.3745, 3.9025],
    };

    const events  = state.getEvents();
    let   mapObj  = null;
    let   markers = [];
    let   activeMapChip = 'All';

    setTimeout(() => {
        mapObj = L.map('global-map', {
            zoomControl: false,
            attributionControl: false,
        }).setView([7.3783, 3.9048], 15);

        L.tileLayer(TILE_URL, { attribution: TILE_ATTR, maxZoom: 19 }).addTo(mapObj);

        // Subtle attribution bottom-right
        L.control.attribution({ prefix: false, position: 'bottomright' }).addTo(mapObj);

        // ── Inject floating UI on top of map ──
        const uiWrap = document.createElement('div');
        uiWrap.innerHTML = `
            <!-- Search bar -->
            <div class="map-top-bar">
                <div class="map-search-pill">
                    <i class="fa-solid fa-magnifying-glass"></i>
                    <input type="text" id="map-search" placeholder="Search campus events..." autocomplete="off">
                </div>
            </div>

            <!-- Category chips -->
            <div class="map-chips" id="map-chips">
                ${['All','Parties','Tech','Fellowships','Sports','Seminars'].map(c =>
                    `<button class="map-chip${c==='All'?' active':''}" data-cat="${c}">${c}</button>`
                ).join('')}
            </div>

            <!-- Bottom event cards drawer -->
            <div class="map-event-drawer">
                <div class="map-drawer-label">📍 Campus Events</div>
                <div class="map-cards-scroll" id="map-cards"></div>
            </div>
        `;
        document.querySelector('.map-page').appendChild(uiWrap);

        // ── Render markers + cards ──
        function drawMap(cat) {
            // Clear old markers
            markers.forEach(m => mapObj.removeLayer(m));
            markers = [];

            const filtered = events.filter(ev => cat === 'All' || ev.category === cat);

            // Cards
            const cardsEl = document.getElementById('map-cards');
            if (cardsEl) {
                cardsEl.innerHTML = filtered.map(ev => {
                    const date = new Date(ev.date + 'T00:00:00').toLocaleDateString('en-NG', { month: 'short', day: 'numeric' });
                    return `
                    <div class="map-event-card" data-evid="${ev.id}">
                        <img src="${ev.flyer}" alt="" loading="lazy">
                        <div class="map-event-card-body">
                            <div class="map-event-card-title">${ev.title}</div>
                            <div class="map-event-card-meta"><i class="fa-regular fa-calendar"></i> ${date} &middot; ${ev.time}</div>
                            <span class="map-event-card-badge">${ev.category}</span>
                        </div>
                    </div>`;
                }).join('');

                // Card click → open modal
                cardsEl.querySelectorAll('.map-event-card').forEach(card => {
                    card.addEventListener('click', () => openModal(card.dataset.evid));
                });
            }

            // Markers
            filtered.forEach((ev, idx) => {
                const coords = venueCoords[ev.venue] || [
                    7.3775 + (Math.sin(idx * 1.7) * 0.004),
                    3.9048 + (Math.cos(idx * 1.7) * 0.005)
                ];

                const iconHtml = `
                    <div class="map-marker-wrap">
                        <div class="map-marker-pulse"></div>
                        <div class="map-marker-pin"><i class="fa-solid fa-calendar-days"></i></div>
                    </div>`;

                const icon = L.divIcon({
                    html: iconHtml,
                    className: '',
                    iconSize: [34, 34],
                    iconAnchor: [17, 34],
                    popupAnchor: [0, -36],
                });

                const marker = L.marker(coords, { icon }).addTo(mapObj);

                const popupHtml = `
                    <div class="cp-popup">
                        <h4>${ev.title}</h4>
                        <p><i class="fa-solid fa-location-dot"></i> ${ev.venue.split(',')[0]}</p>
                        <button class="cp-popup-btn" onclick="window.openModalFromMap('${ev.id}')">View Details</button>
                    </div>`;

                marker.bindPopup(popupHtml, { maxWidth: 220, closeButton: false });

                // Clicking marker highlights its card
                marker.on('click', () => {
                    const card = document.querySelector(`.map-event-card[data-evid="${ev.id}"]`);
                    if (card) {
                        card.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
                        document.querySelectorAll('.map-event-card').forEach(c => c.classList.remove('highlighted'));
                        card.classList.add('highlighted');
                    }
                });

                markers.push(marker);
            });

            // Fit map to markers
            if (markers.length > 1) {
                const group = L.featureGroup(markers);
                mapObj.fitBounds(group.getBounds().pad(0.2));
            }
        }

        // Expose for popup button
        window.openModalFromMap = (id) => { openModal(id); };

        // Chip filter
        document.getElementById('map-chips')?.querySelectorAll('.map-chip').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.map-chip').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                activeMapChip = btn.dataset.cat;
                drawMap(activeMapChip);
            });
        });

        // Search
        document.getElementById('map-search')?.addEventListener('input', e => {
            const q = e.target.value.toLowerCase();
            document.querySelectorAll('.map-event-card').forEach(card => {
                const title = card.querySelector('.map-event-card-title')?.textContent?.toLowerCase() || '';
                card.style.display = title.includes(q) ? '' : 'none';
            });
        });

        drawMap('All');
    }, 60);
}

/* ──────────── MEDIA ──────────── */
function renderMedia() {
    appEl.innerHTML = `
        <div class="media-page">
            <h2>Media Wall</h2>
            <p>Photos and videos from campus (expire after 24h)</p>
            <div class="image-upload-zone" id="media-zone">
                <i class="fa-regular fa-image"></i>
                <p>Tap to upload photo or video</p>
                <input type="file" id="media-file" accept="image/*,video/*">
                <div id="media-upload-preview"></div>
            </div>
            <div class="media-grid" id="media-grid"></div>
        </div>
    `;
    renderMediaGrid();
    document.getElementById('media-file')?.addEventListener('change', e => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
            const posts = JSON.parse(localStorage.getItem('cp_media') || '[]');
            posts.push({ id: Date.now(), type: file.type, data: ev.target.result, ts: Date.now() });
            localStorage.setItem('cp_media', JSON.stringify(posts));
            renderMediaGrid();
        };
        reader.readAsDataURL(file);
    });
}

function renderMediaGrid() {
    const grid = document.getElementById('media-grid');
    if (!grid) return;
    const now = Date.now();
    const posts = (JSON.parse(localStorage.getItem('cp_media') || '[]'))
        .filter(p => now - p.ts < 86400000);
    localStorage.setItem('cp_media', JSON.stringify(posts));
    if (!posts.length) {
        grid.innerHTML = `<div class="media-empty">No media yet. Be the first to post!</div>`;
        return;
    }
    grid.innerHTML = posts.map(p => `
        <div class="media-item">
            ${p.type.startsWith('video')
                ? `<video src="${p.data}" controls></video>`
                : `<img src="${p.data}" alt="Campus media" loading="lazy">`
            }
        </div>
    `).join('');
}

/* ──────────── PROFILE ──────────── */
function renderProfile() {
    const user = state.currentUser;
    if (!user) {
        appEl.innerHTML = `
            <div class="profile-page">
                <div class="empty-state" style="margin-top:40px;"><i class="fa-regular fa-user"></i><p>Sign in to view your profile and saved events.</p></div>
                <button class="btn-primary" id="profile-signin" style="max-width:300px;margin:0 auto;"><i class="fa-solid fa-right-to-bracket"></i> Sign In</button>
            </div>
        `;
        document.getElementById('profile-signin')?.addEventListener('click', () => navigateTo('auth-login'));
        return;
    }

    const isOrg = ['organizer','photographer'].includes(user.role);
    const myRSVPs = state.getEvents().filter(ev => user.interestedEvents?.includes(ev.id));

    appEl.innerHTML = `
        <div class="profile-page">
            <div class="profile-hero">
                <div class="profile-avatar-lg">${user.name.charAt(0).toUpperCase()}</div>
                <div class="profile-name">${user.name}</div>
                <div class="profile-role">${user.role}</div>
            </div>

            <div class="profile-section-title">Account</div>
            <div class="profile-card">
                <div class="profile-row"><span><i class="fa-regular fa-envelope"></i> Email</span><span class="row-value">${user.email}</span></div>
                <div class="profile-row"><span><i class="fa-solid fa-university"></i> Campus</span><span class="row-value">${user.campus}</span></div>
                <div class="profile-row"><span><i class="fa-solid fa-heart"></i> RSVPs</span><span class="row-value">${myRSVPs.length} events</span></div>
                ${isOrg ? `<div class="profile-row" id="go-dashboard-row" style="cursor:pointer;"><span><i class="fa-solid fa-chart-line"></i> Organizer Dashboard</span><i class="fa-solid fa-chevron-right" style="color:var(--text-3);"></i></div>` : ''}
            </div>

            ${myRSVPs.length ? `
            <div class="profile-section-title">My RSVPs</div>
            <div class="dash-event-list">${myRSVPs.slice(0,3).map(ev => `
                <div class="dash-event-item">
                    <div style="flex:1">
                        <div class="d-title">${ev.title}</div>
                        <div class="d-meta">${new Date(ev.date+'T00:00:00').toLocaleDateString('en-NG',{month:'short',day:'numeric'})}</div>
                    </div>
                    <span class="d-count">${ev.category}</span>
                </div>`).join('')}
            </div>` : ''}

            <div style="margin-top:24px;">
                <button class="btn-logout" id="logout-btn"><i class="fa-solid fa-right-from-bracket"></i> Sign Out</button>
            </div>
        </div>
    `;

    document.getElementById('go-dashboard-row')?.addEventListener('click', () => navigateTo('dashboard'));
    document.getElementById('logout-btn')?.addEventListener('click', () => {
        state.logout();
        navigateTo('feed');
    });
}

function renderDashboard() {
    if (!state.currentUser) { navigateTo('auth-login'); return; }
    const user = state.currentUser;
    const allEvents = state.getEvents();
    const events = allEvents.filter(ev => ev.organizerId === user.id);
    const totalReach = events.reduce((s, ev) => s + ev.interestedCount, 0);
    const avgRSVP = events.length ? Math.round(totalReach / events.length) : 0;
    const topEvent = events.length ? [...events].sort((a,b) => b.interestedCount - a.interestedCount)[0] : null;

    // Recent activity: last 5 events across all organizers sorted by date
    const recentActivity = [...allEvents]
        .sort((a,b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);

    // Category breakdown
    const catCounts = {};
    events.forEach(ev => { catCounts[ev.category] = (catCounts[ev.category] || 0) + 1; });
    const catBarsHTML = Object.entries(catCounts).map(([cat, count]) => {
        const pct = Math.round((count / events.length) * 100);
        return `
            <div class="cat-bar-row">
                <span class="cat-bar-label">${cat}</span>
                <div class="cat-bar-track"><div class="cat-bar-fill" style="width:${pct}%"></div></div>
                <span class="cat-bar-val">${count}</span>
            </div>`;
    }).join('');

    appEl.innerHTML = `
        <div class="dashboard-page">

            <!-- Header -->
            <div class="dash-header">
                <div>
                    <h2>👋 Hey, ${user.name.split(' ')[0]}</h2>
                    <p class="dash-subtitle">Here's how your events are doing</p>
                </div>
                <button class="dash-post-btn" id="dash-create-btn">+ Post Event</button>
            </div>

            <!-- Dashboard Tabs -->
            <div class="dash-tabs" id="dash-tabs">
                <button class="dash-tab active" data-tab="events">📋 My Events</button>
                <button class="dash-tab" data-tab="users">👥 Users & Signups</button>
            </div>

            <!-- TAB: My Events -->
            <div id="dash-tab-events">
                <!-- Stat cards -->
                <div class="stats-row">
                    <div class="stat-card">
                        <div class="stat-icon"><i class="fa-solid fa-calendar-check"></i></div>
                        <div class="stat-val">${events.length}</div>
                        <div class="stat-lbl">Total Events</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon" style="background:rgba(244,63,94,0.12);color:#f43f5e"><i class="fa-solid fa-heart"></i></div>
                        <div class="stat-val">${totalReach}</div>
                        <div class="stat-lbl">Total RSVPs</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon" style="background:rgba(16,185,129,0.12);color:#10b981"><i class="fa-solid fa-chart-line"></i></div>
                        <div class="stat-val">${avgRSVP}</div>
                        <div class="stat-lbl">Avg RSVPs</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon" style="background:rgba(139,92,246,0.12);color:#8b5cf6"><i class="fa-solid fa-fire"></i></div>
                        <div class="stat-val">${topEvent ? topEvent.interestedCount : 0}</div>
                        <div class="stat-lbl">Best Event</div>
                    </div>
                </div>

                <!-- Top event spotlight -->
                ${topEvent ? `
                <div class="dash-section-title">🏆 Top Performing Event</div>
                <div class="dash-spotlight" data-id="${topEvent.id}">
                    <img src="${topEvent.flyer}" alt="" class="dash-spotlight-img">
                    <div class="dash-spotlight-body">
                        <span class="dash-spotlight-badge">${topEvent.category}</span>
                        <div class="dash-spotlight-title">${topEvent.title}</div>
                        <div class="dash-spotlight-meta">
                            <i class="fa-regular fa-calendar"></i>
                            ${new Date(topEvent.date+'T00:00:00').toLocaleDateString('en-NG',{weekday:'short',month:'short',day:'numeric'})}
                        </div>
                        <div class="dash-spotlight-reach">
                            <i class="fa-solid fa-heart" style="color:#f43f5e"></i> ${topEvent.interestedCount} people interested
                        </div>
                    </div>
                </div>` : ''}

                <!-- Category breakdown -->
                ${catBarsHTML ? `
                <div class="dash-section-title">📊 Events by Category</div>
                <div class="dash-card">${catBarsHTML}</div>` : ''}

                <!-- All your events table -->
                <div class="dash-section-title" style="margin-top:24px;">📋 All Your Events</div>
                ${events.length ? `
                <div class="dash-event-list">
                    ${events.map(ev => `
                        <div class="dash-event-item" data-id="${ev.id}">
                            <img src="${ev.flyer}" class="dash-event-thumb" alt="">
                            <div style="flex:1;min-width:0">
                                <div class="d-title">${ev.title}</div>
                                <div class="d-meta">
                                    <i class="fa-regular fa-calendar"></i>
                                    ${new Date(ev.date+'T00:00:00').toLocaleDateString('en-NG',{month:'short',day:'numeric',year:'numeric'})}
                                    &middot; ${ev.category}
                                </div>
                            </div>
                            <div class="dash-event-actions" style="display:flex; gap:6px; margin-right:8px;">
                                <button class="icon-btn edit-event-btn" data-id="${ev.id}" style="width:30px; height:30px; font-size:0.75rem; border-radius:50%; background:var(--bg-elevated); border:1px solid var(--border); color:var(--text-2); cursor:pointer;" title="Edit Event">
                                    <i class="fa-solid fa-pen"></i>
                                </button>
                                <button class="icon-btn delete-event-btn" data-id="${ev.id}" style="width:30px; height:30px; font-size:0.75rem; border-radius:50%; background:rgba(239,68,68,0.1); border:1px solid rgba(239,68,68,0.2); color:#ef4444; cursor:pointer;" title="Delete Event">
                                    <i class="fa-solid fa-trash"></i>
                                </button>
                            </div>
                            <div class="dash-event-stats">
                                <span class="d-count">${ev.interestedCount}</span>
                                <span class="d-count-lbl">RSVPs</span>
                            </div>
                        </div>`).join('')}
                </div>` : `
                <div class="empty-state" style="padding:30px 0">
                    <i class="fa-solid fa-calendar-xmark"></i>
                    <p>No events yet. Post your first one!</p>
                </div>`}

                <!-- Campus activity feed -->
                <div class="dash-section-title" style="margin-top:24px;">🌍 Live Campus Activity</div>
                <div class="dash-card" style="padding:0;overflow:hidden;">
                    ${recentActivity.map((ev, i) => `
                    <div class="activity-row" ${i > 0 ? 'style="border-top:1px solid var(--border)"' : ''}>
                        <div class="activity-dot"></div>
                        <div style="flex:1;min-width:0">
                            <div class="activity-text"><strong>${ev.organizer}</strong> posted <em>${ev.title}</em></div>
                            <div class="activity-time">${ev.category} &middot; ${new Date(ev.date+'T00:00:00').toLocaleDateString('en-NG',{month:'short',day:'numeric'})}</div>
                        </div>
                        <span class="activity-badge">${ev.interestedCount} ❤️</span>
                    </div>`).join('')}
                </div>

                <!-- Quick actions -->
                <div class="dash-section-title" style="margin-top:24px;">⚡ Quick Actions</div>
                <div class="dash-quick-actions">
                    <button class="dash-qa-btn" id="qa-post"><i class="fa-solid fa-plus"></i> New Event</button>
                    <button class="dash-qa-btn" id="qa-feed"><i class="fa-solid fa-house"></i> View Feed</button>
                    <button class="dash-qa-btn" id="qa-map"><i class="fa-solid fa-map"></i> Campus Map</button>
                    <button class="dash-qa-btn" id="qa-profile"><i class="fa-solid fa-user"></i> My Profile</button>
                </div>
            </div>

            <!-- TAB: Users & Signups -->
            <div id="dash-tab-users" style="display:none;">
                <div class="admin-stats-loading" id="admin-loading">
                    <div class="spinner" style="width:36px;height:36px;margin:40px auto;border-width:3px;"></div>
                    <p style="text-align:center;color:var(--text-3);margin-top:8px;">Loading platform stats…</p>
                </div>
                <div id="admin-stats-content" style="display:none;"></div>
            </div>

        </div>
    `;

    // Tab switching
    document.querySelectorAll('.dash-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.dash-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const which = tab.dataset.tab;
            document.getElementById('dash-tab-events').style.display = which === 'events' ? '' : 'none';
            document.getElementById('dash-tab-users').style.display  = which === 'users'  ? '' : 'none';
            if (which === 'users') loadAdminStats();
        });
    });

    // Events tab listeners
    document.getElementById('dash-create-btn')?.addEventListener('click', () => { editingEventId = null; navigateTo('create-event'); });
    document.getElementById('qa-post')?.addEventListener('click', () => { editingEventId = null; navigateTo('create-event'); });
    document.getElementById('qa-feed')?.addEventListener('click', () => navigateTo('feed'));
    document.getElementById('qa-map')?.addEventListener('click', () => navigateTo('map'));
    document.getElementById('qa-profile')?.addEventListener('click', () => navigateTo('profile'));
    document.querySelector('.dash-spotlight')?.addEventListener('click', function() { openModal(this.dataset.id); });
    
    document.querySelectorAll('.dash-event-item[data-id]').forEach(item => {
        item.addEventListener('click', () => openModal(item.dataset.id));
    });

    document.querySelectorAll('.edit-event-btn').forEach(btn => {
        btn.addEventListener('click', e => {
            e.stopPropagation();
            editingEventId = btn.dataset.id;
            navigateTo('create-event');
        });
    });

    document.querySelectorAll('.delete-event-btn').forEach(btn => {
        btn.addEventListener('click', e => {
            e.stopPropagation();
            const id = btn.dataset.id;
            if (confirm('Are you sure you want to delete this event?')) {
                const res = state.deleteEvent(id);
                if (res.success) {
                    showToast('Event deleted successfully');
                    renderDashboard();
                } else {
                    alert(res.message);
                }
            }
        });
    });
}

/* ──────────── Bootstrap ──────────── */
if (!window.__cpInit) {
    window.__cpInit = true;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
}


// Static organization list used by components.js
window.ORGANIZATIONS = [
    { name: "University of Ibadan", category: "University", address: "Ibadan, Oyo State", distance: 0 },
    { name: "Obafemi Awolowo University", category: "University", address: "Ile-Ife, Osun State", distance: 75 },
    { name: "Covenant University", category: "University", address: "Ibadan, Oyo State", distance: 115 },
    { name: "Babcock University", category: "University", address: "Ilishan-Remo, Ogun State", distance: 140 },
    { name: "University of Lagos", category: "University", address: "Akoka, Lagos State", distance: 120 }
];

