const FOCUS_MIN = 25; 
const BREAK_MIN = 5;

let secondsLeft = FOCUS_MIN * 60;
let isRunning = false;
let inBreak = false;
let timerId = null;

const timerEl = document.getElementById('timer');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const musicBtn = document.getElementById('musicBtn');
const todayCountEl = document.getElementById('todayCount');
const totalCountEl = document.getElementById('totalCount');
const statusEl = document.getElementById('status');
const a1 = document.getElementById('a1');
const a3 = document.getElementById('a3');
const a5 = document.getElementById('a5');

const bgMusic = document.getElementById('bgMusic');
const ding = document.getElementById('ding');
let musicOn = false;

const sessionLabel = document.createElement('p');
sessionLabel.id = 'sessionLabel';
sessionLabel.style.fontSize = '1.2rem';
sessionLabel.style.fontWeight = 'bold';
document.body.insertBefore(sessionLabel, timerEl.nextSibling);

const KEY_TOTAL = 'achTimer_total';
const KEY_TODAY = 'achTimer_today';
const KEY_DATE  = 'achTimer_date';

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return (m < 10 ? '0'+m : m) + ':' + (s < 10 ? '0'+s : s);
}

function updateAchievements(total) {
  if (total >= 1) a1.classList.add('green');
  if (total >= 3) a3.classList.add('green');
  if (total >= 5) a5.classList.add('green');
}

function loadProgress() {
  const todayStr = new Date().toISOString().slice(0,10);
  const savedDate = localStorage.getItem(KEY_DATE);
  let today = 0;

  if (savedDate === todayStr) {
    today = parseInt(localStorage.getItem(KEY_TODAY) || '0', 10);
  } else {
    localStorage.setItem(KEY_DATE, todayStr);
    localStorage.setItem(KEY_TODAY, '0');
  }

  const total = parseInt(localStorage.getItem(KEY_TOTAL) || '0', 10);
  todayCountEl.textContent = today;
  totalCountEl.textContent = total;
  updateAchievements(total);
}

function saveSession() {
  const todayStr = new Date().toISOString().slice(0,10);
  localStorage.setItem(KEY_DATE, todayStr);

  const today = parseInt(localStorage.getItem(KEY_TODAY) || '0', 10) + 1;
  const total = parseInt(localStorage.getItem(KEY_TOTAL) || '0', 10) + 1;

  localStorage.setItem(KEY_TODAY, today);
  localStorage.setItem(KEY_TOTAL, total);

  todayCountEl.textContent = today;
  totalCountEl.textContent = total;
  updateAchievements(total);
}

function playDing() {
  ding.currentTime = 0;
  ding.play().catch(() => {});
}

function setSessionMode(mode) {
  if (mode === 'focus') {
    document.body.style.background = '#0f172a';
    sessionLabel.textContent = 'Session: Focus';
    sessionLabel.style.color = '#38bdf8';
  } else {
    document.body.style.background = '#065f46';
    sessionLabel.textContent = 'Session: Break';
    sessionLabel.style.color = '#bbf7d0';
  }
}

function startTimer() {
  if (isRunning) return;
  isRunning = true;
  startBtn.disabled = true;

  setSessionMode(inBreak ? 'break' : 'focus');

  timerId = setInterval(() => {
    secondsLeft--;
    timerEl.textContent = formatTime(secondsLeft);

    if (secondsLeft <= 0) {
      clearInterval(timerId);
      playDing();

      if (!inBreak) {
        saveSession();
        statusEl.textContent = '✔ Focus session finished! Break started automatically.';
        inBreak = true;
        secondsLeft = BREAK_MIN * 60;
        setSessionMode('break');
        startAutoBreak();
      } else {
        statusEl.textContent = 'Break finished. Back to focus 🔁';
        inBreak = false;
        secondsLeft = FOCUS_MIN * 60;
        setSessionMode('focus');
        startTimer(); 
      }
    }
  }, 1000);
}

function startAutoBreak() {
  isRunning = true;
  startBtn.disabled = true;
  timerEl.textContent = formatTime(secondsLeft);
  setSessionMode('break');

  timerId = setInterval(() => {
    secondsLeft--;
    timerEl.textContent = formatTime(secondsLeft);

    if (secondsLeft <= 0) {
      clearInterval(timerId);
      playDing();
      statusEl.textContent = 'Break finished. Back to focus 🔁';
      inBreak = false;
      secondsLeft = FOCUS_MIN * 60;
      setSessionMode('focus');
      startTimer();
    }
  }, 1000);
}

function resetTimer() {
  clearInterval(timerId);
  isRunning = false;
  inBreak = false;
  secondsLeft = FOCUS_MIN * 60;
  timerEl.textContent = formatTime(secondsLeft);
  startBtn.disabled = false;
  statusEl.textContent = '';
  setSessionMode('focus');
}

musicBtn.addEventListener('click', () => {
  if (!musicOn) {
    bgMusic.volume = 0.4;
    bgMusic.play().catch(() => {});
    musicOn = true;
    musicBtn.textContent = '🎵 music: on';
  } else {
    bgMusic.pause();
    musicOn = false;
    musicBtn.textContent = '🎵 music: off';
  }
});

startBtn.addEventListener('click', startTimer);
resetBtn.addEventListener('click', resetTimer);

timerEl.textContent = formatTime(secondsLeft);
setSessionMode('focus');
loadProgress();
