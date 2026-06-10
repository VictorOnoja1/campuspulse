const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8081;

app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname)));

const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR);
}

const EVENTS_FILE = path.join(DATA_DIR, 'events.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Helper to read data
function readJSON(file, fallback) {
    if (!fs.existsSync(file)) {
        fs.writeFileSync(file, JSON.stringify(fallback, null, 2));
        return fallback;
    }
    try {
        return JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (e) {
        return fallback;
    }
}

// Helper to write data
function writeJSON(file, data) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

const INITIAL_EVENTS = [
    {
        id: "ev_1",
        title: "UI Tech Summit 2026: The Next Wave",
        category: "Tech",
        organizer: "UI Tech Club",
        organizerId: "std_4",
        date: "2026-06-15",
        time: "09:00 AM",
        venue: "Lander Hall Conference Centre, UI",
        description: "Join the largest student tech gathering in West Africa. This year we cover Generative AI, Web3, Fintech, and career hacks. Speakers include tech founders from PiggyVest, Paystack, and Google. Free food and networking!",
        flyer: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80",
        interestedCount: 142,
        interestedUsers: ["std_2", "std_3", "std_4"]
    },
    {
        id: "ev_2",
        title: "Indy Hall Bonfire Night & Concert",
        category: "Parties",
        organizer: "Independence Hall Executive Council",
        organizerId: "org_2",
        date: "2026-06-25",
        time: "07:00 PM",
        venue: "Indy Hall Quadrangle, UI",
        description: "The biggest bonfire night on campus is back! Live music, suya, drinks, and special guest artist performances. Strictly a night of good vibes and unforgettable memories. Get your glow sticks at the entrance.",
        flyer: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800&auto=format&fit=crop&q=80",
        interestedCount: 389,
        interestedUsers: ["std_1", "std_3"]
    },
    {
        id: "ev_3",
        title: "TEDxUnibadan: Reimagining the Future",
        category: "Seminars",
        organizer: "TEDx Committee",
        organizerId: "org_3",
        date: "2026-06-20",
        time: "10:00 AM",
        venue: "Trenchard Hall, UI",
        description: "TEDxUnibadan brings together thinkers, innovators, and changemakers to share ideas worth spreading. This year's theme focuses on breaking boundaries and creating local solutions to global problems.",
        flyer: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&auto=format&fit=crop&q=80",
        interestedCount: 95,
        interestedUsers: ["std_1", "std_2"]
    },
    {
        id: "ev_4",
        title: "CS Welcome Party & Games Night",
        category: "Seminars",
        organizer: "Computer Science Students Association (NACOSS)",
        organizerId: "org_4",
        date: "2026-06-10",
        time: "04:00 PM",
        venue: "CS Dept Seminar Room, UI",
        description: "Welcome our freshers to the Department of Computer Science! A night of video games (FIFA, MK), board games, karaoke, small chops, and mentoring sessions. Free entry for all students.",
        flyer: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80",
        interestedCount: 64,
        interestedUsers: ["std_1", "std_4"]
    },
    {
        id: "ev_5",
        title: "Inter-Hall Athletics Cup Finals",
        category: "Sports",
        organizer: "UI Sports Council",
        organizerId: "org_5",
        date: "2026-06-12",
        time: "02:00 PM",
        venue: "UI Sports Complex",
        description: "Watch Indy, Mellanby, Kuti, Bello, Tedder, Zik, and Queen's Hall compete for athletic dominance in 100m, 200m, 4x100m relays, and football. Who wins the trophy this year?",
        flyer: "https://images.unsplash.com/photo-1502012629627-637aa97d4d0f?w=800&auto=format&fit=crop&q=80",
        interestedCount: 110,
        interestedUsers: ["std_2"]
    },
    {
        id: "ev_6",
        title: "Joint Campus Christian Fellowship Concert",
        category: "Fellowships",
        organizer: "JCCF UI Chapter",
        organizerId: "org_6",
        date: "2026-06-18",
        time: "05:00 PM",
        venue: "Trenchard Hall, UI",
        description: "A night of praise, worship, and spiritual revival. Featuring joint campus choirs, instrumentals, and inspirational drama presentations. Come expectant for an impactful evening.",
        flyer: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=800&auto=format&fit=crop&q=80",
        interestedCount: 180,
        interestedUsers: ["std_3", "std_4"]
    },
    {
        id: "ev_7",
        title: "UI Career & Internship Fair 2026",
        category: "Seminars",
        organizer: "Adeola (Career Office)",
        organizerId: "org_adeola",
        date: "2026-06-16",
        time: "10:00 AM",
        venue: "Trenchard Hall, UI",
        description: "Connect with over 50 leading companies in Nigeria hiring for internship and full-time roles. Bring your CV/resume and dress professionally. Mock interviews and resume reviews available.",
        flyer: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80",
        interestedCount: 215,
        interestedUsers: ["std_1", "std_2", "std_3"]
    },
    {
        id: "ev_8",
        title: "Mellanby Hall Dinner & Awards Night",
        category: "Parties",
        organizer: "Adeola (Mellanby Council)",
        organizerId: "org_adeola",
        date: "2026-06-28",
        time: "06:00 PM",
        venue: "Mellanby Hall Dining Hall, UI",
        description: "An evening of elegance, fine dining, and recognition. Celebrating outstanding Mellanbites and their contributions to the hall and campus community. Dress code: Formal/Black Tie.",
        flyer: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=800&auto=format&fit=crop&q=80",
        interestedCount: 145,
        interestedUsers: ["std_1", "std_3"]
    },
    {
        id: "ev_9",
        title: "Fintech Masterclass: Building Payment APIs",
        category: "Tech",
        organizer: "Adeola (Fintech Club)",
        organizerId: "org_adeola",
        date: "2026-06-22",
        time: "02:00 PM",
        venue: "Computer Science Dept Auditorium, UI",
        description: "Hands-on workshop on building and integrating modern payment APIs (Paystack, Flutterwave) in Web apps. Bring your laptops. Basic programming knowledge required.",
        flyer: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80",
        interestedCount: 92,
        interestedUsers: ["std_2", "std_4"]
    }
];

const INITIAL_USERS = [
    {
        id: "org_adeola",
        email: "adeola@ui.edu.ng",
        password: "password123",
        name: "Adeola",
        role: "organizer",
        campus: "University of Ibadan",
        interestedEvents: ["ev_1", "ev_2"]
    },
    {
        id: "std_1",
        email: "tobi.alade@ui.edu.ng",
        password: "password123",
        name: "Tobi Alade",
        role: "student",
        campus: "University of Ibadan",
        interestedEvents: ["ev_2", "ev_3", "ev_4"]
    },
    {
        id: "std_2",
        email: "chioma.okeke@ui.edu.ng",
        password: "password123",
        name: "Chioma Okeke",
        role: "student",
        campus: "University of Ibadan",
        interestedEvents: ["ev_1", "ev_3", "ev_5"]
    },
    {
        id: "std_3",
        email: "yusuf.bello@ui.edu.ng",
        password: "password123",
        name: "Yusuf Bello",
        role: "student",
        campus: "University of Ibadan",
        interestedEvents: ["ev_1", "ev_2", "ev_6"]
    },
    {
        id: "std_4",
        email: "organizer@ui.edu.ng",
        password: "password123",
        name: "UI Tech Club Admin",
        role: "organizer",
        campus: "University of Ibadan",
        interestedEvents: ["ev_1", "ev_4", "ev_6"]
    },
    {
        id: "photog_1",
        email: "photo@ui.edu.ng",
        password: "password123",
        name: "Kola ShotIt",
        role: "photographer",
        campus: "University of Ibadan",
        interestedEvents: []
    }
];

// Initialize database
let events = readJSON(EVENTS_FILE, INITIAL_EVENTS);
let users = readJSON(USERS_FILE, INITIAL_USERS);

// 1. Get events
app.get('/api/events', (req, res) => {
    res.json(events);
});

// 2. Create event
app.post('/api/events', (req, res) => {
    const { title, category, organizer, organizerId, date, time, venue, description, flyer } = req.body;
    const newEvent = {
        id: "ev_" + Date.now(),
        title,
        category,
        organizer,
        organizerId,
        date,
        time,
        venue,
        description,
        flyer: flyer || "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&auto=format&fit=crop&q=80",
        interestedCount: 0,
        interestedUsers: []
    };
    events.unshift(newEvent);
    writeJSON(EVENTS_FILE, events);
    res.status(201).json({ success: true, event: newEvent });
});

// 3. Update event
app.put('/api/events/:id', (req, res) => {
    const { id } = req.params;
    const { title, category, date, time, venue, description, flyer } = req.body;
    const idx = events.findIndex(e => e.id === id);
    if (idx === -1) return res.status(404).json({ success: false, message: "Event not found" });

    events[idx] = {
        ...events[idx],
        title,
        category,
        date,
        time,
        venue,
        description,
        flyer: flyer || events[idx].flyer
    };
    writeJSON(EVENTS_FILE, events);
    res.json({ success: true, event: events[idx] });
});

// 4. Delete event
app.delete('/api/events/:id', (req, res) => {
    const { id } = req.params;
    const idx = events.findIndex(e => e.id === id);
    if (idx === -1) return res.status(404).json({ success: false, message: "Event not found" });

    events = events.filter(e => e.id !== id);
    writeJSON(EVENTS_FILE, events);
    res.json({ success: true });
});

// 5. RSVP toggle
app.post('/api/events/:id/rsvp', (req, res) => {
    const { id } = req.params;
    const { userId } = req.body;

    const eventIdx = events.findIndex(e => e.id === id);
    const userIdx = users.findIndex(u => u.id === userId);

    if (eventIdx === -1 || userIdx === -1) {
        return res.status(404).json({ success: false, message: "Event or user not found" });
    }

    const event = events[eventIdx];
    const user = users[userIdx];

    if (!event.interestedUsers) event.interestedUsers = [];
    if (!user.interestedEvents) user.interestedEvents = [];

    const userIdxInEvent = event.interestedUsers.indexOf(userId);
    const eventIdxInUser = user.interestedEvents.indexOf(id);

    let isInterested = false;
    if (userIdxInEvent === -1) {
        event.interestedUsers.push(userId);
        event.interestedCount = (event.interestedCount || 0) + 1;
        user.interestedEvents.push(id);
        isInterested = true;
    } else {
        event.interestedUsers.splice(userIdxInEvent, 1);
        event.interestedCount = Math.max(0, (event.interestedCount || 0) - 1);
        user.interestedEvents.splice(eventIdxInUser, 1);
        isInterested = false;
    }

    events[eventIdx] = event;
    users[userIdx] = user;

    writeJSON(EVENTS_FILE, events);
    writeJSON(USERS_FILE, users);

    res.json({ success: true, isInterested, count: event.interestedCount, user });
});

// 6. User Login
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (user) {
        const sessionUser = { ...user };
        delete sessionUser.password;
        res.json({ success: true, user: sessionUser });
    } else {
        res.status(401).json({ success: false, message: "Invalid email or password" });
    }
});

// 7. User Register
app.post('/api/auth/register', (req, res) => {
    const { name, email, password, role } = req.body;
    const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
        return res.status(400).json({ success: false, message: "Email is already registered" });
    }

    const newUser = {
        id: "std_" + Date.now(),
        name,
        email,
        password,
        role,
        campus: "University of Ibadan",
        interestedEvents: []
    };

    users.push(newUser);
    writeJSON(USERS_FILE, users);

    const sessionUser = { ...newUser };
    delete sessionUser.password;
    res.status(201).json({ success: true, user: sessionUser });
});

// 8. Platform Stats (admin)
app.get('/api/stats', (req, res) => {
    const freshUsers = readJSON(USERS_FILE, INITIAL_USERS);
    const freshEvents = readJSON(EVENTS_FILE, INITIAL_EVENTS);

    const totalUsers    = freshUsers.length;
    const students      = freshUsers.filter(u => u.role === 'student').length;
    const organizers    = freshUsers.filter(u => u.role === 'organizer').length;
    const photographers = freshUsers.filter(u => u.role === 'photographer').length;
    const totalEvents   = freshEvents.length;
    const totalRSVPs    = freshEvents.reduce((s, e) => s + (e.interestedCount || 0), 0);

    // Recent signups – last 5 by id (id encodes timestamp for new signups)
    const recentSignups = freshUsers
        .filter(u => u.id.startsWith('std_') && !isNaN(u.id.replace('std_','')))
        .sort((a, b) => Number(b.id.replace('std_','')) - Number(a.id.replace('std_','')))
        .slice(0, 5)
        .map(u => ({ id: u.id, name: u.name, email: u.email, role: u.role, campus: u.campus }));

    // Category breakdown
    const catMap = {};
    freshEvents.forEach(ev => { catMap[ev.category] = (catMap[ev.category] || 0) + 1; });

    res.json({
        success: true,
        stats: {
            totalUsers, students, organizers, photographers,
            totalEvents, totalRSVPs,
            avgRSVPsPerEvent: totalEvents ? Math.round(totalRSVPs / totalEvents) : 0,
            categoryBreakdown: catMap,
            recentSignups
        }
    });
});

// 9. All Users list (admin — no auth for MVP; protect in production)
app.get('/api/users', (req, res) => {
    const freshUsers = readJSON(USERS_FILE, INITIAL_USERS);
    const safe = freshUsers.map(u => {
        const { password, ...rest } = u;
        return rest;
    });
    res.json({ success: true, users: safe, total: safe.length });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 CampusPulse Backend Server running on http://localhost:${PORT}`);
});
