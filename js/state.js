// State controller for Campus Connect MVP
import './mockData.js';

class CampusConnectState {
    constructor() {
        this.listeners = [];
        this.currentUser = this.loadSession();
    }

    // Subscribe to state changes
    subscribe(callback) {
        this.listeners.push(callback);
        return () => {
            this.listeners = this.listeners.filter(cb => cb !== callback);
        };
    }

    // Notify all listeners of changes
    notify() {
        this.listeners.forEach(callback => callback(this));
    }

    // Session Management
    loadSession() {
        let session = localStorage.getItem("campusconnect_session");
        if (!session) {
            // Auto-login Adeola for demonstration fidelity
            const users = this.getUsers();
            const adeola = users.find(u => u.id === "org_adeola");
            if (adeola) {
                const sessionAdeola = { ...adeola };
                delete sessionAdeola.password;
                localStorage.setItem("campusconnect_session", JSON.stringify(sessionAdeola));
                return sessionAdeola;
            }
        }
        if (session) {
            try {
                const parsed = JSON.parse(session);
                // Validate against latest users in DB
                const users = this.getUsers();
                const freshUser = users.find(u => u.id === parsed.id);
                return freshUser || null;
            } catch (e) {
                console.error("Invalid session format", e);
                return null;
            }
        }
        return null;
    }

    saveSession(user) {
        if (user) {
            localStorage.setItem("campusconnect_session", JSON.stringify(user));
        } else {
            localStorage.removeItem("campusconnect_session");
        }
        this.currentUser = user;
        this.notify();
    }

    // User Operations
    getUsers() {
        return JSON.parse(localStorage.getItem("campusconnect_users")) || [];
    }

    saveUsers(users) {
        localStorage.setItem("campusconnect_users", JSON.stringify(users));
    }

    login(email, password) {
        const users = this.getUsers();
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
        if (user) {
            // Remove password before saving to session
            const sessionUser = { ...user };
            delete sessionUser.password;
            this.saveSession(sessionUser);
            return { success: true, user: sessionUser };
        }
        return { success: false, message: "Invalid email or password" };
    }

    register(name, email, password, role) {
        const users = this.getUsers();
        const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (existing) {
            return { success: false, message: "Email is already registered" };
        }

        const newUser = {
            id: "std_" + Date.now(),
            name,
            email,
            password,
            role, // student, organizer, photographer
            campus: "University of Ibadan",
            interestedEvents: []
        };

        users.push(newUser);
        this.saveUsers(users);

        const sessionUser = { ...newUser };
        delete sessionUser.password;
        this.saveSession(sessionUser);
        return { success: true, user: sessionUser };
    }

    logout() {
        this.saveSession(null);
    }

    // Event Operations
    getEvents() {
        return JSON.parse(localStorage.getItem("campusconnect_events")) || [];
    }

    saveEvents(events) {
        localStorage.setItem("campusconnect_events", JSON.stringify(events));
    }

    getEventById(id) {
        return this.getEvents().find(ev => ev.id === id);
    }

    createEvent(eventData) {
        if (!this.currentUser || (this.currentUser.role !== 'organizer' && this.currentUser.role !== 'photographer')) {
            return { success: false, message: "Unauthorized. Only organizers can create events." };
        }

        const events = this.getEvents();
        const newEvent = {
            id: "ev_" + Date.now(),
            title: eventData.title,
            category: eventData.category,
            organizer: this.currentUser.name,
            organizerId: this.currentUser.id,
            date: eventData.date,
            time: eventData.time,
            venue: eventData.venue,
            description: eventData.description,
            flyer: eventData.flyer || "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&auto=format&fit=crop&q=80",
            interestedCount: 0,
            interestedUsers: []
        };

        events.unshift(newEvent); // Add to beginning
        this.saveEvents(events);
        this.notify();
        return { success: true, event: newEvent };
    }

    deleteEvent(id) {
        if (!this.currentUser || (this.currentUser.role !== 'organizer' && this.currentUser.role !== 'photographer')) {
            return { success: false, message: "Unauthorized. Only organizers can delete events." };
        }
        let events = this.getEvents();
        const event = events.find(ev => ev.id === id);
        if (!event) return { success: false, message: "Event not found." };
        if (event.organizerId !== this.currentUser.id) {
            return { success: false, message: "You can only delete your own events." };
        }
        events = events.filter(ev => ev.id !== id);
        this.saveEvents(events);
        this.notify();
        return { success: true };
    }

    updateEvent(id, eventData) {
        if (!this.currentUser || (this.currentUser.role !== 'organizer' && this.currentUser.role !== 'photographer')) {
            return { success: false, message: "Unauthorized. Only organizers can edit events." };
        }
        const events = this.getEvents();
        const eventIndex = events.findIndex(ev => ev.id === id);
        if (eventIndex === -1) return { success: false, message: "Event not found." };
        
        const event = events[eventIndex];
        if (event.organizerId !== this.currentUser.id) {
            return { success: false, message: "You can only edit your own events." };
        }

        events[eventIndex] = {
            ...event,
            title: eventData.title,
            category: eventData.category,
            date: eventData.date,
            time: eventData.time,
            venue: eventData.venue,
            flyer: eventData.flyer || event.flyer,
            description: eventData.description
        };

        this.saveEvents(events);
        this.notify();
        return { success: true, event: events[eventIndex] };
    }

    // Toggle interested status
    toggleInterested(eventId) {
        if (!this.currentUser) {
            return { success: false, message: "Please log in to express interest in events" };
        }

        const events = this.getEvents();
        const users = this.getUsers();
        
        const eventIndex = events.findIndex(ev => ev.id === eventId);
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);

        if (eventIndex === -1 || userIndex === -1) {
            return { success: false, message: "Event or user not found" };
        }

        const event = events[eventIndex];
        const user = users[userIndex];

        // Ensure array safety
        if (!event.interestedUsers) event.interestedUsers = [];
        if (!user.interestedEvents) user.interestedEvents = [];

        const userInterestedIndex = event.interestedUsers.indexOf(this.currentUser.id);
        const eventInterestedIndex = user.interestedEvents.indexOf(eventId);

        let isInterested = false;

        if (userInterestedIndex === -1) {
            // User is expressing interest
            event.interestedUsers.push(this.currentUser.id);
            event.interestedCount = (event.interestedCount || 0) + 1;
            user.interestedEvents.push(eventId);
            isInterested = true;
        } else {
            // User is removing interest
            event.interestedUsers.splice(userInterestedIndex, 1);
            event.interestedCount = Math.max(0, (event.interestedCount || 0) - 1);
            user.interestedEvents.splice(eventInterestedIndex, 1);
            isInterested = false;
        }

        // Save back
        events[eventIndex] = event;
        users[userIndex] = user;
        
        this.saveEvents(events);
        this.saveUsers(users);
        
        // Update session user copy
        const sessionUser = { ...user };
        delete sessionUser.password;
        this.saveSession(sessionUser); // triggers notify()

        return { success: true, isInterested, count: event.interestedCount };
    }
}

// Instantiate global state
const state = new CampusConnectState();
window.state = state; // expose globally for easy debugging
export default state;
