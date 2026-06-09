export const getEventEndDateTime = (event) => {
  try {
    if (!event.date) return new Date();
    let startTimeStr = '12:00 PM';
    let endTimeStr = '01:00 PM';
    if (event.time) {
      const parts = event.time.includes(' – ') ? event.time.split(' – ') : event.time.split('-');
      if (parts[0]) startTimeStr = parts[0].trim();
      if (parts[1]) {
        endTimeStr = parts[1].replace('(next day)', '').trim();
      } else {
        // Fallback: 1 hour after start
        const startDateTime = new Date(`${event.date} ${startTimeStr}`);
        return new Date(startDateTime.getTime() + 60 * 60 * 1000);
      }
    }
    
    let eventEndDateStr = event.date;
    const crossesMidnight = (event.time && event.time.includes('(next day)')) || 
                           (startTimeStr.toLowerCase().includes('pm') && endTimeStr.toLowerCase().includes('am'));
    if (crossesMidnight) {
      const d = new Date(event.date);
      d.setDate(d.getDate() + 1);
      eventEndDateStr = d.toISOString().split('T')[0];
    }
    
    const endDateTime = new Date(`${eventEndDateStr} ${endTimeStr}`);
    if (isNaN(endDateTime.getTime())) {
      const startDateTime = new Date(`${event.date} ${startTimeStr}`);
      return new Date(startDateTime.getTime() + 2 * 60 * 60 * 1000);
    }
    return endDateTime;
  } catch {
    return new Date();
  }
};

export const isEventEnded = (event) => {
  const endDateTime = getEventEndDateTime(event);
  return Date.now() > endDateTime.getTime();
};

export const isJoinButtonEnabled = (event) => {
  const now = Date.now();
  const startTimeStr = event.time ? event.time.split(' – ')[0] : '12:00 PM';
  const eventDateTime = new Date(`${event.date} ${startTimeStr}`);
  if (isNaN(eventDateTime.getTime())) return false;
  
  const diffMs = eventDateTime.getTime() - now;
  
  // Keep it disabled until 30 minutes before the event starts.
  // diffMs > 30 * 60 * 1000 means we are more than 30 minutes away from start.
  if (diffMs > 30 * 60 * 1000) {
    return false;
  }
  
  // If the event is live, check if it has been live for more than 30 minutes
  if (event.isLive) {
    const liveAtTime = event.liveAt ? new Date(event.liveAt).getTime() : eventDateTime.getTime();
    if (now - liveAtTime >= 30 * 60 * 1000) {
      return false; // Disable button exactly 30 minutes after event becomes live
    }
  }
  
  return true;
};
