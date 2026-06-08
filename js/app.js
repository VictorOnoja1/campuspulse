// CampusPulse MVP - Routing and View Manager
import './mockData.js'; // Seeds localStorage automatically
import state from './state.js';
import {
    getEventCardHTML,
    getEventModalDetailHTML,
    getLoginHTML,
    getRegisterHTML,
    getCreateEventHTML,
    getDashboardHTML,
    getSpinnerHTML
} from './components.js';

/* ==== UI Helpers ==== */
function toggleSidebar() {
  const sidebar = document.querySelector('.sidebar');
  sidebar.classList.toggle('open');
}
function toggleTheme() {
  document.documentElement.classList.toggle('light-mode');
  const isLight = document.documentElement.classList.contains('light-mode');
  localStorage.setItem('theme', isLight ? 'light' : 'dark');
}
function showSpinner() {
  const existing = document.getElementById('app-spinner');
  if (existing) return; // already showing
  document.body.appendChild(getSpinnerHTML());
}
function hideSpinner() {
  const el = document.getElementById('app-spinner');
  if (el) el.remove();
}

/* Restore theme on load */
if (localStorage.getItem('theme') === 'light') {
  document.documentElement.classList.add('light-mode');
}

// DOM Selectors
const appDiv = document.getElementById('app');
const userNavWidget = document.getElementById('user-nav-widget');
const modalOverlay = document.getElementById('event-modal-overlay');
const modalInner = document.getElementById('modal-inner-content');
const modalCloseBtn = document.getElementById('modal-close-btn');

// App State Cache
let activeCategoryFilter = "All";
let searchQuery = "";
let currentView = "feed"; // feed, auth-login, auth-register, dashboard, create-event

// Initialize App
function init() {
    // Bind state changes to automatic re-renders
    state.subscribe(() => {
        renderNavWidget();
        renderActiveView();
        updateNavigationStyles();
    });

    // Close Modal Events
    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', closeModal);
    }
    if (modalOverlay) {
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) closeModal();
        });
    }
    
    // Bind Sidebar navigation buttons
    document.getElementById('sidebar-menu-events').addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo('feed');
    });

    const discussionHandler = (e) => {
        e.preventDefault();
        alert("Discussions section is coming in the next version of Campus Connect!");
    };

    document.getElementById('sidebar-menu-discussions').addEventListener('click', discussionHandler);
    document.getElementById('header-nav-discussions').addEventListener('click', discussionHandler);

    document.getElementById('sidebar-menu-post').addEventListener('click', (e) => {
        e.preventDefault();
        if (!state.currentUser) {
            navigateTo('auth-login');
        } else {
            navigateTo('create-event');
        }
    });

    // Bind Top Navbar navigation buttons
    document.getElementById('header-nav-events').addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo('feed');
    });

    document.getElementById('header-post-event-btn').addEventListener('click', (e) => {
        e.preventDefault();
        if (!state.currentUser) {
            navigateTo('auth-login');
        } else {
            navigateTo('create-event');
        }
    });

    // Bind Sidebar Logo click to return home
    const sidebarLogo = document.querySelector('.sidebar-logo');
    if (sidebarLogo) {
        sidebarLogo.style.cursor = "pointer";
        sidebarLogo.addEventListener('click', () => navigateTo('feed'));
    }

    // Bind Sidebar Categories
    document.querySelectorAll('.category-item').forEach(item => {
        item.addEventListener('click', () => {
            // Remove active class from all
            document.querySelectorAll('.category-item').forEach(c => c.classList.remove('active'));
            // Add to clicked
            item.classList.add('active');
            
            activeCategoryFilter = item.getAttribute('data-category');
            
            // If we are not on the feed, go there first
            if (currentView !== "feed") {
                navigateTo('feed');
            } else {
                renderFilteredEvents();
            }
        });
    });

    // Listen to global hash changes for simple routing
    window.addEventListener('hashchange', handleHashRouting);
    
    // Initial Render
    handleHashRouting();
    renderNavWidget();
    updateNavigationStyles();
    
    // Hamburger menu toggle
    const ham = document.getElementById('hamburger-btn');
    if (ham) ham.addEventListener('click', toggleSidebar);

    // Theme toggle button
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
        // Set correct icon on load
        themeBtn.innerHTML = localStorage.getItem('theme') === 'light'
            ? '<i class="fa-regular fa-moon"></i>'
            : '<i class="fa-regular fa-sun"></i>';
        themeBtn.addEventListener('click', () => {
            toggleTheme();
            themeBtn.innerHTML = document.documentElement.classList.contains('light-mode')
                ? '<i class="fa-regular fa-moon"></i>'
                : '<i class="fa-regular fa-sun"></i>';
        });
    }
}

// Navigation Helper
function navigateTo(view) {
    currentView = view;
    window.location.hash = `#/${view}`;
}

function handleHashRouting() {
    const hash = window.location.hash;
    if (hash.startsWith('#/dashboard')) {
        if (!state.currentUser || (state.currentUser.role !== 'organizer' && state.currentUser.role !== 'photographer')) {
            navigateTo('feed');
        } else {
            currentView = "dashboard";
        }
    } else if (hash.startsWith('#/create-event')) {
        if (!state.currentUser || (state.currentUser.role !== 'organizer' && state.currentUser.role !== 'photographer')) {
            navigateTo('feed');
        } else {
            currentView = "create-event";
        }
    } else if (hash.startsWith('#/auth-login')) {
        currentView = "auth-login";
    } else if (hash.startsWith('#/auth-register')) {
        currentView = "auth-register";
    } else {
        currentView = "feed";
    }
    renderActiveView();
    updateNavigationStyles();
}

// Update Active CSS Classes on Navigation items
function updateNavigationStyles() {
    // Clear all active menus
    document.querySelectorAll('.sidebar-item').forEach(i => i.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(i => i.classList.remove('active'));

    if (currentView === "feed") {
        document.getElementById('sidebar-menu-events').classList.add('active');
        document.getElementById('header-nav-events').classList.add('active');
    } else if (currentView === "create-event") {
        document.getElementById('sidebar-menu-post').classList.add('active');
    }
}

// Render Header Navigation Profile Widget (Matching Orange Adeola Design)
function renderNavWidget() {
    if (!userNavWidget) return;
    const user = state.currentUser;
    
    if (!user) {
        userNavWidget.innerHTML = `
            <button class="btn btn-primary btn-sm" id="nav-login-btn">Sign In</button>
        `;
        document.getElementById('nav-login-btn').addEventListener('click', () => navigateTo('auth-login'));
    } else {
        const dashboardBtn = (user.role === 'organizer' || user.role === 'photographer')
            ? `<button class="btn btn-outline btn-sm" id="nav-dash-btn" style="margin-right: 12px;"><i class="fa-solid fa-chart-line"></i> Dashboard</button>`
            : '';
            
        userNavWidget.innerHTML = `
            <div style="display: flex; align-items: center;">
                ${dashboardBtn}
                <div class="user-profile-badge" id="user-profile-details">
                    <div class="user-profile-avatar">${user.name.charAt(0).toUpperCase()}</div>
                    <span class="user-profile-name">${user.name}</span>
                </div>
                <button class="btn btn-text btn-sm" id="nav-logout-btn" title="Log Out" style="margin-left: 12px; color: var(--text-secondary);"><i class="fa-solid fa-right-from-bracket"></i></button>
            </div>
        `;

        if (document.getElementById('nav-dash-btn')) {
            document.getElementById('nav-dash-btn').addEventListener('click', () => navigateTo('dashboard'));
        }
        document.getElementById('nav-logout-btn').addEventListener('click', () => {
            state.logout();
            navigateTo('feed');
        });
    }
}

// Render dynamic workspace based on route
function renderActiveView() {
    appDiv.innerHTML = ""; // Clear
    
    switch (currentView) {
        case "feed":
            renderFeedView();
            break;
        case "auth-login":
            renderLoginView();
            break;
        case "auth-register":
            renderRegisterView();
            break;
        case "dashboard":
            renderDashboardView();
            break;
        case "create-event":
            renderCreateEventView();
            break;
        default:
            renderFeedView();
    }
}

// --- VIEW RENDERING FUNCTIONS ---

// 1. Feed / Discovery View
function renderFeedView() {
    // Inject Feed Skeleton
    appDiv.innerHTML = `
        <div class="feed-header">
            <div class="feed-title">
                <h1>Campus Events Calendar</h1>
            </div>
            <div class="search-wrapper">
                <span class="search-icon"><i class="fa-solid fa-magnifying-glass"></i></span>
                <input type="text" id="feed-search-input" class="form-control" placeholder="Search events, organizers, or locations..." value="${searchQuery}">
            </div>
        </div>
        
        <div id="feed-sections-container">
            <!-- Event lists matching filtered list -->
        </div>
    `;

    // Handle search input events
    const searchInput = document.getElementById('feed-search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase();
            renderFilteredEvents();
        });
        
        // Restore focus and cursor to the end
        searchInput.focus();
        const val = searchInput.value;
        searchInput.value = "";
        searchInput.value = val;
    }

    // Render Events Lists
    renderFilteredEvents();
}

function renderFilteredEvents() {
    const sectionsContainer = document.getElementById('feed-sections-container');
    if (!sectionsContainer) return;
    
    sectionsContainer.innerHTML = "";
    
    const events = state.getEvents();
    
    // Apply filters
    let filtered = events.filter(ev => {
        const matchesCategory = (activeCategoryFilter === "All" || ev.category === activeCategoryFilter);
        const matchesSearch = (
            ev.title.toLowerCase().includes(searchQuery) ||
            ev.description.toLowerCase().includes(searchQuery) ||
            ev.organizer.toLowerCase().includes(searchQuery) ||
            ev.venue.toLowerCase().includes(searchQuery)
        );
        return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
        sectionsContainer.innerHTML = `
            <div style="text-align: center; padding: 60px 0; color: var(--text-secondary);">
                <i class="fa-regular fa-folder-open" style="font-size: 3rem; margin-bottom: 16px; display: block; color: var(--primary-light);"></i>
                <p>No campus events match your filters. Try a different search!</p>
            </div>
        `;
        return;
    }

    // Sort configurations for Feed segments:
    // Segment A: Today & Tomorrow
    const today = new Date().toISOString().split('T')[0];
    const tomorrowObj = new Date();
    tomorrowObj.setDate(tomorrowObj.getDate() + 1);
    const tomorrow = tomorrowObj.toISOString().split('T')[0];
    
    const todayTomorrowEvents = filtered.filter(ev => ev.date === today || ev.date === tomorrow);
    
    // Segment B: Trending (Highest Interested Counts)
    const trendingEvents = [...filtered].sort((a, b) => b.interestedCount - a.interestedCount).slice(0, 3);
    
    // Segment C: All Upcoming
    const allUpcoming = [...filtered].sort((a, b) => new Date(a.date) - new Date(b.date));

    // Render segments conditionally if they have events
    if (todayTomorrowEvents.length > 0 && searchQuery === "") {
        appendEventSection(sectionsContainer, "Happening Today & Tomorrow", todayTomorrowEvents);
    }
    
    if (trendingEvents.length > 0 && searchQuery === "") {
        appendEventSection(sectionsContainer, "Trending on Campus", trendingEvents);
    }
    
    // Always show all matching results
    const allLabel = searchQuery !== "" || activeCategoryFilter !== "All" ? `${activeCategoryFilter} Events` : "Upcoming Campus Calendar";
    appendEventSection(sectionsContainer, allLabel, allUpcoming);

    // Attach click listeners to cards and interest buttons
    attachCardListeners(sectionsContainer);
}

function appendEventSection(container, title, eventList) {
    const sect = document.createElement('div');
    sect.className = "feed-section-block";
    sect.style.marginBottom = "40px";
    
    sect.innerHTML = `
        <div class="section-header">
            <h2>${title}</h2>
        </div>
        <div class="events-grid">
            ${eventList.map(ev => {
                const isInterested = state.currentUser ? state.currentUser.interestedEvents.includes(ev.id) : false;
                return getEventCardHTML(ev, isInterested);
            }).join('')}
        </div>
    `;
    container.appendChild(sect);
}

function attachCardListeners(parentContainer) {
    // Event delegation: Card Details
    parentContainer.querySelectorAll('.event-card').forEach(card => {
        card.addEventListener('click', (e) => {
            // Avoid triggering details if they clicked the interest toggle button
            if (e.target.closest('.toggle-interest-btn')) return;
            const eventId = card.getAttribute('data-id');
            openEventDetails(eventId);
        });
    });

    // Event delegation: Toggling RSVP state
    parentContainer.querySelectorAll('.toggle-interest-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const eventId = btn.getAttribute('data-id');
            
            if (!state.currentUser) {
                navigateTo('auth-login');
                return;
            }
            
            const res = state.toggleInterested(eventId);
            if (res.success) {
                // Instantly update card styling without a full re-render
                const counts = btn.closest('.event-card-content').querySelector('.interested-counter span strong');
                counts.textContent = res.count;
                
                const icon = btn.querySelector('i');
                const text = btn.querySelector('span');
                if (res.isInterested) {
                    btn.className = "btn btn-accent btn-sm toggle-interest-btn";
                    icon.className = "fa-solid fa-heart";
                    text.textContent = "Interested";
                } else {
                    btn.className = "btn btn-secondary btn-sm toggle-interest-btn";
                    icon.className = "fa-regular fa-heart";
                    text.textContent = "Interested?";
                }
            }
        });
    });
}

// 2. Event Details Modal View
function openEventDetails(eventId) {
    const event = state.getEventById(eventId);
    if (!event || !modalInner || !modalOverlay) return;

    const isInterested = state.currentUser ? state.currentUser.interestedEvents.includes(event.id) : false;
    modalInner.innerHTML = getEventModalDetailHTML(event, isInterested);
    modalOverlay.classList.add('active');

    // Attach RSVP action inside modal
    const modalBtn = modalInner.querySelector('.toggle-interest-btn-modal');
    if (modalBtn) {
        modalBtn.addEventListener('click', () => {
            if (!state.currentUser) {
                closeModal();
                navigateTo('auth-login');
                return;
            }
            const res = state.toggleInterested(eventId);
            if (res.success) {
                // Update Modal view
                modalInner.querySelector('.interested-box .count').textContent = res.count;
                const icon = modalBtn.querySelector('i');
                const text = modalBtn.querySelector('span');
                if (res.isInterested) {
                    modalBtn.className = "btn btn-accent w-100 toggle-interest-btn-modal";
                    icon.className = "fa-solid fa-heart";
                    text.textContent = "Interested";
                } else {
                    modalBtn.className = "btn btn-secondary w-100 toggle-interest-btn-modal";
                    icon.className = "fa-regular fa-heart";
                    text.textContent = "Interested?";
                }
                // Also trigger rendering on outer screen to sync count
                renderFilteredEvents();
            }
        });
    }
}

function closeModal() {
    if (modalOverlay) {
        modalOverlay.classList.remove('active');
    }
}

// 3. Login View
function renderLoginView() {
    appDiv.innerHTML = getLoginHTML();
    
    document.getElementById('switch-to-register').addEventListener('click', () => navigateTo('auth-register'));
    
    const form = document.getElementById('login-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        showSpinner();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        setTimeout(() => {
            const res = state.login(email, password);
            hideSpinner();
            if (res.success) {
                navigateTo('feed');
            } else {
                alert(res.message);
            }
        }, 500);
    });
}

// 4. Registration View
function renderRegisterView() {
    appDiv.innerHTML = getRegisterHTML();
    
    document.getElementById('switch-to-login').addEventListener('click', () => navigateTo('auth-login'));
    
    const form = document.getElementById('register-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        const role = document.getElementById('reg-role').value;
        
        const res = state.register(name, email, password, role);
        if (res.success) {
            navigateTo('feed');
        } else {
            alert(res.message);
        }
    });
}

// 5. Organizer Dashboard View
function renderDashboardView() {
    if (!state.currentUser) {
        navigateTo('feed');
        return;
    }
    
    const allEvents = state.getEvents();
    const organizerEvents = allEvents.filter(ev => ev.organizerId === state.currentUser.id);
    
    appDiv.innerHTML = getDashboardHTML(state.currentUser.name, organizerEvents);
    
    // Bind triggers
    const trigger = document.getElementById('create-event-trigger-btn');
    if (trigger) {
        trigger.addEventListener('click', () => navigateTo('create-event'));
    }
    
    const triggerFirst = document.getElementById('create-first-event-btn');
    if (triggerFirst) {
        triggerFirst.addEventListener('click', () => navigateTo('create-event'));
    }
    
    const backHome = document.getElementById('menu-back-home');
    if (backHome) {
        backHome.addEventListener('click', () => navigateTo('feed'));
    }

    // Detail pages inside dashboard list
    document.querySelectorAll('.view-details-table-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const eventId = btn.getAttribute('data-id');
            openEventDetails(eventId);
        });
    });
}

// 6. Create Event View
function renderCreateEventView() {
    if (!state.currentUser) {
        navigateTo('feed');
        return;
    }
    
    appDiv.innerHTML = getCreateEventHTML();
    
    // Set default date to tomorrow
    const tomorrowObj = new Date();
    tomorrowObj.setDate(tomorrowObj.getDate() + 1);
    document.getElementById('ev-date').value = tomorrowObj.toISOString().split('T')[0];
    
    // Setup time default picker to current time
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    document.getElementById('ev-time').value = `${hours}:${minutes}`;

    // Setup image-upload preview
    const fileInput = document.getElementById('ev-flyer-file');
    const preview = document.getElementById('ev-flyer-preview');
    if (fileInput && preview) {
        fileInput.addEventListener('change', () => {
            const file = fileInput.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    preview.src = e.target.result;
                    preview.classList.add('visible');
                };
                reader.readAsDataURL(file);
            }
        });
    }

    const form = document.getElementById('create-event-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const title = document.getElementById('ev-title').value;
        const category = document.getElementById('ev-category').value;
        const venue = document.getElementById('ev-venue').value;
        const date = document.getElementById('ev-date').value;
        
        // Format time 24h into beautiful 12h representation for mock db
        const rawTime = document.getElementById('ev-time').value;
        let timeFormatted = rawTime;
        if (rawTime) {
            const [h, m] = rawTime.split(':');
            const hh = parseInt(h);
            const suffix = hh >= 12 ? 'PM' : 'AM';
            const displayHours = hh % 12 === 0 ? 12 : hh % 12;
            timeFormatted = `${String(displayHours).padStart(2, '0')}:${m} ${suffix}`;
        }
        
        const description = document.getElementById('ev-description').value;
        const flyer = document.getElementById('ev-flyer').value;
        
        const res = state.createEvent({
            title, category, venue, date, time: timeFormatted, description, flyer
        });
        
        if (res.success) {
            // Go back to feed after creating (dashboard only for organizers who are already there)
            navigateTo('feed');
        } else {
            alert(res.message);
        }
    });
}

// Handle bootstrap execution — use a flag to prevent double-init
if (!window.__campusPulseInitDone) {
    window.__campusPulseInitDone = true;
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
}
