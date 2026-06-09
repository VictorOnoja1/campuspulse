// UI Component templates generator for CampusPulse MVP

export function getEventCardHTML(event, isInterested) {
    const interestedIconClass = isInterested ? "fa-solid fa-heart" : "fa-regular fa-heart";
    const buttonText = isInterested ? "Interested" : "Interested?";
    const buttonClass = isInterested ? "btn-accent" : "btn-secondary";
    const dateFormatted = new Date(event.date).toLocaleDateString("en-US", {
        weekday: 'short', month: 'short', day: 'numeric'
    });

    return `
        <div class="event-card glass-panel" data-id="${event.id}">
            <img class="event-flyer lazy" data-src='${event.flyer}' alt='Flyer'>
            <span class="event-category-badge">${event.category}</span>
            <div class="event-card-content">
                <div class="event-card-date">${dateFormatted} • ${event.time}</div>
                <h3 class="event-card-title">${event.title}</h3>
                <div class="event-card-meta">
                    <div class="event-meta-item">
                        <i class="fa-solid fa-location-dot"></i>
                        <span>${event.venue}</span>
                    </div>
                    <div class="event-meta-item">
                        <i class="fa-solid fa-user-tie"></i>
                        <span>By ${event.organizer}</span>
                    </div>
                </div>
                <div class="event-card-footer">
                    <div class="interested-counter">
                        <i class="fa-solid fa-heart"></i>
                        <span><strong>${event.interestedCount}</strong> interested</span>
                    </div>
                    <button class="btn ${buttonClass} btn-sm toggle-interest-btn" data-id="${event.id}">
                        <i class="${interestedIconClass}"></i>
                        <span>${buttonText}</span>
                    </button>
                </div>
            </div>
        </div>
    `;
}

export function getEventModalDetailHTML(event, isInterested) {
    const interestedIconClass = isInterested ? "fa-solid fa-heart" : "fa-regular fa-heart";
    const buttonText = isInterested ? "Interested" : "Interested?";
    const buttonClass = isInterested ? "btn-accent" : "btn-secondary";
    const dateFormatted = new Date(event.date).toLocaleDateString("en-US", {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

    return `
        <div class="modal-hero" style="background-image: url('${event.flyer}')"></div>
        <div class="modal-body-content">
            <h2 class="modal-title">${event.title}</h2>
            
            <div class="modal-grid">
                <div>
                    <p class="modal-description">${event.description}</p>
                    
                    <div class="modal-info-block">
                        <div class="modal-info-item">
                            <div class="modal-info-icon">
                                <i class="fa-regular fa-calendar-days"></i>
                            </div>
                            <div class="modal-info-text">
                                <h4>Date and Time</h4>
                                <p>${dateFormatted} at ${event.time}</p>
                            </div>
                        </div>
                        
                        <div class="modal-info-item">
                            <div class="modal-info-icon">
                                <i class="fa-solid fa-location-dot"></i>
                            </div>
                            <div class="modal-info-text">
                                <h4>Venue</h4>
                                <p>${event.venue}</p>
                            </div>
                        </div>

                        <div class="modal-info-item">
                            <div class="modal-info-icon">
                                <i class="fa-solid fa-shield-halved"></i>
                            </div>
                            <div class="modal-info-text">
                                <h4>Organized By</h4>
                                <p>${event.organizer}</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="modal-sidebar">
                    <div class="interested-box">
                        <div class="count">${event.interestedCount}</div>
                        <div class="lbl">Students Interested</div>
                    </div>
                    
                    <button class="btn ${buttonClass} w-100 toggle-interest-btn-modal" data-id="${event.id}" style="width: 100%; margin-bottom: 20px;">
                        <i class="${interestedIconClass}"></i>
                        <span>${buttonText}</span>
                    </button>
                    
                    <h4 style="font-size: 0.9rem; font-weight: 600; margin-bottom: 8px; color: var(--text-secondary);">Directions & Maps</h4>
                    <div class="map-mockup">
                        <i class="fa-solid fa-map-location-dot"></i>
                        <strong>Directions Active</strong>
                        <span style="font-size: 0.75rem; margin-top: 4px;">Walk 5 mins from UI Gate towards ${event.venue.split(',')[0]}</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function getLoginHTML() {
    return `
        <div class="auth-wrapper glass-panel">
            <div class="auth-header">
                <h2>Welcome Back</h2>
                <p>Log in to discover student activities</p>
            </div>
            
            <form id="login-form">
                <div class="form-group">
                    <label class="form-label" for="email">Campus Email</label>
                    <input type="email" id="email" class="form-control" placeholder="e.g. name@ui.edu.ng" required>
                </div>
                <div class="form-group">
                    <label class="form-label" for="password">Password</label>
                    <input type="password" id="password" class="form-control" placeholder="••••••••" required>
                </div>
                <button type="submit" class="btn btn-primary w-100" style="width: 100%; margin-top: 10px;">Log In</button>
            </form>
            
            <div class="auth-switch">
                Don't have an account? <span id="switch-to-register">Sign Up</span>
            </div>
        </div>
    `;
}

export function getRegisterHTML() {
    return `
        <div class="auth-wrapper glass-panel">
            <div class="auth-header">
                <h2>Join CampusPulse 🌟</h2>
                <p>Never miss anything happening on campus</p>
            </div>
            
            <form id="register-form">
                <div class="form-group">
                    <label class="form-label" for="reg-name">Full Name</label>
                    <input type="text" id="reg-name" class="form-control" placeholder="e.g. Tobi Alade" required>
                </div>
                <div class="form-group">
                    <label class="form-label" for="reg-email">Campus Email</label>
                    <input type="email" id="reg-email" class="form-control" placeholder="e.g. tobi.alade@ui.edu.ng" required>
                </div>
                <div class="form-group">
                    <label class="form-label" for="reg-password">Password</label>
                    <input type="password" id="reg-password" class="form-control" placeholder="Min 6 characters" minlength="6" required>
                </div>
                <div class="form-group">
                    <label class="form-label" for="reg-role">I want to join as a:</label>
                    <select id="reg-role" class="form-control" style="background-color: #0f172a;">
                        <option value="student">Student (Browse & RSVP)</option>
                        <option value="organizer">Event Organizer (Publish Events)</option>
                        <option value="photographer">Photographer (Manage Galleries)</option>
                    </select>
                </div>
                <button type="submit" class="btn btn-primary w-100" style="width: 100%; margin-top: 10px;">Create Account</button>
            </form>
            
            <div class="auth-switch">
                Already have an account? <span id="switch-to-login">Log In</span>
            </div>
        </div>
    `;
}

export function getCreateEventHTML() {
    return `
        <div class="create-event-panel">
            <div class="create-event-header">
                <h2>Create Event ✨</h2>
                <p>Share what's happening on campus</p>
            </div>
            
            <form id="create-event-form">
                <div class="form-group">
                    <label class="form-label" for="ev-title">Event Title *</label>
                    <input type="text" id="ev-title" class="form-control" placeholder="e.g. CS Department Night Party" required>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="ev-category">Category</label>
                    <select id="ev-category" class="form-control">
                        <option value="Parties">Party</option>
                        <option value="Tech">Tech</option>
                        <option value="Fellowships">Fellowship</option>
                        <option value="Sports">Sports</option>
                        <option value="Seminars">Seminar</option>
                    </select>
                </div>

                <div class="date-time-grid">
                    <div class="form-group">
                        <label class="form-label" for="ev-date">Date *</label>
                        <input type="date" id="ev-date" class="form-control" required>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label" for="ev-time">Time</label>
                        <input type="time" id="ev-time" class="form-control" required>
                    </div>
                </div>

                <div class="form-group">
                    <label class="form-label" for="ev-venue">Venue</label>
                    <input type="text" id="ev-venue" class="form-control" placeholder="e.g. Faculty of Science Auditorium" required>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="ev-flyer-url">Flyer URL (optional)</label>
                    <input type="url" id="ev-flyer" class="form-control" placeholder="https://...">
                </div>

                <div class="form-group">
                    <label class="form-label">Or Upload Flyer Image</label>
                    <div class="image-upload-wrapper" id="image-upload-zone">
                        <i class="fa-regular fa-image" style="font-size:2rem; color: var(--text-muted); display:block; margin-bottom:8px;"></i>
                        <span style="color:var(--text-secondary); font-size:0.9rem;">Click to upload or drag & drop</span>
                        <input type="file" id="ev-flyer-file" accept="image/*">
                        <img class="image-upload-preview" id="ev-flyer-preview" alt="Flyer preview">
                    </div>
                </div>
                
                <div class="form-group">
                    <label class="form-label" for="ev-description">Description</label>
                    <textarea id="ev-description" class="form-control" rows="5" placeholder="What's this event about?" style="resize: none;" required></textarea>
                </div>
                
                <button type="submit" class="btn btn-post-submit">🚀 Post Event</button>
            </form>
        </div>
    `;
}

export function getDashboardHTML(organizerName, events = []) {
    const eventsTableRows = events.map(ev => {
        const dateStr = new Date(ev.date).toLocaleDateString("en-US", {
            month: 'short', day: 'numeric', year: 'numeric'
        });
        return `
            <tr style="border-bottom: 1px solid var(--border-color);">
                <td style="padding: 16px 12px; font-weight: 600;">${ev.title}</td>
                <td style="padding: 16px 12px; color: var(--text-secondary);">${dateStr}</td>
                <td style="padding: 16px 12px;"><span class="category-pill" style="padding: 4px 10px; font-size: 0.75rem; border-color: rgba(99,102,241,0.3); background: rgba(99,102,241,0.05); color: var(--primary-light);">${ev.category}</span></td>
                <td style="padding: 16px 12px; text-align: center; font-weight: 700; color: var(--secondary);">${ev.interestedCount}</td>
                <td style="padding: 16px 12px; text-align: right;">
                    <button class="btn btn-secondary btn-sm view-details-table-btn" data-id="${ev.id}" style="padding: 6px 12px; font-size: 0.8rem;">View Page</button>
                </td>
            </tr>
        `;
    }).join('');

    const totalInterested = events.reduce((sum, ev) => sum + ev.interestedCount, 0);

    return `
        <div class="dashboard-grid" role="main">
            <div class="dashboard-sidebar glass-panel">
                <div class="organizer-info">
                    <div class="organizer-avatar">${organizerName.charAt(0).toUpperCase()}</div>
                    <div class="organizer-name">${organizerName}</div>
                    <div class="organizer-role">Verified Campus Organizer</div>
                </div>
                
                <div class="dashboard-menu">
                    <div class="dashboard-menu-item active" id="menu-overview">
                        <i class="fa-solid fa-chart-pie"></i>
                        <span>Overview</span>
                    </div>
                    <div class="dashboard-menu-item" id="create-event-trigger-btn">
                        <i class="fa-solid fa-plus"></i>
                        <span>Create New Event</span>
                    </div>
                    <div class="dashboard-menu-item" id="menu-back-home">
                        <i class="fa-solid fa-arrow-left"></i>
                        <span>Back to Feed</span>
                    </div>
                </div>
            </div>
            
            <div class="dashboard-content">
                <div class="stats-row">
                    <div class="stat-card glass-panel">
                        <div class="stat-val">${events.length}</div>
                        <div class="stat-lbl">Active Events</div>
                    </div>
                    <div class="stat-card glass-panel">
                        <div class="stat-val">${totalInterested}</div>
                        <div class="stat-lbl">Total Reach</div>
                    </div>
                    <div class="stat-card glass-panel">
                        <div class="stat-val">${events.length > 0 ? Math.round(totalInterested / events.length) : 0}</div>
                        <div class="stat-lbl">Avg RSVPs / Event</div>
                    </div>
                </div>
                
                <div class="glass-panel" style="padding: 24px;">
                    <div class="section-header" style="margin-bottom: 20px;">
                        <h2>Manage Events</h2>
                    </div>
                    
                    ${events.length === 0 ? `
                        <div style="text-align: center; padding: 48px; color: var(--text-muted);">
                            <i class="fa-solid fa-calendar-xmark" style="font-size: 3rem; margin-bottom: 16px; display: block;"></i>
                            <p>You haven't created any events yet.</p>
                            <button id="create-first-event-btn" class="btn btn-primary" style="margin-top: 16px;">Create Your First Event</button>
                        </div>
                    ` : `
                        <div style="overflow-x: auto;">
                            <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.95rem;">
                                <thead>
                                    <tr style="border-bottom: 2px solid var(--border-color); color: var(--text-muted); font-size: 0.85rem; text-transform: uppercase;">
                                        <th style="padding: 12px;">Event Title</th>
                                        <th style="padding: 12px;">Date</th>
                                        <th style="padding: 12px;">Category</th>
                                        <th style="padding: 12px; text-align: center;">Interested</th>
                                        <th style="padding: 12px; text-align: right;">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${eventsTableRows}
                                </tbody>
                            </table>
                        </div>
                    `}
                </div>
            </div>
        </div>
    `;
}

// UI Component templates for new features
export function getMapHTML() {
    return `
        <div class="map-page" style="height: 80vh;">
            <div id="global-map" style="width: 100%; height: 100%;"></div>
        </div>
    `;
}

export function getStoriesHTML() {
    // Retrieve media posts from state (media posts stored in localStorage)
    const posts = JSON.parse(localStorage.getItem('campuspulse_media_posts') || '[]');
    // Filter to last 24h
    const now = Date.now();
    const recent = posts.filter(p => now - p.timestamp < 24 * 60 * 60 * 1000);
    if (recent.length === 0) {
        return `<p style="text-align:center; margin-top: 2rem; color: var(--text-secondary);">No recent stories.</p>`;
    }
    const slides = recent.map(p => {
        if (p.type.startsWith('image')) {
            return `<img src="${p.data}" alt="Story" style="width:100%; height:auto;"/>`;
        } else if (p.type.startsWith('video')) {
            return `<video src="${p.data}" controls style="width:100%; height:auto;"></video>`;
        }
        return '';
    }).join('\n');
    return `
        <div class="stories-carousel" style="max-width:600px; margin:auto;">
            <div class="carousel-inner">
                ${slides}
            </div>
        </div>
    `;
}

export function getMediaWallHTML() {
    return `
        <div class="media-wall" style="max-width:800px; margin:auto;">
            <h2>Media Wall (24h expiry)</h2>
            <div class="image-upload-wrapper" id="media-upload-zone" style="border:2px dashed var(--border-color); padding:20px; text-align:center; margin-bottom:20px;">
                <i class="fa-regular fa-image" style="font-size:2rem; color: var(--text-muted); display:block; margin-bottom:8px;"></i>
                <span style="color:var(--text-secondary); font-size:0.9rem;">Click to upload or drag & drop (images/videos)</span>
                <input type="file" id="media-file-input" accept="image/*,video/*" style="display:none;">
                <div id="media-preview" style="margin-top:10px;"></div>
            </div>
            <div id="media-posts-container"></div>
        </div>
    `;
}

export function getOrgListHTML() {
    const orgs = window.ORGANIZATIONS || [];
    const rows = orgs.map(o => `
        <tr>
            <td>${o.name}</td>
            <td>${o.category}</td>
            <td>${o.address}</td>
            <td>${o.distance} km</td>
        </tr>`).join('');
    return `
        <div class="org-list" style="max-width:900px; margin:auto;">
            <h2>Organizations around University of Ibadan</h2>
            <table style="width:100%; border-collapse:collapse;">
                <thead style="background:var(--primary-light); color:var(--text-primary);">
                    <tr>
                        <th>Name</th><th>Category</th><th>Address</th><th>Distance</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows}
                </tbody>
            </table>
        </div>
    `;
}

// Existing exports remain unchanged.

export function getSpinnerHTML() {
    const el = document.createElement('div');
    el.className = 'spinner-overlay';
    el.id = 'app-spinner';
    el.innerHTML = '<div class="spinner"></div>';
    return el;
}

export function getOrganizationsHTML() {
    return getOrgListHTML();
}
