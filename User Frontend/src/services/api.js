import { DEFAULT_EVENTS } from "@/lib/mockEvents";

// Helper to load/save in localStorage
const getDB = (key, defaultVal) => {
  try {
    const val = localStorage.getItem(key);
    if (!val) {
      localStorage.setItem(key, JSON.stringify(defaultVal));
      return defaultVal;
    }
    return JSON.parse(val);
  } catch {
    return defaultVal;
  }
};

const setDB = (key, val) => {
  localStorage.setItem(key, JSON.stringify(val));
};

export const api = {
  events: {
    list: () => {
      return new Promise((resolve) => {
        setTimeout(() => {
          const events = getDB("aurevia_events", DEFAULT_EVENTS);
          // Filter for only approved events to show to general public, or keep pending accessible for owners
          const approved = events.filter((e) => e.status === "approved");
          resolve(approved);
        }, 400);
      });
    },
    getById: (id) => {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const events = getDB("aurevia_events", DEFAULT_EVENTS);
          const event = events.find((e) => e.id === id || e._id === id);
          if (event) {
            resolve(event);
          } else {
            reject(new Error("Event not found"));
          }
        }, 300);
      });
    },
    myEvents: () => {
      return new Promise((resolve) => {
        setTimeout(() => {
          const events = getDB("aurevia_events", DEFAULT_EVENTS);
          const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
          const my = events.filter((e) => e.creatorId === currentUser.id);
          resolve(my);
        }, 300);
      });
    },
    registered: () => {
      return new Promise((resolve) => {
        setTimeout(() => {
          const registeredIds = getDB("aurevia_registered_events", []);
          const events = getDB("aurevia_events", DEFAULT_EVENTS);
          const registeredEvents = events.filter((e) =>
            registeredIds.includes(e.id),
          );
          resolve(registeredEvents);
        }, 300);
      });
    },
    create: (payload) => {
      return new Promise((resolve) => {
        setTimeout(() => {
          const events = getDB("aurevia_events", DEFAULT_EVENTS);
          const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

          const newEvent = {
            ...payload,
            id: `evt-${Date.now()}`,
            _id: `evt-${Date.now()}`,
            registeredCount: 0,
            creatorId: currentUser.id,
            creatorName: currentUser.name,
            status: "pending", // Pending approval
            isLive: false,
            meetingLink:
              payload.mode === "Online" ? payload.meetingLink || "" : null,
          };

          events.push(newEvent);
          setDB("aurevia_events", events);

          // Add eventCreated notification
          api.notifications.add({
            type: "eventCreated",
            message: `New event "${newEvent.title}" submitted for admin approval by ${currentUser.name}.`,
            metadata: { eventId: newEvent.id },
          });

          resolve({ success: true, event: newEvent });
        }, 500);
      });
    },
    update: (id, payload) => {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const events = getDB("aurevia_events", DEFAULT_EVENTS);
          const index = events.findIndex((e) => e.id === id);
          if (index !== -1) {
            events[index] = {
              ...events[index],
              ...payload,
              // If mode changed to Offline, clear meetingLink
              meetingLink:
                payload.mode === "Offline"
                  ? null
                  : payload.meetingLink || events[index].meetingLink,
            };
            setDB("aurevia_events", events);
            resolve({ success: true, event: events[index] });
          } else {
            reject(new Error("Event not found"));
          }
        }, 400);
      });
    },
    goLive: (id, meetingLink) => {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const events = getDB("aurevia_events", DEFAULT_EVENTS);
          const index = events.findIndex((e) => e.id === id);
          if (index !== -1) {
            events[index].isLive = true;
            if (events[index].mode === "Online" && meetingLink) {
              events[index].meetingLink = meetingLink;
            }
            setDB("aurevia_events", events);

            // Trigger notification
            api.notifications.add({
              type: "eventLive",
              message: `The event "${events[index].title}" is now LIVE!`,
              metadata: { eventId: events[index].id },
            });

            resolve({ success: true, event: events[index] });
          } else {
            reject(new Error("Event not found"));
          }
        }, 300);
      });
    },
    delete: (id) => {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const events = getDB("aurevia_events", DEFAULT_EVENTS);
          const index = events.findIndex((e) => e.id === id);
          if (index !== -1) {
            events.splice(index, 1);
            setDB("aurevia_events", events);
            resolve({ success: true });
          } else {
            reject(new Error("Event not found"));
          }
        }, 300);
      });
    },
    register: (id) => {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const events = getDB("aurevia_events", DEFAULT_EVENTS);
          const index = events.findIndex((e) => e.id === id);
          if (index === -1) {
            reject(new Error("Event not found"));
            return;
          }

          const event = events[index];
          if (event.registeredCount >= event.maxCapacity) {
            reject(new Error("Event is full"));
            return;
          }

          const registeredIds = getDB("aurevia_registered_events", []);
          if (registeredIds.includes(id)) {
            resolve({ success: true, message: "Already registered" });
            return;
          }

          registeredIds.push(id);
          setDB("aurevia_registered_events", registeredIds);

          // Increment registration count
          event.registeredCount += 1;
          setDB("aurevia_events", events);

          // Trigger notification
          api.notifications.add({
            type: "eventRegistered",
            message: `Successfully registered for "${event.title}"! See you there.`,
            metadata: { eventId: event.id },
          });

          resolve({ success: true, event });
        }, 400);
      });
    },
  },
  notifications: {
    add: (payload) => {
      return new Promise((resolve) => {
        setTimeout(() => {
          const notifications = getDB("aurevia_notifications", []);
          const newNotif = {
            id: `notif-${Date.now()}`,
            ...payload,
            read: false,
            createdAt: new Date().toISOString(),
          };
          notifications.push(newNotif);
          setDB("aurevia_notifications", notifications);
          resolve({ success: true, notification: newNotif });
        }, 100);
      });
    },
  },
};
