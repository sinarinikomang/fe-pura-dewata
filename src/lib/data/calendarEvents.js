// lib/data/calendarEvents.js

let events = [];

export const calendarEventsDB = {
  // Get all events
  getAllEvents: () => {
    // Coba load dari localStorage jika ada
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('calendarEvents');
        if (saved) {
          return JSON.parse(saved);
        }
      } catch (error) {
        console.error("Error loading events from localStorage:", error);
      }
    }
    
    return events; // Return array kosong jika tidak ada data
  },

  // Add new event
  addEvent: (event) => {
    const newEvent = {
      ...event,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    
    const currentEvents = calendarEventsDB.getAllEvents();
    const updatedEvents = [...currentEvents, newEvent];
    
    // Save to localStorage
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('calendarEvents', JSON.stringify(updatedEvents));
      } catch (error) {
        console.error("Error saving event to localStorage:", error);
      }
    } else {
      events = updatedEvents;
    }
    
    return newEvent;
  },

  // Delete event
  deleteEvent: (id) => {
    const currentEvents = calendarEventsDB.getAllEvents();
    const updatedEvents = currentEvents.filter(event => event.id !== id);
    
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('calendarEvents', JSON.stringify(updatedEvents));
      } catch (error) {
        console.error("Error deleting event from localStorage:", error);
      }
    } else {
      events = updatedEvents;
    }
    
    return updatedEvents;
  }
};