// Verification Test Suite for Campus Connect MVP State Management
import './mockEnv.js'; // Must be first to mock globals
import assert from 'assert';
import state from './js/state.js';


console.log("🧪 Starting Campus Connect State Controller Tests...\n");




try {
    // Test 1: Seeding
    console.log("⚡ Test 1: Verifying DB initialization & seeding...");
    const initialEvents = state.getEvents();
    const initialUsers = state.getUsers();
    assert.ok(initialEvents.length > 0, "Events should be seeded");
    assert.ok(initialUsers.length > 0, "Users should be seeded");
    console.log(`✅ Success: Seeded ${initialEvents.length} events and ${initialUsers.length} users.\n`);

    // Test 2: Authentication (Login)
    console.log("⚡ Test 2: Verifying user authentication (login)...");
    const loginRes = state.login("tobi.alade@ui.edu.ng", "password123");
    assert.strictEqual(loginRes.success, true, "Login should succeed");
    assert.strictEqual(state.currentUser.name, "Tobi Alade", "CurrentUser name mismatch");
    console.log("✅ Success: Authenticated student user Tobi Alade.\n");

    // Test 3: Toggle RSVP/Interested status
    console.log("⚡ Test 3: Verifying event interest toggle (RSVP)...");
    const targetEvent = initialEvents[0]; // ev_1
    const originalCount = targetEvent.interestedCount;
    
    // Toggle ON
    console.log(`Original interest count: ${originalCount}`);
    const toggleOnRes = state.toggleInterested(targetEvent.id);
    assert.strictEqual(toggleOnRes.success, true, "Toggle interest ON should succeed");
    assert.strictEqual(toggleOnRes.isInterested, true, "Should return isInterested = true");
    assert.strictEqual(toggleOnRes.count, originalCount + 1, "Count should increment by 1");

    // Check persistence inside user record
    const updatedUser = state.currentUser;
    assert.ok(updatedUser.interestedEvents.includes(targetEvent.id), "Event ID should be in user's interestedEvents");
    
    // Toggle OFF
    const toggleOffRes = state.toggleInterested(targetEvent.id);
    assert.strictEqual(toggleOffRes.success, true, "Toggle interest OFF should succeed");
    assert.strictEqual(toggleOffRes.isInterested, false, "Should return isInterested = false");
    assert.strictEqual(toggleOffRes.count, originalCount, "Count should decrement back to original");
    assert.ok(!state.currentUser.interestedEvents.includes(targetEvent.id), "Event ID should be removed from user's interestedEvents");
    
    console.log("✅ Success: Toggled event interest on/off correctly with data persistence.\n");

    // Test 4: Access Control for Event Creation
    console.log("⚡ Test 4: Verifying authorization rules for event creation...");
    // Current user is "Tobi Alade" (a Student)
    const unauthorizedRes = state.createEvent({
        title: "Malicious Event",
        category: "Parties",
        venue: "UI Hall",
        date: "2026-06-25",
        time: "10:00 PM",
        description: "Should fail"
    });
    assert.strictEqual(unauthorizedRes.success, false, "Student should not be allowed to create events");
    console.log("✅ Success: Prevented unauthorized student from creating event.\n");

    // Log in as organizer
    state.login("organizer@ui.edu.ng", "password123");
    assert.strictEqual(state.currentUser.role, "organizer", "Should be logged in as organizer");

    // Create event
    const newEventData = {
        title: "Innovate UI Hackathon",
        category: "Tech",
        venue: "Faculty of Technology, UI",
        date: "2026-07-01",
        time: "08:00 AM",
        description: "24-hour hackathon for student builders at UI.",
        flyer: ""
    };
    const authorizedRes = state.createEvent(newEventData);
    assert.strictEqual(authorizedRes.success, true, "Organizer should be allowed to create events");
    assert.ok(authorizedRes.event.id.startsWith("ev_"), "Event ID should start with ev_");
    
    // Check if added to feed
    const allEvents = state.getEvents();
    assert.strictEqual(allEvents[0].title, "Innovate UI Hackathon", "New event should be at top of list");
    console.log("✅ Success: Organizer created event and pushed it to feed.\n");

    console.log("🎉 All tests passed successfully!");
    process.exit(0);

} catch (err) {
    console.error("❌ Test failed!");
    console.error(err);
    process.exit(1);
}
