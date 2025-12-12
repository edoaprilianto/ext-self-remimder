# 🚀 Personal Co-Pilot

Your personal assistant Chrome Extension - schedule reminders, task manager, habit tracker, and notes. All data is stored locally in your browser.

![Personal Co-Pilot](https://img.shields.io/badge/version-1.3.0-purple)
![Chrome Extension](https://img.shields.io/badge/platform-Chrome-blue)
![Privacy](https://img.shields.io/badge/data-100%25%20local-green)

## ✨ Key Features

### 🏠 Dashboard
- Personalized greeting based on time of day
- Daily motivational quotes
- Next schedule widget with countdown
- Quick overview of today's tasks
- Daily habit tracker

### ◷ Schedule Reminders
- 5 daily time slots (Fajr, Dhuhr, Asr, Maghrib, Isha)
- Real-time countdown to next schedule
- Auto notifications when time arrives
- 5/10/15 minute early reminders
- Multiple calculation methods
- Auto location detection

### ⏰ Custom Alerts
- Create unlimited custom reminders
- Set time, days of week, and optional links
- Choose from multiple icons
- Toggle reminders on/off
- Direct link buttons for quick actions

### ⏸ Break Reminder
- Remind you to stand up after sitting too long
- Configurable intervals (15/25/30/45/60 min)
- Break duration settings
- Visual timer display

### ✅ Task Manager
- Add, complete, and delete tasks
- Set due dates
- Filter: All, Today, Upcoming
- Task completion statistics

### ⚡ Habit Tracker
- Track daily habits
- Custom habits with emoji icons
- Streak counter
- Default habits: Exercise, Reading, Hydration, Learning

### 📝 Personal Notes
- Create, edit, and delete notes
- Automatically saved locally

### 💡 Tips Assistant
- Productivity tips
- Accessible via floating button

## 📦 Installation

1. **Download/Clone this repository**

2. **Open Chrome** → type `chrome://extensions/` in address bar

3. **Enable "Developer mode"** (toggle in top right corner)

4. **Click "Load unpacked"**

5. **Select the folder** `ext-self-reminder`

6. **Done!** Click the extension icon in toolbar

## 🎨 Custom Icons (Optional)

For better looking icons:

1. Open `icons/generate-icons.html` in browser
2. Right-click on each canvas
3. Select "Save image as..."
4. Save as `icon16.png`, `icon48.png`, `icon128.png`
5. Reload extension at `chrome://extensions/`

## 🔧 Settings

### Profile
- Your name for personalized greetings

### Schedule Notifications
- Enable/disable notifications
- Enable/disable sound
- Early reminder timing

### Location
- Manual city & country input
- Auto detection via GPS

### Calculation Method
- Kemenag RI
- MUIS Singapore
- Muslim World League
- ISNA (North America)
- Egyptian General Authority

### Break Reminder
- Enable/disable break reminders
- Set reminder interval
- Set break duration

### Daily Habits
- Add/remove custom habits
- Custom emoji for each habit

## 🔒 Privacy & Security

- ✅ **100% Local Data** - All data stored in your browser
- ✅ **No server** - No data sent anywhere
- ✅ **No tracking** - Your privacy is protected
- ⚠️ Data will be lost if extension is uninstalled

## 🛠️ Technology

- Chrome Extension Manifest V3
- Vanilla JavaScript (no frameworks)
- Chrome Storage API (local storage)
- Chrome Alarms API (notifications)
- [Aladhan Prayer Times API](https://aladhan.com/prayer-times-api) (schedule times)

## 📁 File Structure

```
ext-self-reminder/
├── manifest.json       # Extension configuration
├── popup.html          # Main UI
├── popup.css           # Styling (dark theme)
├── popup.js            # Main logic
├── background.js       # Service worker for notifications
├── content.js          # Floating button & popups
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   ├── icon128.png
│   └── generate-icons.html
└── README.md
```

## 🎯 Roadmap

- [ ] Export/Import data
- [ ] Pomodoro timer
- [ ] Calendar view for tasks
- [ ] Sync across devices (optional)
- [ ] Dark/Light theme toggle

---

Built with ❤️ as your daily personal assistant

*"Done is better than perfect." - Sheryl Sandberg*
