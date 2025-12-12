// ========================================
// Personal Co-Pilot - Main Script
// ========================================

// ==================== Constants ====================
const PRAYER_NAMES = {
  Fajr: 'Fajr',
  Sunrise: 'Sunrise',
  Dhuhr: 'Dhuhr',
  Asr: 'Asr',
  Maghrib: 'Maghrib',
  Isha: 'Isha'
};

const ALADHAN_API = 'https://api.aladhan.com/v1';

// Motivational & Productivity Quotes
const QUOTES = [
  { text: "The only way to do great work is to love what you do.", source: "Steve Jobs" },
  { text: "Done is better than perfect.", source: "Sheryl Sandberg" },
  { text: "Focus on being productive instead of busy.", source: "Tim Ferriss" },
  { text: "Your time is limited, don't waste it living someone else's life.", source: "Steve Jobs" },
  { text: "The best time to plant a tree was 20 years ago. The second best time is now.", source: "Chinese Proverb" },
  { text: "Small daily improvements are the key to staggering long-term results.", source: "Unknown" },
  { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", source: "Winston Churchill" },
  { text: "The secret of getting ahead is getting started.", source: "Mark Twain" },
  { text: "What gets measured gets managed.", source: "Peter Drucker" },
  { text: "Work hard in silence, let your success be your noise.", source: "Frank Ocean" },
  { text: "The future depends on what you do today.", source: "Mahatma Gandhi" },
  { text: "Discipline is the bridge between goals and accomplishment.", source: "Jim Rohn" },
  { text: "Every expert was once a beginner.", source: "Helen Hayes" },
  { text: "Stay hungry, stay foolish.", source: "Steve Jobs" },
  { text: "Progress, not perfection.", source: "Unknown" }
];

// Default habits
const DEFAULT_HABITS = [
  { id: 'exercise', name: 'Exercise', emoji: '💪' },
  { id: 'reading', name: 'Reading', emoji: '📖' },
  { id: 'hydration', name: 'Hydration', emoji: '💧' },
  { id: 'learning', name: 'Learning', emoji: '🧠' }
];

// Assistant Tips
const ASSISTANT_TIPS = [
  "💡 Use the Pomodoro technique - 25 min work, 5 min break.",
  "🎯 Set your top 3 priorities each morning.",
  "📚 Dedicate 15 minutes daily to learning something new.",
  "💧 Stay hydrated - aim for 8 glasses of water daily.",
  "🌅 Start your day early for peak productivity hours.",
  "📝 Write down 3 things you're grateful for today.",
  "🚶 A 10-minute walk can refresh your mind.",
  "🧘 Take deep breaths to reduce stress.",
  "📱 Batch similar tasks together for efficiency.",
  "🎧 Use focus music to boost concentration."
];

// ==================== State ====================
let state = {
  prayerTimes: null,
  notes: [],
  tasks: [],
  habits: DEFAULT_HABITS,
  habitLog: {}, // { 'YYYY-MM-DD': { habitId: true } }
  reminders: [], // Custom reminders
  settings: {
    userName: '',
    notifEnabled: true,
    soundEnabled: true,
    reminderMinutes: 5,
    city: 'Jakarta',
    country: 'Indonesia',
    method: 20,
    // Break reminder settings
    breakEnabled: true,
    breakInterval: 30, // minutes
    breakDuration: 5   // minutes
  },
  editingNoteId: null,
  editingReminderId: null,
  currentFilter: 'all',
  streak: 0,
  breakStartTime: null // timestamp when sitting started
};

// ==================== Initialization ====================
document.addEventListener('DOMContentLoaded', async () => {
  await loadState();
  initTabs();
  initClock();
  initGreeting();
  initQuote();
  initNotes();
  initTasks();
  initHabits();
  initReminders();
  initSettings();
  initAssistant();
  initPrayerReminderToggle();
  await fetchPrayerTimes();
  updatePrayerDisplay();
  updateHomeWidgets();
  startCountdown();
  calculateStreak();
});

// ==================== State Management ====================
async function loadState() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['notes', 'tasks', 'habits', 'habitLog', 'settings', 'streak', 'reminders'], (result) => {
      if (result.notes) state.notes = result.notes;
      if (result.tasks) state.tasks = result.tasks;
      if (result.habits) state.habits = result.habits;
      if (result.habitLog) state.habitLog = result.habitLog;
      if (result.streak) state.streak = result.streak;
      if (result.reminders) state.reminders = result.reminders;
      if (result.settings) {
        state.settings = { ...state.settings, ...result.settings };
      }
      resolve();
    });
  });
}

async function saveState() {
  return new Promise((resolve) => {
    chrome.storage.local.set({
      notes: state.notes,
      tasks: state.tasks,
      habits: state.habits,
      habitLog: state.habitLog,
      settings: state.settings,
      streak: state.streak,
      reminders: state.reminders
    }, resolve);
  });
}

// ==================== Tab Navigation ====================
function initTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.dataset.tab;
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      tabContents.forEach(content => {
        content.classList.remove('active');
        if (content.id === `${tabId}-tab`) {
          content.classList.add('active');
        }
      });
    });
  });

  // Quick navigation from widgets
  document.getElementById('goToTasks')?.addEventListener('click', () => {
    document.querySelector('[data-tab="tasks"]').click();
  });

  document.getElementById('quickAddTask')?.addEventListener('click', () => {
    document.querySelector('[data-tab="tasks"]').click();
    setTimeout(() => document.getElementById('taskInput').focus(), 100);
  });

  // Quick stats navigation
  document.getElementById('nextPrayerStat')?.addEventListener('click', () => {
    document.querySelector('[data-tab="prayer"]').click();
  });

  document.getElementById('tasksStat')?.addEventListener('click', () => {
    document.querySelector('[data-tab="tasks"]').click();
  });
}

// ==================== Clock & Date ====================
function initClock() {
  updateClock();
  setInterval(updateClock, 1000);
}

function updateClock() {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  document.getElementById('currentTime').textContent = timeStr;
  
  const dateStr = now.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short'
  });
  document.getElementById('currentDate').textContent = dateStr;
}

// ==================== Greeting ====================
function initGreeting() {
  updateGreeting();
  
  // Update greeting every minute
  setInterval(updateGreeting, 60000);
}

function updateGreeting() {
  const hour = new Date().getHours();
  let greeting, icon;

  if (hour >= 3 && hour < 12) {
    greeting = 'Good Morning,';
    icon = '☀️';
  } else if (hour >= 12 && hour < 17) {
    greeting = 'Good Afternoon,';
    icon = '🌤️';
  } else if (hour >= 17 && hour < 21) {
    greeting = 'Good Evening,';
    icon = '🌆';
  } else {
    greeting = 'Good Night,';
    icon = '🌙';
  }

  document.getElementById('greetingTime').textContent = greeting;
  document.getElementById('greetingIcon').textContent = icon;
  document.getElementById('userName').textContent = state.settings.userName || 'Captain';
}

// ==================== Quote ====================
function initQuote() {
  displayRandomQuote();
  
  document.getElementById('refreshQuote')?.addEventListener('click', () => {
    displayRandomQuote();
  });
}

function displayRandomQuote() {
  const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
  document.getElementById('dailyQuote').textContent = quote.text;
  document.getElementById('quoteSource').textContent = `— ${quote.source}`;
}

// ==================== Prayer Times ====================
async function fetchPrayerTimes() {
  const { city, country, method } = state.settings;
  const today = new Date();
  const dateStr = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;

  try {
    document.getElementById('locationName').textContent = 'Loading...';
    
    const response = await fetch(
      `${ALADHAN_API}/timingsByCity/${dateStr}?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=${method}`
    );
    
    if (!response.ok) throw new Error('API Error');
    
    const data = await response.json();
    
    if (data.code === 200) {
      state.prayerTimes = data.data.timings;
      document.getElementById('locationName').textContent = `${city}, ${country}`;
      
      const hijri = data.data.date.hijri;
      document.getElementById('hijriDate').textContent = 
        `${hijri.day} ${hijri.month.en} ${hijri.year}`;
      
      chrome.storage.local.set({ 
        prayerTimes: state.prayerTimes,
        prayerDate: dateStr
      });
      
      schedulePrayerNotifications();
    }
  } catch (error) {
    console.error('Error fetching prayer times:', error);
    document.getElementById('locationName').textContent = 'Failed to load';
    showToast('Failed to load schedule', 'error');
  }
}

function updatePrayerDisplay() {
  if (!state.prayerTimes) return;

  const prayerList = document.getElementById('prayerList');
  prayerList.innerHTML = '';

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  
  let nextPrayer = null;
  let nextPrayerTime = null;

  const mainPrayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

  mainPrayers.forEach(prayer => {
    const time = state.prayerTimes[prayer];
    const [hours, minutes] = time.split(':').map(Number);
    const prayerMinutes = hours * 60 + minutes;
    const isPassed = currentMinutes > prayerMinutes;
    const isNext = !isPassed && !nextPrayer;

    if (isNext) {
      nextPrayer = prayer;
      nextPrayerTime = time;
    }

    const item = document.createElement('div');
    item.className = `prayer-item ${isPassed ? 'passed' : ''} ${isNext ? 'active' : ''}`;
    item.innerHTML = `
      <span class="prayer-name">${PRAYER_NAMES[prayer]}</span>
      <span class="prayer-time">${time}</span>
    `;
    prayerList.appendChild(item);
  });

  // Update next prayer displays
  if (nextPrayer) {
    document.getElementById('nextPrayerName').textContent = PRAYER_NAMES[nextPrayer];
    document.getElementById('nextPrayerTime').textContent = nextPrayerTime;
    document.getElementById('homePrayerName').textContent = PRAYER_NAMES[nextPrayer];
    document.getElementById('homePrayerTime').textContent = nextPrayerTime;
    document.getElementById('quickPrayerTime').textContent = nextPrayerTime;
  } else {
    document.getElementById('nextPrayerName').textContent = PRAYER_NAMES.Fajr;
    document.getElementById('nextPrayerTime').textContent = state.prayerTimes.Fajr;
    document.getElementById('homePrayerName').textContent = PRAYER_NAMES.Fajr;
    document.getElementById('homePrayerTime').textContent = state.prayerTimes.Fajr;
    document.getElementById('quickPrayerTime').textContent = state.prayerTimes.Fajr;
    document.getElementById('countdown').textContent = 'Tomorrow';
  }
}

function startCountdown() {
  updateCountdown();
  setInterval(updateCountdown, 1000);
}

function updateCountdown() {
  if (!state.prayerTimes) return;

  const now = new Date();
  const currentSeconds = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  const mainPrayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  let nextPrayerSeconds = null;

  for (const prayer of mainPrayers) {
    const [hours, minutes] = state.prayerTimes[prayer].split(':').map(Number);
    const prayerSeconds = hours * 3600 + minutes * 60;
    
    if (prayerSeconds > currentSeconds) {
      nextPrayerSeconds = prayerSeconds;
      break;
    }
  }

  if (nextPrayerSeconds === null) {
    const [hours, minutes] = state.prayerTimes.Fajr.split(':').map(Number);
    const fajrSeconds = hours * 3600 + minutes * 60;
    nextPrayerSeconds = (24 * 3600 - currentSeconds) + fajrSeconds;
  } else {
    nextPrayerSeconds = nextPrayerSeconds - currentSeconds;
  }

  const hours = Math.floor(nextPrayerSeconds / 3600);
  const mins = Math.floor((nextPrayerSeconds % 3600) / 60);
  const secs = nextPrayerSeconds % 60;

  const countdownStr = `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  document.getElementById('countdown').textContent = countdownStr;
  document.getElementById('homeCountdownValue').textContent = `${hours}:${mins.toString().padStart(2, '0')}`;
}

function schedulePrayerNotifications() {
  chrome.runtime.sendMessage({
    type: 'SCHEDULE_NOTIFICATIONS',
    prayerTimes: state.prayerTimes,
    settings: state.settings
  }, (response) => {
    console.log('Schedule notifications response:', response);
  });
}

// ==================== Prayer Reminder Toggle ====================
function initPrayerReminderToggle() {
  const toggle = document.getElementById('prayerReminderToggle');
  const statusEl = document.getElementById('prayerReminderStatus');
  const settingsMini = document.getElementById('reminderSettingsMini');
  const minutesSelect = document.getElementById('prayerReminderMinutes');
  const soundToggle = document.getElementById('prayerSoundToggle');
  
  // Load saved state
  toggle.checked = state.settings.notifEnabled !== false;
  soundToggle.checked = state.settings.soundEnabled !== false;
  minutesSelect.value = state.settings.reminderMinutes || 5;
  
  updatePrayerReminderStatus();
  
  // Main toggle listener
  toggle.addEventListener('change', (e) => {
    state.settings.notifEnabled = e.target.checked;
    
    // Also sync with settings tab
    const settingsToggle = document.getElementById('notifEnabled');
    if (settingsToggle) settingsToggle.checked = e.target.checked;
    
    saveState();
    schedulePrayerNotifications();
    updatePrayerReminderStatus();
    
    showToast(e.target.checked ? 'Prayer reminders enabled' : 'Prayer reminders disabled', 'success');
  });
  
  // Early reminder minutes
  minutesSelect.addEventListener('change', (e) => {
    state.settings.reminderMinutes = parseInt(e.target.value);
    
    // Also sync with settings tab
    const settingsMinutes = document.getElementById('reminderMinutes');
    if (settingsMinutes) settingsMinutes.value = e.target.value;
    
    saveState();
    schedulePrayerNotifications();
  });
  
  // Sound toggle
  soundToggle.addEventListener('change', (e) => {
    state.settings.soundEnabled = e.target.checked;
    
    // Also sync with settings tab
    const settingsSound = document.getElementById('soundEnabled');
    if (settingsSound) settingsSound.checked = e.target.checked;
    
    saveState();
  });
}

function updatePrayerReminderStatus() {
  const toggle = document.getElementById('prayerReminderToggle');
  const statusEl = document.getElementById('prayerReminderStatus');
  const settingsMini = document.getElementById('reminderSettingsMini');
  const nextPrayerCard = document.getElementById('nextPrayerCard');
  
  if (toggle.checked) {
    statusEl.textContent = 'Enabled';
    statusEl.classList.remove('disabled');
    settingsMini.classList.remove('hidden');
    nextPrayerCard.style.opacity = '1';
  } else {
    statusEl.textContent = 'Disabled';
    statusEl.classList.add('disabled');
    settingsMini.classList.add('hidden');
    nextPrayerCard.style.opacity = '0.5';
  }
}

async function testNotification() {
  const statusEl = document.getElementById('notifStatus');
  const btn = document.getElementById('testNotification');
  
  // Show loading state
  btn.disabled = true;
  btn.textContent = '⏳ Sending...';
  statusEl.className = 'notif-status info';
  statusEl.textContent = 'Sending notification to all tabs...';
  statusEl.style.display = 'block';
  
  try {
    chrome.runtime.sendMessage({ type: 'TEST_NOTIFICATION' }, (response) => {
      if (chrome.runtime.lastError) {
        statusEl.className = 'notif-status error';
        statusEl.innerHTML = `❌ Error: ${chrome.runtime.lastError.message}`;
      } else if (response?.success) {
        const tabCount = response.tabCount || 0;
        statusEl.className = 'notif-status success';
        statusEl.innerHTML = `
          ✅ Notification sent to ${tabCount} tab(s)!<br>
          <small>Check the floating button 🚀 at the bottom right of your web pages</small>
        `;
        
        // Show scheduled alarms
        chrome.runtime.sendMessage({ type: 'GET_ALARMS' }, (res) => {
          if (res?.alarms?.length > 0) {
            const prayerAlarms = res.alarms.filter(a => a.name.startsWith('prayer_') && !a.name.includes('reminder'));
            if (prayerAlarms.length > 0) {
              const nextAlarm = prayerAlarms[0];
              const nextTime = new Date(nextAlarm.scheduledTime).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
              const prayerName = nextAlarm.name.replace('prayer_', '');
              statusEl.innerHTML += `<br>◷ Next: ${prayerName} @ ${nextTime}`;
            }
          }
        });
      } else {
        statusEl.className = 'notif-status error';
        statusEl.innerHTML = `❌ Gagal: ${response?.error || 'Unknown'}`;
      }
      
      btn.disabled = false;
      btn.textContent = 'Test Notification';
    });
  } catch (error) {
    statusEl.className = 'notif-status error';
    statusEl.innerHTML = `❌ Error: ${error.message}`;
    btn.disabled = false;
    btn.textContent = '🔔 Test Notifikasi';
  }
}

// Check and show notification permission status
async function checkNotificationPermission() {
  const statusEl = document.getElementById('notifStatus');
  if (!statusEl) return;
  
  // Check Chrome notification settings
  chrome.runtime.sendMessage({ type: 'GET_ALARMS' }, (res) => {
    if (res?.alarms?.length > 0) {
      const prayerAlarms = res.alarms.filter(a => a.name.startsWith('prayer_') && !a.name.includes('reminder'));
      if (prayerAlarms.length > 0) {
        statusEl.className = 'notif-status success';
        statusEl.style.display = 'block';
        statusEl.innerHTML = `✅ ${prayerAlarms.length} schedule alarm(s) active`;
      }
    }
  });
}

// ==================== Tasks ====================
function initTasks() {
  renderTasks();
  
  // Add task
  document.getElementById('addTaskBtn').addEventListener('click', addTask);
  document.getElementById('taskInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
  });

  // Set default date to today
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('taskDate').value = today;

  // Filter buttons
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.currentFilter = btn.dataset.filter;
      renderTasks();
    });
  });
}

function addTask() {
  const input = document.getElementById('taskInput');
  const dateInput = document.getElementById('taskDate');
  const text = input.value.trim();
  
  if (!text) return;

  const task = {
    id: generateId(),
    text,
    dueDate: dateInput.value || new Date().toISOString().split('T')[0],
    completed: false,
    createdAt: Date.now()
  };

  state.tasks.push(task);
  saveState();
  renderTasks();
  updateHomeWidgets();
  
  input.value = '';
  showToast('Task added', 'success');
}

function renderTasks() {
  const tasksList = document.getElementById('tasksList');
  const emptyTasks = document.getElementById('emptyTasks');
  
  const today = new Date().toISOString().split('T')[0];
  let filteredTasks = [...state.tasks];

  // Apply filter
  if (state.currentFilter === 'today') {
    filteredTasks = filteredTasks.filter(t => t.dueDate === today);
  } else if (state.currentFilter === 'upcoming') {
    filteredTasks = filteredTasks.filter(t => t.dueDate > today);
  }

  // Sort: incomplete first, then by due date
  filteredTasks.sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return new Date(a.dueDate) - new Date(b.dueDate);
  });

  if (filteredTasks.length === 0) {
    tasksList.innerHTML = '';
    emptyTasks.classList.remove('hidden');
  } else {
    emptyTasks.classList.add('hidden');
    tasksList.innerHTML = filteredTasks.map(task => {
      const isOverdue = !task.completed && task.dueDate < today;
      const isToday = task.dueDate === today;
      
      return `
        <div class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
          <div class="task-checkbox ${task.completed ? 'checked' : ''}" data-id="${task.id}"></div>
          <div class="task-content">
            <div class="task-text">${escapeHtml(task.text)}</div>
            <div class="task-meta">
              ${isOverdue ? '⚠️ Overdue' : isToday ? '📅 Today' : formatTaskDate(task.dueDate)}
            </div>
          </div>
          <button class="task-delete" data-id="${task.id}">🗑️</button>
        </div>
      `;
    }).join('');

    // Add event listeners
    tasksList.querySelectorAll('.task-checkbox').forEach(checkbox => {
      checkbox.addEventListener('click', () => toggleTask(checkbox.dataset.id));
    });

    tasksList.querySelectorAll('.task-delete').forEach(btn => {
      btn.addEventListener('click', () => deleteTask(btn.dataset.id));
    });
  }

  updateTaskStats();
}

function toggleTask(taskId) {
  const task = state.tasks.find(t => t.id === taskId);
  if (task) {
    task.completed = !task.completed;
    if (task.completed) {
      task.completedAt = Date.now();
    }
    saveState();
    renderTasks();
    updateHomeWidgets();
  }
}

function deleteTask(taskId) {
  state.tasks = state.tasks.filter(t => t.id !== taskId);
  saveState();
  renderTasks();
  updateHomeWidgets();
  showToast('Task deleted', 'success');
}

function updateTaskStats() {
  const today = new Date().toISOString().split('T')[0];
  const completedToday = state.tasks.filter(t => 
    t.completed && t.dueDate === today
  ).length;
  const pending = state.tasks.filter(t => !t.completed).length;

  document.getElementById('completedToday').textContent = completedToday;
  document.getElementById('totalPending').textContent = pending;
  document.getElementById('quickTaskCount').textContent = pending;
}

function formatTaskDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
}

// ==================== Habits ====================
function initHabits() {
  renderHabits();
  renderHabitSettings();

  document.getElementById('addHabitBtn')?.addEventListener('click', addHabit);
}

function renderHabits() {
  const grid = document.getElementById('habitsGrid');
  const today = getTodayKey();
  const todayLog = state.habitLog[today] || {};

  grid.innerHTML = state.habits.map(habit => `
    <div class="habit-item ${todayLog[habit.id] ? 'completed' : ''}" data-id="${habit.id}">
      <span class="habit-icon">${habit.emoji}</span>
      <span class="habit-name">${habit.name}</span>
    </div>
  `).join('');

  grid.querySelectorAll('.habit-item').forEach(item => {
    item.addEventListener('click', () => toggleHabit(item.dataset.id));
  });
}

function toggleHabit(habitId) {
  const today = getTodayKey();
  if (!state.habitLog[today]) {
    state.habitLog[today] = {};
  }
  
  state.habitLog[today][habitId] = !state.habitLog[today][habitId];
  saveState();
  renderHabits();
  calculateStreak();
}

function renderHabitSettings() {
  const container = document.getElementById('habitsSettings');
  
  container.innerHTML = state.habits.map(habit => `
    <div class="habit-setting-item" data-id="${habit.id}">
      <span class="habit-emoji">${habit.emoji}</span>
      <span class="habit-label">${habit.name}</span>
      <button class="habit-delete-btn" data-id="${habit.id}">×</button>
    </div>
  `).join('');

  container.querySelectorAll('.habit-delete-btn').forEach(btn => {
    btn.addEventListener('click', () => deleteHabit(btn.dataset.id));
  });
}

function addHabit() {
  const nameInput = document.getElementById('newHabitInput');
  const emojiInput = document.getElementById('newHabitEmoji');
  
  const name = nameInput.value.trim();
  const emoji = emojiInput.value.trim() || '🎯';

  if (!name) return;

  const habit = {
    id: generateId(),
    name,
    emoji
  };

  state.habits.push(habit);
  saveState();
  renderHabits();
  renderHabitSettings();
  
  nameInput.value = '';
  emojiInput.value = '';
  showToast('Habit added', 'success');
}

function deleteHabit(habitId) {
  state.habits = state.habits.filter(h => h.id !== habitId);
  saveState();
  renderHabits();
  renderHabitSettings();
}

function calculateStreak() {
  let streak = 0;
  const today = new Date();
  
  for (let i = 0; i < 365; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const key = getDateKey(date);
    const log = state.habitLog[key];
    
    if (log && Object.values(log).some(v => v)) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }

  state.streak = streak;
  document.getElementById('quickStreak').textContent = streak;
  saveState();
}

function getTodayKey() {
  return getDateKey(new Date());
}

function getDateKey(date) {
  return date.toISOString().split('T')[0];
}

// ==================== Notes ====================
function initNotes() {
  renderNotes();
  
  document.getElementById('addNoteBtn').addEventListener('click', () => showNoteEditor());
  document.getElementById('cancelNote').addEventListener('click', () => hideNoteEditor());
  document.getElementById('saveNote').addEventListener('click', () => saveNote());
}

function renderNotes() {
  const notesList = document.getElementById('notesList');
  const emptyNotes = document.getElementById('emptyNotes');

  if (state.notes.length === 0) {
    notesList.innerHTML = '';
    emptyNotes.classList.remove('hidden');
    return;
  }

  emptyNotes.classList.add('hidden');
  const sortedNotes = [...state.notes].sort((a, b) => b.updatedAt - a.updatedAt);

  notesList.innerHTML = sortedNotes.map(note => `
    <div class="note-card" data-id="${note.id}">
      <div class="note-card-header">
        <div class="note-card-title">${escapeHtml(note.title) || 'Untitled'}</div>
        <div class="note-card-date">${formatDate(note.updatedAt)}</div>
      </div>
      <div class="note-card-content">${escapeHtml(note.content)}</div>
      <div class="note-card-actions">
        <button class="note-action-btn edit" title="Edit">✏️</button>
        <button class="note-action-btn delete" title="Delete">🗑️</button>
      </div>
    </div>
  `).join('');

  notesList.querySelectorAll('.note-card').forEach(card => {
    const noteId = card.dataset.id;
    card.querySelector('.edit').addEventListener('click', (e) => {
      e.stopPropagation();
      editNote(noteId);
    });
    card.querySelector('.delete').addEventListener('click', (e) => {
      e.stopPropagation();
      deleteNote(noteId);
    });
    card.addEventListener('click', () => editNote(noteId));
  });
}

function showNoteEditor(note = null) {
  const editor = document.getElementById('noteEditor');
  const titleInput = document.getElementById('noteTitle');
  const contentInput = document.getElementById('noteContent');

  if (note) {
    titleInput.value = note.title;
    contentInput.value = note.content;
    state.editingNoteId = note.id;
  } else {
    titleInput.value = '';
    contentInput.value = '';
    state.editingNoteId = null;
  }

  editor.classList.remove('hidden');
  titleInput.focus();
}

function hideNoteEditor() {
  document.getElementById('noteEditor').classList.add('hidden');
  state.editingNoteId = null;
}

function saveNote() {
  const title = document.getElementById('noteTitle').value.trim();
  const content = document.getElementById('noteContent').value.trim();

  if (!content && !title) {
    showToast('Note cannot be empty', 'error');
    return;
  }

  const now = Date.now();

  if (state.editingNoteId) {
    const noteIndex = state.notes.findIndex(n => n.id === state.editingNoteId);
    if (noteIndex !== -1) {
      state.notes[noteIndex] = { ...state.notes[noteIndex], title, content, updatedAt: now };
    }
    showToast('Note updated', 'success');
  } else {
    state.notes.push({
      id: generateId(),
      title,
      content,
      createdAt: now,
      updatedAt: now
    });
    showToast('Note saved', 'success');
  }

  saveState();
  renderNotes();
  hideNoteEditor();
}

function editNote(noteId) {
  const note = state.notes.find(n => n.id === noteId);
  if (note) showNoteEditor(note);
}

function deleteNote(noteId) {
  if (confirm('Delete this note?')) {
    state.notes = state.notes.filter(n => n.id !== noteId);
    saveState();
    renderNotes();
    showToast('Note deleted', 'success');
  }
}

// ==================== Reminders ====================
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function initReminders() {
  renderReminders();
  
  // Add reminder button
  document.getElementById('addReminderBtn')?.addEventListener('click', () => {
    showReminderEditor();
  });

  // Cancel reminder
  document.getElementById('cancelReminder')?.addEventListener('click', () => {
    hideReminderEditor();
  });

  // Save reminder
  document.getElementById('saveReminder')?.addEventListener('click', () => {
    saveReminder();
  });

  // Select weekdays button
  document.getElementById('selectWeekdays')?.addEventListener('click', () => {
    const checkboxes = document.querySelectorAll('.reminder-day');
    checkboxes.forEach(cb => {
      const day = parseInt(cb.value);
      cb.checked = day >= 1 && day <= 5; // Mon-Fri
    });
  });

  // Icon selector
  document.querySelectorAll('.icon-option').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.icon-option').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
    });
  });
}

function renderReminders() {
  const remindersList = document.getElementById('remindersList');
  const emptyReminders = document.getElementById('emptyReminders');

  if (state.reminders.length === 0) {
    remindersList.innerHTML = '';
    emptyReminders?.classList.remove('hidden');
    return;
  }

  emptyReminders?.classList.add('hidden');
  
  // Sort by time
  const sortedReminders = [...state.reminders].sort((a, b) => {
    return a.time.localeCompare(b.time);
  });

  remindersList.innerHTML = sortedReminders.map(reminder => {
    const daysText = reminder.days.length === 7 
      ? 'Every day' 
      : reminder.days.length === 0 
        ? 'No days set' 
        : reminder.days.map(d => DAY_NAMES[d]).join(', ');
    
    return `
      <div class="reminder-card ${!reminder.enabled ? 'disabled' : ''}" data-id="${reminder.id}">
        <div class="reminder-card-header">
          <div class="reminder-card-left">
            <span class="reminder-card-icon">${reminder.icon}</span>
            <div class="reminder-card-info">
              <div class="reminder-card-title">${escapeHtml(reminder.title)}</div>
              <div class="reminder-card-time">${reminder.time}</div>
              <div class="reminder-card-days">${daysText}</div>
            </div>
          </div>
          <div class="reminder-card-actions">
            <label class="reminder-toggle">
              <input type="checkbox" ${reminder.enabled ? 'checked' : ''} data-id="${reminder.id}">
              <span class="reminder-toggle-slider"></span>
            </label>
            <button class="reminder-action-btn edit" data-id="${reminder.id}" title="Edit">✏️</button>
            <button class="reminder-action-btn delete" data-id="${reminder.id}" title="Delete">🗑️</button>
          </div>
        </div>
        ${reminder.message ? `<div class="reminder-card-message">${escapeHtml(reminder.message)}</div>` : ''}
        ${reminder.url ? `<a href="${escapeHtml(reminder.url)}" target="_blank" class="reminder-card-link">🔗 Open Link</a>` : ''}
      </div>
    `;
  }).join('');

  // Add event listeners
  remindersList.querySelectorAll('.reminder-toggle input').forEach(toggle => {
    toggle.addEventListener('change', (e) => {
      toggleReminder(e.target.dataset.id, e.target.checked);
    });
  });

  remindersList.querySelectorAll('.reminder-action-btn.edit').forEach(btn => {
    btn.addEventListener('click', () => {
      editReminder(btn.dataset.id);
    });
  });

  remindersList.querySelectorAll('.reminder-action-btn.delete').forEach(btn => {
    btn.addEventListener('click', () => {
      deleteReminder(btn.dataset.id);
    });
  });
}

function showReminderEditor(reminder = null) {
  const editor = document.getElementById('reminderEditor');
  
  // Reset form
  document.getElementById('reminderTitle').value = reminder?.title || '';
  document.getElementById('reminderTime').value = reminder?.time || '';
  document.getElementById('reminderUrl').value = reminder?.url || '';
  document.getElementById('reminderMessage').value = reminder?.message || '';
  
  // Reset days
  document.querySelectorAll('.reminder-day').forEach(cb => {
    cb.checked = reminder?.days?.includes(parseInt(cb.value)) || false;
  });
  
  // Reset icon
  document.querySelectorAll('.icon-option').forEach(btn => {
    btn.classList.toggle('selected', btn.dataset.icon === (reminder?.icon || '📝'));
  });
  
  state.editingReminderId = reminder?.id || null;
  editor.classList.remove('hidden');
  document.getElementById('reminderTitle').focus();
}

function hideReminderEditor() {
  document.getElementById('reminderEditor').classList.add('hidden');
  state.editingReminderId = null;
}

function saveReminder() {
  const title = document.getElementById('reminderTitle').value.trim();
  const time = document.getElementById('reminderTime').value;
  const url = document.getElementById('reminderUrl').value.trim();
  const message = document.getElementById('reminderMessage').value.trim();
  
  // Get selected days
  const days = [];
  document.querySelectorAll('.reminder-day:checked').forEach(cb => {
    days.push(parseInt(cb.value));
  });
  
  // Get selected icon
  const selectedIcon = document.querySelector('.icon-option.selected');
  const icon = selectedIcon?.dataset.icon || '📝';
  
  // Validation
  if (!title) {
    showToast('Title is required', 'error');
    return;
  }
  
  if (!time) {
    showToast('Time is required', 'error');
    return;
  }
  
  if (days.length === 0) {
    showToast('Select at least one day', 'error');
    return;
  }
  
  const now = Date.now();
  
  if (state.editingReminderId) {
    // Update existing
    const index = state.reminders.findIndex(r => r.id === state.editingReminderId);
    if (index !== -1) {
      state.reminders[index] = {
        ...state.reminders[index],
        title,
        time,
        days,
        url,
        message,
        icon,
        updatedAt: now
      };
    }
    showToast('Reminder updated', 'success');
  } else {
    // Create new
    state.reminders.push({
      id: generateId(),
      title,
      time,
      days,
      url,
      message,
      icon,
      enabled: true,
      createdAt: now,
      updatedAt: now
    });
    showToast('Reminder added', 'success');
  }
  
  saveState();
  renderReminders();
  hideReminderEditor();
  
  // Schedule the reminder
  chrome.runtime.sendMessage({ type: 'SCHEDULE_CUSTOM_REMINDERS' });
}

function editReminder(reminderId) {
  const reminder = state.reminders.find(r => r.id === reminderId);
  if (reminder) {
    showReminderEditor(reminder);
  }
}

function toggleReminder(reminderId, enabled) {
  const reminder = state.reminders.find(r => r.id === reminderId);
  if (reminder) {
    reminder.enabled = enabled;
    saveState();
    renderReminders();
    chrome.runtime.sendMessage({ type: 'SCHEDULE_CUSTOM_REMINDERS' });
    showToast(enabled ? 'Reminder enabled' : 'Reminder disabled', 'success');
  }
}

function deleteReminder(reminderId) {
  if (confirm('Delete this reminder?')) {
    state.reminders = state.reminders.filter(r => r.id !== reminderId);
    saveState();
    renderReminders();
    chrome.runtime.sendMessage({ type: 'SCHEDULE_CUSTOM_REMINDERS' });
    showToast('Reminder deleted', 'success');
  }
}

// ==================== Home Widgets ====================
function updateHomeWidgets() {
  // Update today's tasks widget
  const today = new Date().toISOString().split('T')[0];
  const todayTasks = state.tasks.filter(t => t.dueDate === today && !t.completed).slice(0, 3);
  
  const homeTasks = document.getElementById('homeTasks');
  
  if (todayTasks.length === 0) {
    homeTasks.innerHTML = `
      <div class="empty-widget">
        <p>No tasks for today</p>
        <button class="btn-quick-add" id="quickAddTask">+ Add Task</button>
      </div>
    `;
    document.getElementById('quickAddTask')?.addEventListener('click', () => {
      document.querySelector('[data-tab="tasks"]').click();
      setTimeout(() => document.getElementById('taskInput').focus(), 100);
    });
  } else {
    homeTasks.innerHTML = todayTasks.map(task => `
      <div class="task-item" style="margin-bottom: 6px;">
        <div class="task-checkbox ${task.completed ? 'checked' : ''}" data-id="${task.id}"></div>
        <div class="task-content">
          <div class="task-text">${escapeHtml(task.text)}</div>
        </div>
      </div>
    `).join('');

    homeTasks.querySelectorAll('.task-checkbox').forEach(checkbox => {
      checkbox.addEventListener('click', () => {
        toggleTask(checkbox.dataset.id);
        updateHomeWidgets();
      });
    });
  }
}

// ==================== Assistant ====================
function initAssistant() {
  const fab = document.getElementById('assistantFab');
  const panel = document.getElementById('assistantPanel');
  const closeBtn = document.getElementById('closeAssistant');

  fab?.addEventListener('click', () => {
    panel.classList.toggle('hidden');
    if (!panel.classList.contains('hidden')) {
      renderAssistantTips();
    }
  });

  closeBtn?.addEventListener('click', () => {
    panel.classList.add('hidden');
  });
}

function renderAssistantTips() {
  const content = document.getElementById('assistantContent');
  const shuffled = [...ASSISTANT_TIPS].sort(() => Math.random() - 0.5).slice(0, 3);
  
  content.innerHTML = shuffled.map(tip => `
    <div class="assistant-tip">${tip}</div>
  `).join('');
}

// ==================== Settings ====================
function initSettings() {
  // Load settings
  document.getElementById('userNameInput').value = state.settings.userName || '';
  document.getElementById('notifEnabled').checked = state.settings.notifEnabled !== false;
  document.getElementById('soundEnabled').checked = state.settings.soundEnabled !== false;
  document.getElementById('reminderMinutes').value = state.settings.reminderMinutes || 5;
  document.getElementById('cityInput').value = state.settings.city || 'Jakarta';
  document.getElementById('countryInput').value = state.settings.country || 'Indonesia';
  document.getElementById('calculationMethod').value = state.settings.method || 20;

  // Break reminder settings
  document.getElementById('breakEnabled').checked = state.settings.breakEnabled !== false;
  document.getElementById('breakInterval').value = state.settings.breakInterval || 30;
  document.getElementById('breakDuration').value = state.settings.breakDuration || 5;

  // Test notification button
  document.getElementById('testNotification')?.addEventListener('click', testNotification);
  
  // Check notification status on load
  setTimeout(checkNotificationPermission, 500);
  
  // Initialize break reminder
  initBreakReminder();

  // Profile
  document.getElementById('saveProfile')?.addEventListener('click', () => {
    state.settings.userName = document.getElementById('userNameInput').value.trim();
    saveState();
    updateGreeting();
    showToast('Profile saved', 'success');
  });

  // Notifications
  document.getElementById('notifEnabled').addEventListener('change', (e) => {
    state.settings.notifEnabled = e.target.checked;
    
    // Sync with prayer tab toggle
    const prayerToggle = document.getElementById('prayerReminderToggle');
    if (prayerToggle) prayerToggle.checked = e.target.checked;
    
    saveState();
    schedulePrayerNotifications();
    updatePrayerReminderStatus();
  });

  document.getElementById('soundEnabled').addEventListener('change', (e) => {
    state.settings.soundEnabled = e.target.checked;
    
    // Sync with prayer tab toggle
    const prayerSound = document.getElementById('prayerSoundToggle');
    if (prayerSound) prayerSound.checked = e.target.checked;
    
    saveState();
  });

  document.getElementById('reminderMinutes').addEventListener('change', (e) => {
    state.settings.reminderMinutes = parseInt(e.target.value);
    
    // Sync with prayer tab select
    const prayerMinutes = document.getElementById('prayerReminderMinutes');
    if (prayerMinutes) prayerMinutes.value = e.target.value;
    
    saveState();
    schedulePrayerNotifications();
  });

  document.getElementById('calculationMethod').addEventListener('change', (e) => {
    state.settings.method = parseInt(e.target.value);
    saveState();
    fetchPrayerTimes();
  });

  // Location
  document.getElementById('updateLocation').addEventListener('click', async () => {
    const city = document.getElementById('cityInput').value.trim();
    const country = document.getElementById('countryInput').value.trim();

    if (!city || !country) {
      showToast('Enter city and country', 'error');
      return;
    }

    state.settings.city = city;
    state.settings.country = country;
    await saveState();
    await fetchPrayerTimes();
    updatePrayerDisplay();
    showToast('Location updated', 'success');
  });

  document.getElementById('detectLocation').addEventListener('click', () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const response = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${position.coords.latitude}&longitude=${position.coords.longitude}&localityLanguage=en`
            );
            const data = await response.json();
            document.getElementById('cityInput').value = data.city || data.locality || '';
            document.getElementById('countryInput').value = data.countryName || '';
            showToast('Location detected', 'success');
          } catch (error) {
            showToast('Failed to detect location', 'error');
          }
        },
        () => showToast('Location permission denied', 'error')
      );
    } else {
      showToast('Geolocation not supported', 'error');
    }
  });
}

// ==================== Utility Functions ====================
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatDate(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;

  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;

  return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
}

function showToast(message, type = 'info') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

// ==================== Break Reminder ====================
let breakTimerInterval = null;

function initBreakReminder() {
  // Event listeners for break settings
  document.getElementById('breakEnabled')?.addEventListener('change', (e) => {
    state.settings.breakEnabled = e.target.checked;
    saveState();
    if (e.target.checked) {
      startBreakTimer();
    } else {
      stopBreakTimer();
    }
    chrome.runtime.sendMessage({ 
      type: 'UPDATE_BREAK_SETTINGS', 
      settings: state.settings 
    });
  });

  document.getElementById('breakInterval')?.addEventListener('change', (e) => {
    state.settings.breakInterval = parseInt(e.target.value);
    saveState();
    resetBreakTimer();
    chrome.runtime.sendMessage({ 
      type: 'UPDATE_BREAK_SETTINGS', 
      settings: state.settings 
    });
  });

  document.getElementById('breakDuration')?.addEventListener('change', (e) => {
    state.settings.breakDuration = parseInt(e.target.value);
    saveState();
    chrome.runtime.sendMessage({ 
      type: 'UPDATE_BREAK_SETTINGS', 
      settings: state.settings 
    });
  });

  document.getElementById('startBreakNow')?.addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'START_BREAK_NOW' });
    showToast('Break time started! 🚶', 'success');
  });

  document.getElementById('resetBreakTimer')?.addEventListener('click', () => {
    resetBreakTimer();
    chrome.runtime.sendMessage({ type: 'RESET_BREAK_TIMER' });
    showToast('Timer reset', 'success');
  });

  // Start timer display
  if (state.settings.breakEnabled !== false) {
    startBreakTimer();
  }

  // Listen for break status updates
  chrome.runtime.onMessage?.addListener((message) => {
    if (message.type === 'BREAK_STATUS_UPDATE') {
      updateBreakDisplay(message.data);
    }
  });

  // Get current break status
  chrome.runtime.sendMessage({ type: 'GET_BREAK_STATUS' }, (response) => {
    if (response) {
      updateBreakDisplay(response);
    }
  });
}

function startBreakTimer() {
  updateBreakTimerDisplay();
  if (breakTimerInterval) clearInterval(breakTimerInterval);
  breakTimerInterval = setInterval(updateBreakTimerDisplay, 1000);
}

function stopBreakTimer() {
  if (breakTimerInterval) {
    clearInterval(breakTimerInterval);
    breakTimerInterval = null;
  }
  document.getElementById('breakTimer').textContent = '--:--';
}

function resetBreakTimer() {
  state.breakStartTime = Date.now();
  chrome.storage.local.set({ breakStartTime: state.breakStartTime });
  startBreakTimer();
}

function updateBreakTimerDisplay() {
  chrome.storage.local.get(['breakStartTime', 'onBreak'], (data) => {
    const timerEl = document.getElementById('breakTimer');
    const statusEl = document.getElementById('breakStatus');
    const labelEl = statusEl?.querySelector('.break-label');
    
    if (!timerEl) return;

    if (data.onBreak) {
      // Currently on break - show break countdown
      statusEl?.classList.add('on-break');
      const breakEnd = data.onBreak.endTime;
      const remaining = Math.max(0, Math.floor((breakEnd - Date.now()) / 1000));
      const mins = Math.floor(remaining / 60);
      const secs = remaining % 60;
      timerEl.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
      if (labelEl) labelEl.textContent = 'break remaining';
    } else {
      // Working - show time until next break
      statusEl?.classList.remove('on-break');
      const startTime = data.breakStartTime || Date.now();
      const intervalMs = (state.settings.breakInterval || 30) * 60 * 1000;
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, Math.floor((intervalMs - elapsed) / 1000));
      
      if (remaining <= 0) {
        timerEl.textContent = '00:00';
        if (labelEl) labelEl.textContent = 'time for a break!';
      } else {
        const mins = Math.floor(remaining / 60);
        const secs = remaining % 60;
        timerEl.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
        if (labelEl) labelEl.textContent = 'until next break';
      }
    }
  });
}

function updateBreakDisplay(data) {
  const timerEl = document.getElementById('breakTimer');
  const statusEl = document.getElementById('breakStatus');
  
  if (data.onBreak) {
    statusEl?.classList.add('on-break');
  } else {
    statusEl?.classList.remove('on-break');
  }
}
