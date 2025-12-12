// ========================================
// Personal Co-Pilot - Content Script
// Auto Popup Notification dari Floating Icon
// ========================================

(function() {
  // Prevent multiple injections
  if (window.copilotInjected) return;
  window.copilotInjected = true;
  
  console.log('[CoPilot] Content script starting...');

  // Wait for document to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  function init() {
    console.log('[CoPilot] Initializing...');
    
    // Remove existing if any
    const existing = document.getElementById('copilot-root');
    if (existing) existing.remove();

    // Create shadow DOM for isolation
    const host = document.createElement('div');
    host.id = 'copilot-root';
    host.style.cssText = 'position: fixed; bottom: 20px; right: 20px; z-index: 2147483647; font-family: system-ui, sans-serif;';
    
    const shadow = host.attachShadow({ mode: 'open' });
    
    shadow.innerHTML = `
      <style>
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
        
        .container {
          position: relative;
          font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
        }

        /* Floating Button */
        .fab {
          width: 54px;
          height: 54px;
          border-radius: 50%;
          background: linear-gradient(135deg, #8b5cf6 0%, #06b6d4 100%);
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 20px rgba(139, 92, 246, 0.5);
          transition: all 0.3s ease;
          position: relative;
          font-size: 24px;
        }

        .fab:hover {
          transform: scale(1.1);
          box-shadow: 0 6px 25px rgba(139, 92, 246, 0.6);
        }

        .fab.alerting {
          background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
          animation: pulse 1s ease-in-out infinite;
          box-shadow: 0 4px 30px rgba(245, 158, 11, 0.6);
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.12); }
        }

        .fab.alerting .icon {
          animation: shake 0.5s ease-in-out infinite;
        }

        @keyframes shake {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-10deg); }
          75% { transform: rotate(10deg); }
        }

        .badge {
          position: absolute;
          top: -5px;
          right: -5px;
          min-width: 20px;
          height: 20px;
          padding: 0 6px;
          background: #ef4444;
          color: white;
          font-size: 11px;
          font-weight: 700;
          border-radius: 10px;
          display: none;
          align-items: center;
          justify-content: center;
        }

        .badge.show {
          display: flex;
        }

        /* Popup */
        .popup {
          position: absolute;
          bottom: 65px;
          right: 0;
          width: 290px;
          background: linear-gradient(160deg, #1e2433 0%, #0f1218 100%);
          border-radius: 16px;
          box-shadow: 0 15px 50px rgba(0, 0, 0, 0.5),
                      0 0 0 1px rgba(245, 158, 11, 0.3);
          opacity: 0;
          visibility: hidden;
          transform: translateY(15px) scale(0.9);
          transform-origin: bottom right;
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          overflow: hidden;
          color: white;
        }

        .popup.show {
          opacity: 1;
          visibility: visible;
          transform: translateY(0) scale(1);
        }

        .popup::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, #f59e0b, #fbbf24, #f59e0b);
          background-size: 200% 100%;
          animation: glow 2s linear infinite;
        }

        @keyframes glow {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        .popup-close {
          position: absolute;
          top: 10px;
          right: 10px;
          width: 26px;
          height: 26px;
          background: rgba(255,255,255,0.1);
          border: none;
          border-radius: 50%;
          color: #888;
          font-size: 16px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
          z-index: 10;
        }

        .popup-close:hover {
          background: rgba(255,255,255,0.2);
          color: #fff;
        }

        .popup-content {
          padding: 20px 16px 16px;
          text-align: center;
        }

        .popup-icon {
          font-size: 50px;
          margin-bottom: 8px;
          display: block;
          filter: drop-shadow(0 0 15px rgba(245, 158, 11, 0.5));
        }

        .popup-title {
          font-size: 18px;
          font-weight: 700;
          color: #f59e0b;
          margin: 0 0 4px;
        }

        .popup-time {
          font-size: 36px;
          font-weight: 800;
          color: #fff;
          margin: 6px 0;
        }

        .popup-message {
          font-size: 13px;
          color: #9ca3af;
          line-height: 1.5;
          margin: 10px 0 14px;
        }

        .sound-waves {
          display: flex;
          justify-content: center;
          gap: 3px;
          margin: 12px 0;
          height: 24px;
          align-items: flex-end;
        }

        .wave {
          width: 3px;
          background: linear-gradient(to top, #f59e0b, #fbbf24);
          border-radius: 2px;
          animation: wave 0.8s ease-in-out infinite;
        }

        .wave:nth-child(1) { height: 8px; animation-delay: 0s; }
        .wave:nth-child(2) { height: 14px; animation-delay: 0.1s; }
        .wave:nth-child(3) { height: 10px; animation-delay: 0.2s; }
        .wave:nth-child(4) { height: 18px; animation-delay: 0.3s; }
        .wave:nth-child(5) { height: 10px; animation-delay: 0.4s; }
        .wave:nth-child(6) { height: 14px; animation-delay: 0.5s; }
        .wave:nth-child(7) { height: 8px; animation-delay: 0.6s; }

        @keyframes wave {
          0%, 100% { transform: scaleY(0.5); opacity: 0.6; }
          50% { transform: scaleY(1); opacity: 1; }
        }

        .popup-buttons {
          display: flex;
          gap: 8px;
          margin-top: 12px;
        }

        .btn {
          flex: 1;
          padding: 10px;
          border: none;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          font-family: inherit;
        }

        .btn.primary {
          background: linear-gradient(135deg, #f59e0b, #d97706);
          color: #000;
        }

        .btn.primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 15px rgba(245, 158, 11, 0.4);
        }

        .btn.secondary {
          background: rgba(255,255,255,0.1);
          color: #9ca3af;
        }

        .btn.secondary:hover {
          background: rgba(255,255,255,0.15);
          color: #fff;
        }

        /* Panel */
        .panel {
          position: absolute;
          bottom: 65px;
          right: 0;
          width: 280px;
          background: #151a23;
          border-radius: 14px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
          opacity: 0;
          visibility: hidden;
          transform: translateY(10px) scale(0.95);
          transition: all 0.25s ease;
          overflow: hidden;
          color: white;
        }

        .panel.open {
          opacity: 1;
          visibility: visible;
          transform: translateY(0) scale(1);
        }

        .panel-header {
          background: #1e2433;
          padding: 12px 14px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          font-size: 13px;
          font-weight: 600;
        }

        .panel-content {
          padding: 12px;
        }

        .prayer-card {
          background: #1e2433;
          border-radius: 10px;
          padding: 12px;
          margin-bottom: 10px;
          border-left: 3px solid #f59e0b;
        }

        .prayer-label {
          font-size: 9px;
          color: #666;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .prayer-name {
          font-size: 16px;
          font-weight: 700;
          color: #f59e0b;
        }

        .prayer-time-value {
          font-size: 22px;
          font-weight: 700;
        }

        .countdown-badge {
          display: inline-block;
          margin-top: 6px;
          padding: 3px 10px;
          background: rgba(6, 182, 212, 0.15);
          border-radius: 15px;
          font-size: 11px;
          color: #06b6d4;
        }

        .stats-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 6px;
        }

        .stat-box {
          background: #1e2433;
          border-radius: 8px;
          padding: 10px 6px;
          text-align: center;
        }

        .stat-icon {
          font-size: 14px;
        }

        .stat-value {
          font-size: 16px;
          font-weight: 700;
        }

        .stat-label {
          font-size: 8px;
          color: #666;
          text-transform: uppercase;
        }
      </style>

      <div class="container">
        <!-- Popup Notification -->
        <div class="popup" id="popup">
          <button class="popup-close" id="popupClose">×</button>
          <div class="popup-content">
            <span class="popup-icon" id="popupIcon">◷</span>
            <h2 class="popup-title" id="popupTitle">Schedule Alert</h2>
            <div class="popup-time" id="popupTime">--:--</div>
            <div class="sound-waves" id="soundWaves">
              <div class="wave"></div>
              <div class="wave"></div>
              <div class="wave"></div>
              <div class="wave"></div>
              <div class="wave"></div>
              <div class="wave"></div>
              <div class="wave"></div>
            </div>
            <p class="popup-message" id="popupMessage">Time for your scheduled event</p>
            <div class="popup-buttons">
              <button class="btn secondary" id="popupDismiss">Close</button>
              <button class="btn primary" id="popupConfirm">✓ Got it</button>
            </div>
          </div>
        </div>

        <!-- Panel Info -->
        <div class="panel" id="panel">
          <div class="panel-header">
            <span>🚀 Personal Co-Pilot</span>
            <button class="popup-close" id="panelClose">×</button>
          </div>
          <div class="panel-content">
            <div class="prayer-card">
              <div class="prayer-label">Next Schedule</div>
              <div class="prayer-name" id="panelPrayerName">--</div>
              <div class="prayer-time-value" id="panelPrayerTime">--:--</div>
              <div class="countdown-badge" id="panelCountdown">-- left</div>
            </div>
            <div class="stats-row">
              <div class="stat-box">
                <div class="stat-icon">📋</div>
                <div class="stat-value" id="panelTasks">0</div>
                <div class="stat-label">Tasks</div>
              </div>
              <div class="stat-box">
                <div class="stat-icon">✅</div>
                <div class="stat-value" id="panelHabits">0</div>
                <div class="stat-label">Habits</div>
              </div>
              <div class="stat-box">
                <div class="stat-icon">⚡</div>
                <div class="stat-value" id="panelStreak">0</div>
                <div class="stat-label">Streak</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Floating Button -->
        <button class="fab" id="fab" title="Personal Co-Pilot">
          <span class="icon" id="fabIcon">🚀</span>
          <span class="badge" id="badge"></span>
        </button>
      </div>
    `;

    document.body.appendChild(host);
    console.log('[CoPilot] UI injected');

    // Get elements from shadow DOM
    const fab = shadow.getElementById('fab');
    const fabIcon = shadow.getElementById('fabIcon');
    const popup = shadow.getElementById('popup');
    const panel = shadow.getElementById('panel');
    const badge = shadow.getElementById('badge');

    let isPopupOpen = false;
    let isPanelOpen = false;
    let autoCloseTimer = null;

    // Show notification popup
    function showPopup(data) {
      console.log('[CoPilot] showPopup called:', data);
      
      // Close panel if open
      if (isPanelOpen) {
        panel.classList.remove('open');
        isPanelOpen = false;
      }

      // Update content
      shadow.getElementById('popupIcon').textContent = data.isReminder ? '⏰' : '◷';
      shadow.getElementById('popupTitle').textContent = data.isReminder 
        ? `${data.reminderMinutes || 5} min reminder`
        : `${data.prayerName || 'Schedule'}`;
      shadow.getElementById('popupTime').textContent = data.prayerTime || '--:--';
      shadow.getElementById('popupMessage').textContent = data.message || '';
      shadow.getElementById('soundWaves').style.display = data.isReminder ? 'none' : 'flex';

      // Animate button
      fab.classList.add('alerting');
      fabIcon.textContent = '◷';

      // Show popup
      popup.classList.add('show');
      isPopupOpen = true;

      // Play sound
      if (data.soundEnabled !== false) {
        playSound();
      }

      // Auto close
      if (autoCloseTimer) clearTimeout(autoCloseTimer);
      autoCloseTimer = setTimeout(hidePopup, 60000);
      
      console.log('[CoPilot] Popup shown!');
    }

    function hidePopup() {
      popup.classList.remove('show');
      isPopupOpen = false;
      fab.classList.remove('alerting');
      fab.style.background = '';
      fabIcon.textContent = '🚀';
      currentReminderUrl = null;
      
      // Reset confirm button to default
      const confirmBtn = shadow.getElementById('popupConfirm');
      confirmBtn.textContent = '✓ Got it';
      confirmBtn.onclick = hidePopup;
      
      if (autoCloseTimer) {
        clearTimeout(autoCloseTimer);
        autoCloseTimer = null;
      }
    }

    // Show break notification
    function showBreakPopup(data) {
      console.log('[CoPilot] showBreakPopup:', data);
      
      if (isPanelOpen) {
        panel.classList.remove('open');
        isPanelOpen = false;
      }

      let icon = '🚶';
      let title = data.title || 'Time for a Break!';
      let timeText = `${data.duration || 5} min`;

      if (data.type === 'break_started') {
        icon = '🧘';
        title = 'Break Started!';
      } else if (data.type === 'break_ended') {
        icon = '💪';
        title = 'Break Ended!';
        timeText = 'Let\'s go!';
      }

      shadow.getElementById('popupIcon').textContent = icon;
      shadow.getElementById('popupTitle').textContent = title;
      shadow.getElementById('popupTime').textContent = timeText;
      shadow.getElementById('popupMessage').textContent = data.message || '';
      shadow.getElementById('soundWaves').style.display = data.type === 'break_time' ? 'flex' : 'none';

      fab.classList.add('alerting');
      fab.style.background = 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)';
      fabIcon.textContent = icon;

      popup.classList.add('show');
      isPopupOpen = true;

      if (data.soundEnabled && data.type !== 'break_ended') {
        playSound();
      }

      if (autoCloseTimer) clearTimeout(autoCloseTimer);
      autoCloseTimer = setTimeout(() => {
        hidePopup();
      }, data.type === 'break_ended' ? 10000 : 60000);
    }

    // Show custom reminder notification
    let currentReminderUrl = null;
    
    function showCustomReminder(data) {
      console.log('[CoPilot] showCustomReminder:', data);
      
      if (isPanelOpen) {
        panel.classList.remove('open');
        isPanelOpen = false;
      }

      shadow.getElementById('popupIcon').textContent = data.icon || '📝';
      shadow.getElementById('popupTitle').textContent = data.title || 'Reminder';
      shadow.getElementById('popupTime').textContent = data.time || '--:--';
      shadow.getElementById('popupMessage').textContent = data.message || '';
      shadow.getElementById('soundWaves').style.display = 'flex';

      // Update confirm button to open link if available
      const confirmBtn = shadow.getElementById('popupConfirm');
      if (data.url) {
        currentReminderUrl = data.url;
        confirmBtn.textContent = '🔗 Open Link';
        confirmBtn.onclick = () => {
          window.open(data.url, '_blank');
          hidePopup();
        };
      } else {
        currentReminderUrl = null;
        confirmBtn.textContent = '✓ Got it';
        confirmBtn.onclick = hidePopup;
      }

      fab.classList.add('alerting');
      fab.style.background = 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)';
      fabIcon.textContent = data.icon || '📝';

      popup.classList.add('show');
      isPopupOpen = true;

      if (data.soundEnabled !== false) {
        playSound();
      }

      if (autoCloseTimer) clearTimeout(autoCloseTimer);
      autoCloseTimer = setTimeout(hidePopup, 60000);
    }

    // Play sound
    function playSound() {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        [0, 0.15, 0.3].forEach(delay => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.frequency.value = 880;
          osc.type = 'sine';
          gain.gain.setValueAtTime(0.2, ctx.currentTime + delay);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + delay + 0.12);
          osc.start(ctx.currentTime + delay);
          osc.stop(ctx.currentTime + delay + 0.12);
        });
      } catch (e) {
        console.log('[CoPilot] Sound error:', e);
      }
    }

    // Show panel
    function showPanel() {
      loadPanelData();
      panel.classList.add('open');
      isPanelOpen = true;
    }

    function hidePanel() {
      panel.classList.remove('open');
      isPanelOpen = false;
    }

    function loadPanelData() {
      chrome.storage.local.get(['prayerTimes', 'tasks', 'habitLog', 'streak'], (data) => {
        if (data.prayerTimes) {
          const now = new Date();
          const mins = now.getHours() * 60 + now.getMinutes();
          const prayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
          const names = { Fajr: 'Fajr', Dhuhr: 'Dhuhr', Asr: 'Asr', Maghrib: 'Maghrib', Isha: 'Isha' };

          for (const p of prayers) {
            const [h, m] = data.prayerTimes[p].split(':').map(Number);
            const pMins = h * 60 + m;
            if (pMins > mins) {
              shadow.getElementById('panelPrayerName').textContent = names[p];
              shadow.getElementById('panelPrayerTime').textContent = data.prayerTimes[p];
              const diff = pMins - mins;
              shadow.getElementById('panelCountdown').textContent = 
                diff >= 60 ? `${Math.floor(diff/60)}h ${diff%60}m left` : `${diff} min left`;
              break;
            }
          }
        }

        const today = new Date().toISOString().split('T')[0];
        const tasks = data.tasks || [];
        const todayLog = data.habitLog?.[today] || {};
        
        shadow.getElementById('panelTasks').textContent = tasks.filter(t => !t.completed).length;
        shadow.getElementById('panelHabits').textContent = Object.values(todayLog).filter(v => v).length;
        shadow.getElementById('panelStreak').textContent = data.streak || 0;
      });
    }

    // Update badge
    function updateBadge() {
      chrome.storage.local.get(['tasks'], (data) => {
        const today = new Date().toISOString().split('T')[0];
        const count = (data.tasks || []).filter(t => !t.completed && t.dueDate === today).length;
        badge.textContent = count;
        badge.classList.toggle('show', count > 0);
      });
    }

    // Event Listeners
    fab.addEventListener('click', () => {
      if (isPopupOpen) {
        hidePopup();
      } else if (isPanelOpen) {
        hidePanel();
      } else {
        showPanel();
      }
    });

    shadow.getElementById('popupClose').addEventListener('click', hidePopup);
    shadow.getElementById('popupDismiss').addEventListener('click', hidePopup);
    shadow.getElementById('popupConfirm').addEventListener('click', hidePopup);
    shadow.getElementById('panelClose').addEventListener('click', hidePanel);

    // Listen for messages from background
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      console.log('[CoPilot] Message received:', message.type);

      if (message.type === 'SHOW_PRAYER_NOTIFICATION') {
        showPopup(message.data);
        sendResponse({ success: true });
        return true;
      }

      if (message.type === 'SHOW_BREAK_NOTIFICATION') {
        showBreakPopup(message.data);
        sendResponse({ success: true });
        return true;
      }

      if (message.type === 'SHOW_CUSTOM_REMINDER') {
        showCustomReminder(message.data);
        sendResponse({ success: true });
        return true;
      }

      if (message.type === 'TEST_NOTIFICATION') {
        console.log('[CoPilot] Test notification received!');
        showPopup({
          prayerName: 'Test',
          prayerTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
          message: 'Notification working! This popup will appear automatically when your schedule time arrives.',
          isReminder: false,
          soundEnabled: true
        });
        sendResponse({ success: true });
        return true;
      }

      return true;
    });

    // Initialize
    updateBadge();
    chrome.storage.onChanged.addListener(updateBadge);

    console.log('[CoPilot] Content script fully loaded and ready!');
  }
})();
