// ========================================
// Personal Co-Pilot - Background Service Worker
// ========================================

console.log('[CoPilot] Background script starting...');

const PRAYER_NAMES = {
  Fajr: 'Fajr',
  Dhuhr: 'Dhuhr',
  Asr: 'Asr',
  Maghrib: 'Maghrib',
  Isha: 'Isha'
};

const PRAYER_MESSAGES = {
  Fajr: 'Time for Fajr. Start your day with purpose.',
  Dhuhr: 'Dhuhr time. Take a moment from your busy day.',
  Asr: 'Asr time. A break to recharge your spirit.',
  Maghrib: 'Maghrib time. The sun has set.',
  Isha: 'Isha time. End your day mindfully.'
};

const BREAK_MESSAGES = [
  { title: 'Time to Stand! 🚶', message: 'You\'ve been sitting for a while. Stand up and stretch.' },
  { title: 'Take a Break! 🧘', message: 'Walk around to refresh your mind and body.' },
  { title: 'Move Your Body! 💪', message: 'Do some light stretching. Your body needs movement.' },
  { title: 'Break Time! ☕', message: 'Get a drink, walk to the window, breathe fresh air.' },
  { title: 'Time to Move! 🏃', message: 'Sitting too long isn\'t healthy. Let\'s move a bit!' }
];

// ==================== Send to All Tabs ====================
async function sendToAllTabs(message) {
  try {
    const tabs = await chrome.tabs.query({});
    let sentCount = 0;
    
    for (const tab of tabs) {
      if (tab.url && 
          !tab.url.startsWith('chrome://') && 
          !tab.url.startsWith('chrome-extension://') &&
          !tab.url.startsWith('about:')) {
        try {
          await chrome.tabs.sendMessage(tab.id, message);
          sentCount++;
          console.log('[CoPilot] Sent to tab:', tab.id);
        } catch (e) {
          // Tab might not have content script loaded
          console.log('[CoPilot] Could not send to tab:', tab.id, e.message);
        }
      }
    }
    
    console.log('[CoPilot] Total sent:', sentCount, 'tabs');
    return sentCount;
  } catch (error) {
    console.error('[CoPilot] sendToAllTabs error:', error);
    return 0;
  }
}

// ==================== Prayer Notifications ====================
async function showPrayerNotification(prayerKey, isReminder) {
  console.log('[CoPilot] showPrayerNotification:', prayerKey, 'isReminder:', isReminder);
  
  const { settings, prayerTimes } = await chrome.storage.local.get(['settings', 'prayerTimes']);
  
  if (!settings?.notifEnabled) {
    console.log('[CoPilot] Notifications disabled');
    return;
  }
  
  const prayerName = PRAYER_NAMES[prayerKey] || prayerKey;
  const prayerTime = prayerTimes?.[prayerKey] || '--:--';
  const reminderMinutes = settings?.reminderMinutes || 5;
  
  const notificationData = {
    prayerName,
    prayerTime,
    message: isReminder 
      ? `${prayerName} is coming up in ${reminderMinutes} minutes`
      : PRAYER_MESSAGES[prayerKey],
    isReminder,
    reminderMinutes,
    soundEnabled: settings?.soundEnabled !== false
  };

  console.log('[CoPilot] Sending prayer notification:', notificationData);
  
  const count = await sendToAllTabs({
    type: 'SHOW_PRAYER_NOTIFICATION',
    data: notificationData
  });
  
  // Set badge
  chrome.action.setBadgeText({ text: '!' });
  chrome.action.setBadgeBackgroundColor({ color: '#f59e0b' });
  
  setTimeout(() => {
    chrome.action.setBadgeText({ text: '' });
  }, 60000);
  
  return count;
}

// ==================== Break Notifications ====================
async function showBreakNotification() {
  console.log('[CoPilot] showBreakNotification triggered');
  
  const { settings, onBreak } = await chrome.storage.local.get(['settings', 'onBreak']);
  
  if (!settings?.breakEnabled || onBreak) {
    console.log('[CoPilot] Break disabled or already on break');
    return;
  }
  
  const randomMsg = BREAK_MESSAGES[Math.floor(Math.random() * BREAK_MESSAGES.length)];
  
  const count = await sendToAllTabs({
    type: 'SHOW_BREAK_NOTIFICATION',
    data: {
      type: 'break_time',
      title: randomMsg.title,
      message: randomMsg.message,
      duration: settings?.breakDuration || 5,
      soundEnabled: settings?.soundEnabled !== false
    }
  });
  
  console.log('[CoPilot] Break notification sent to', count, 'tabs');
  
  // Set badge
  chrome.action.setBadgeText({ text: '🚶' });
  chrome.action.setBadgeBackgroundColor({ color: '#10b981' });
}

async function startBreak() {
  console.log('[CoPilot] startBreak');
  
  const { settings } = await chrome.storage.local.get('settings');
  const duration = (settings?.breakDuration || 5) * 60 * 1000;
  
  await chrome.storage.local.set({
    onBreak: {
      startTime: Date.now(),
      endTime: Date.now() + duration
    }
  });
  
  // Clear break reminder, set end-of-break alarm
  await chrome.alarms.clear('break_reminder');
  await chrome.alarms.create('break_end', { when: Date.now() + duration });
  
  await sendToAllTabs({
    type: 'SHOW_BREAK_NOTIFICATION',
    data: {
      type: 'break_started',
      duration: settings?.breakDuration || 5,
      message: 'Break started! Stand up, walk around, and stretch.',
      soundEnabled: settings?.soundEnabled !== false
    }
  });
}

async function endBreak() {
  console.log('[CoPilot] endBreak');
  
  await chrome.storage.local.set({ onBreak: null });
  
  await sendToAllTabs({
    type: 'SHOW_BREAK_NOTIFICATION',
    data: {
      type: 'break_ended',
      message: 'Break\'s over! Time to get back to work! 💪'
    }
  });
  
  chrome.action.setBadgeText({ text: '' });
  
  // Restart break timer
  await scheduleBreakReminder();
}

// ==================== Scheduling ====================
async function schedulePrayerAlarms() {
  console.log('[CoPilot] schedulePrayerAlarms');
  
  const { prayerTimes, settings } = await chrome.storage.local.get(['prayerTimes', 'settings']);
  
  if (!prayerTimes) {
    console.log('[CoPilot] No prayer times available');
    return;
  }
  
  if (!settings?.notifEnabled) {
    console.log('[CoPilot] Prayer notifications disabled');
    return;
  }
  
  // Clear existing prayer alarms
  const alarms = await chrome.alarms.getAll();
  for (const alarm of alarms) {
    if (alarm.name.startsWith('prayer_')) {
      await chrome.alarms.clear(alarm.name);
    }
  }
  
  const now = new Date();
  const nowMs = now.getTime();
  const reminderMinutes = settings?.reminderMinutes || 5;
  
  console.log('[CoPilot] Current time:', now.toLocaleTimeString());
  console.log('[CoPilot] Reminder minutes:', reminderMinutes);
  
  const prayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  let scheduled = 0;
  
  for (const prayer of prayers) {
    const timeStr = prayerTimes[prayer];
    if (!timeStr) continue;
    
    const [hours, minutes] = timeStr.split(':').map(Number);
    const prayerDate = new Date(now);
    prayerDate.setHours(hours, minutes, 0, 0);
    const prayerMs = prayerDate.getTime();
    
    // Schedule prayer time alarm
    if (prayerMs > nowMs) {
      await chrome.alarms.create(`prayer_${prayer}`, { when: prayerMs });
      console.log(`[CoPilot] Scheduled: prayer_${prayer} at ${prayerDate.toLocaleTimeString()}`);
      scheduled++;
      
      // Schedule reminder alarm
      if (reminderMinutes > 0) {
        const reminderMs = prayerMs - (reminderMinutes * 60 * 1000);
        if (reminderMs > nowMs) {
          await chrome.alarms.create(`prayer_${prayer}_reminder`, { when: reminderMs });
          console.log(`[CoPilot] Scheduled: prayer_${prayer}_reminder at ${new Date(reminderMs).toLocaleTimeString()}`);
          scheduled++;
        }
      }
    }
  }
  
  console.log('[CoPilot] Total prayer alarms scheduled:', scheduled);
  
  // Log all alarms for debugging
  const allAlarms = await chrome.alarms.getAll();
  console.log('[CoPilot] All active alarms:', allAlarms.map(a => ({
    name: a.name,
    time: new Date(a.scheduledTime).toLocaleTimeString()
  })));
}

async function scheduleBreakReminder() {
  console.log('[CoPilot] scheduleBreakReminder');
  
  const { settings, onBreak, breakStartTime } = await chrome.storage.local.get(['settings', 'onBreak', 'breakStartTime']);
  
  if (!settings?.breakEnabled) {
    console.log('[CoPilot] Break reminder disabled');
    await chrome.alarms.clear('break_reminder');
    return;
  }
  
  if (onBreak) {
    console.log('[CoPilot] Currently on break, skipping');
    return;
  }
  
  await chrome.alarms.clear('break_reminder');
  
  const intervalMinutes = settings?.breakInterval || 30;
  const intervalMs = intervalMinutes * 60 * 1000;
  
  // Calculate next break time
  const startTime = breakStartTime || Date.now();
  const elapsed = Date.now() - startTime;
  let nextBreakMs;
  
  if (elapsed >= intervalMs) {
    // Time for break now or overdue
    nextBreakMs = Date.now() + 1000; // 1 second from now
  } else {
    nextBreakMs = startTime + intervalMs;
  }
  
  await chrome.alarms.create('break_reminder', { when: nextBreakMs });
  
  const nextBreakDate = new Date(nextBreakMs);
  console.log(`[CoPilot] Break reminder scheduled at ${nextBreakDate.toLocaleTimeString()} (in ${Math.round((nextBreakMs - Date.now()) / 60000)} minutes)`);
}

async function scheduleDailyUpdate() {
  await chrome.alarms.clear('daily_update');
  
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 5, 0, 0);
  
  await chrome.alarms.create('daily_update', { 
    when: tomorrow.getTime(),
    periodInMinutes: 24 * 60 
  });
  
  console.log('[CoPilot] Daily update scheduled for', tomorrow.toLocaleString());
}

// ==================== Custom Reminders ====================
async function scheduleCustomReminders() {
  console.log('[CoPilot] scheduleCustomReminders');
  
  // Clear existing custom reminder alarms
  const alarms = await chrome.alarms.getAll();
  for (const alarm of alarms) {
    if (alarm.name.startsWith('custom_')) {
      await chrome.alarms.clear(alarm.name);
    }
  }
  
  const { reminders } = await chrome.storage.local.get('reminders');
  
  if (!reminders || reminders.length === 0) {
    console.log('[CoPilot] No custom reminders to schedule');
    return;
  }
  
  const now = new Date();
  const today = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
  const currentTime = now.getHours() * 60 + now.getMinutes();
  
  let scheduled = 0;
  
  for (const reminder of reminders) {
    if (!reminder.enabled) continue;
    
    // Check if reminder should fire today
    if (reminder.days.includes(today)) {
      const [hours, minutes] = reminder.time.split(':').map(Number);
      const reminderMinutes = hours * 60 + minutes;
      
      if (reminderMinutes > currentTime) {
        // Schedule for today
        const reminderDate = new Date(now);
        reminderDate.setHours(hours, minutes, 0, 0);
        
        await chrome.alarms.create(`custom_${reminder.id}`, {
          when: reminderDate.getTime()
        });
        
        console.log(`[CoPilot] Scheduled: custom_${reminder.id} (${reminder.title}) at ${reminderDate.toLocaleTimeString()}`);
        scheduled++;
      }
    }
    
    // Also schedule for tomorrow if applicable
    const tomorrow = (today + 1) % 7;
    if (reminder.days.includes(tomorrow)) {
      const [hours, minutes] = reminder.time.split(':').map(Number);
      
      const reminderDate = new Date(now);
      reminderDate.setDate(reminderDate.getDate() + 1);
      reminderDate.setHours(hours, minutes, 0, 0);
      
      await chrome.alarms.create(`custom_${reminder.id}_tomorrow`, {
        when: reminderDate.getTime()
      });
      
      console.log(`[CoPilot] Scheduled tomorrow: custom_${reminder.id} (${reminder.title}) at ${reminderDate.toLocaleTimeString()}`);
      scheduled++;
    }
  }
  
  console.log(`[CoPilot] Total custom reminders scheduled: ${scheduled}`);
}

async function showCustomReminderNotification(reminderId) {
  console.log('[CoPilot] showCustomReminderNotification:', reminderId);
  
  const { reminders, settings } = await chrome.storage.local.get(['reminders', 'settings']);
  
  // Remove _tomorrow suffix if present
  const actualId = reminderId.replace('_tomorrow', '');
  const reminder = reminders?.find(r => r.id === actualId);
  
  if (!reminder) {
    console.log('[CoPilot] Reminder not found:', actualId);
    return;
  }
  
  if (!reminder.enabled) {
    console.log('[CoPilot] Reminder disabled:', actualId);
    return;
  }
  
  const count = await sendToAllTabs({
    type: 'SHOW_CUSTOM_REMINDER',
    data: {
      id: reminder.id,
      title: reminder.title,
      time: reminder.time,
      message: reminder.message,
      icon: reminder.icon,
      url: reminder.url,
      soundEnabled: settings?.soundEnabled !== false
    }
  });
  
  console.log('[CoPilot] Custom reminder sent to', count, 'tabs');
  
  // Set badge
  chrome.action.setBadgeText({ text: reminder.icon.substring(0, 2) });
  chrome.action.setBadgeBackgroundColor({ color: '#f59e0b' });
  
  setTimeout(() => {
    chrome.action.setBadgeText({ text: '' });
  }, 60000);
  
  // Reschedule for next occurrence
  await scheduleCustomReminders();
}

// ==================== Alarm Handler ====================
chrome.alarms.onAlarm.addListener(async (alarm) => {
  console.log('[CoPilot] ⏰ ALARM TRIGGERED:', alarm.name, 'at', new Date().toLocaleTimeString());
  
  try {
    // Prayer time alarm
    if (alarm.name.startsWith('prayer_') && !alarm.name.includes('_reminder')) {
      const prayerKey = alarm.name.replace('prayer_', '');
      console.log('[CoPilot] Prayer time alarm for:', prayerKey);
      await showPrayerNotification(prayerKey, false);
    }
    
    // Prayer reminder alarm
    if (alarm.name.includes('_reminder') && alarm.name.startsWith('prayer_')) {
      const prayerKey = alarm.name.replace('prayer_', '').replace('_reminder', '');
      console.log('[CoPilot] Prayer reminder alarm for:', prayerKey);
      await showPrayerNotification(prayerKey, true);
    }
    
    // Break reminder alarm
    if (alarm.name === 'break_reminder') {
      console.log('[CoPilot] Break reminder alarm');
      await showBreakNotification();
      
      // Reschedule for repeat reminder if ignored
      const { settings } = await chrome.storage.local.get('settings');
      if (settings?.breakEnabled) {
        await chrome.alarms.create('break_reminder', { delayInMinutes: 5 });
        console.log('[CoPilot] Break reminder will repeat in 5 minutes');
      }
    }
    
    // Break end alarm
    if (alarm.name === 'break_end') {
      console.log('[CoPilot] Break end alarm');
      await endBreak();
    }
    
    // Daily update
    if (alarm.name === 'daily_update') {
      console.log('[CoPilot] Daily update alarm');
      await fetchPrayerTimes();
      await scheduleCustomReminders(); // Reschedule custom reminders daily
    }
    
    // Custom reminders
    if (alarm.name.startsWith('custom_')) {
      const reminderId = alarm.name.replace('custom_', '');
      console.log('[CoPilot] Custom reminder alarm:', reminderId);
      await showCustomReminderNotification(reminderId);
    }
    
    // Keepalive - just log
    if (alarm.name === 'keepalive') {
      console.log('[CoPilot] Keepalive ping');
    }
  } catch (error) {
    console.error('[CoPilot] Alarm handler error:', error);
  }
});

// ==================== Message Handler ====================
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('[CoPilot] Message received:', message.type);
  
  (async () => {
    try {
      switch (message.type) {
        case 'SCHEDULE_NOTIFICATIONS':
          await schedulePrayerAlarms();
          sendResponse({ success: true });
          break;
          
        case 'TEST_NOTIFICATION':
          const count = await sendToAllTabs({ type: 'TEST_NOTIFICATION' });
          sendResponse({ success: true, tabCount: count });
          break;
          
        case 'GET_ALARMS':
          const alarms = await chrome.alarms.getAll();
          sendResponse({ alarms });
          break;
          
        case 'UPDATE_BREAK_SETTINGS':
          await chrome.storage.local.set({ breakStartTime: Date.now() });
          await scheduleBreakReminder();
          sendResponse({ success: true });
          break;
          
        case 'START_BREAK_NOW':
          await startBreak();
          sendResponse({ success: true });
          break;
          
        case 'RESET_BREAK_TIMER':
          await chrome.storage.local.set({ breakStartTime: Date.now(), onBreak: null });
          await scheduleBreakReminder();
          sendResponse({ success: true });
          break;
          
        case 'GET_BREAK_STATUS':
          const breakData = await chrome.storage.local.get(['breakStartTime', 'onBreak']);
          sendResponse(breakData);
          break;
          
        case 'SCHEDULE_CUSTOM_REMINDERS':
          await scheduleCustomReminders();
          sendResponse({ success: true });
          break;
          
        default:
          sendResponse({ success: false, error: 'Unknown message type' });
      }
    } catch (error) {
      console.error('[CoPilot] Message handler error:', error);
      sendResponse({ success: false, error: error.message });
    }
  })();
  
  return true; // Keep channel open for async response
});

// ==================== Fetch Prayer Times ====================
async function fetchPrayerTimes() {
  console.log('[CoPilot] fetchPrayerTimes');
  
  const { settings } = await chrome.storage.local.get('settings');
  if (!settings) {
    console.log('[CoPilot] No settings found');
    return;
  }
  
  const { city, country, method } = settings;
  const today = new Date();
  const dateStr = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
  
  console.log('[CoPilot] Fetching prayer times for:', city, country);
  
  try {
    const response = await fetch(
      `https://api.aladhan.com/v1/timingsByCity/${dateStr}?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=${method}`
    );
    
    if (response.ok) {
      const data = await response.json();
      if (data.code === 200) {
        await chrome.storage.local.set({
          prayerTimes: data.data.timings,
          prayerDate: dateStr
        });
        console.log('[CoPilot] Prayer times saved:', data.data.timings);
        
        // Schedule alarms
        await schedulePrayerAlarms();
      }
    }
  } catch (error) {
    console.error('[CoPilot] Fetch prayer times error:', error);
  }
}

// ==================== Initialization ====================
async function initialize() {
  console.log('[CoPilot] Initializing...');
  
  // Ensure default settings
  const { settings } = await chrome.storage.local.get('settings');
  if (!settings) {
    const defaultSettings = {
      notifEnabled: true,
      soundEnabled: true,
      reminderMinutes: 5,
      city: 'Jakarta',
      country: 'Indonesia',
      method: 20,
      userName: '',
      breakEnabled: true,
      breakInterval: 30,
      breakDuration: 5
    };
    await chrome.storage.local.set({ settings: defaultSettings });
    console.log('[CoPilot] Default settings saved');
  }
  
  // Initialize break start time
  const { breakStartTime } = await chrome.storage.local.get('breakStartTime');
  if (!breakStartTime) {
    await chrome.storage.local.set({ breakStartTime: Date.now() });
  }
  
  // Create keepalive alarm
  await chrome.alarms.create('keepalive', { periodInMinutes: 1 });
  
  // Fetch prayer times and schedule alarms
  await fetchPrayerTimes();
  
  // Schedule break reminder
  await scheduleBreakReminder();
  
  // Schedule custom reminders
  await scheduleCustomReminders();
  
  // Schedule daily update
  await scheduleDailyUpdate();
  
  console.log('[CoPilot] Initialization complete!');
}

// On Install
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('[CoPilot] Extension installed:', details.reason);
  await initialize();
});

// On Startup
chrome.runtime.onStartup.addListener(async () => {
  console.log('[CoPilot] Browser started');
  
  // Reset break timer on startup
  await chrome.storage.local.set({ breakStartTime: Date.now(), onBreak: null });
  
  await initialize();
});

// Initial run (for when service worker restarts)
initialize();

console.log('[CoPilot] Background script loaded');
