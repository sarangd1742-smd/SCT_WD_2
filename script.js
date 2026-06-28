/* ============================================
   STOPWATCH — JavaScript
   ============================================

   HOW IT WORKS:
   - JavaScript's setInterval() calls a function
     every X milliseconds repeatedly.
   - We count how much time has passed since start,
     then split it into minutes, seconds, and ms.
   - We update the HTML text content each tick.
   ============================================ */


/* ============================================
   STEP 1: DECLARE VARIABLES
   ============================================
   Think of variables like labelled boxes that
   hold data we'll use and change over time.
*/

let timerInterval = null;   // will hold the setInterval ID (so we can stop it)
let startTime     = 0;      // when did we start? (timestamp in ms)
let elapsedTime   = 0;      // how much time has passed? (in ms)
let isRunning     = false;  // is the stopwatch currently ticking?
let lapTimes      = [];     // array (list) that stores all lap records


/* ============================================
   STEP 2: GET REFERENCES TO HTML ELEMENTS
   ============================================
   document.getElementById("id") finds the HTML
   element with that id, so we can read/change it.
*/

const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');
const millisEl  = document.getElementById('milliseconds');

const startBtn  = document.getElementById('startBtn');
const lapBtn    = document.getElementById('lapBtn');
const resetBtn  = document.getElementById('resetBtn');

const lapSection = document.getElementById('lapSection');
const lapList    = document.getElementById('lapList');


/* ============================================
   STEP 3: THE TICK FUNCTION
   ============================================
   This runs every 10ms when the watch is running.
   It calculates the current time and updates the display.
*/

function tick() {
  // Date.now() gives the current time in milliseconds
  // We subtract startTime to get how long we've been running
  const now = Date.now();
  elapsedTime = now - startTime;

  // Break elapsedTime (total ms) into parts:
  //   Math.floor rounds DOWN to a whole number
  //   % is the "modulo" (remainder after division)

  const totalSeconds = Math.floor(elapsedTime / 1000); // total whole seconds
  const mins  = Math.floor(totalSeconds / 60);          // minutes portion
  const secs  = totalSeconds % 60;                      // remaining seconds
  const ms    = Math.floor((elapsedTime % 1000) / 10);  // centiseconds (0-99)

  // Update the HTML elements with padded values
  // padStart(2, '0') ensures "5" becomes "05" (always 2 digits)
  minutesEl.textContent = String(mins).padStart(2, '0');
  secondsEl.textContent = String(secs).padStart(2, '0');
  millisEl.textContent  = String(ms).padStart(2, '0');
}


/* ============================================
   STEP 4: START / STOP FUNCTION
   ============================================
   One button toggles between starting and pausing.
*/

function startStop() {
  if (!isRunning) {
    // ---- START ----
    isRunning = true;

    // Record the "start time", accounting for any previous elapsed time
    // So if you paused at 5s and restart, it continues from 5s
    startTime = Date.now() - elapsedTime;

    // setInterval runs tick() every 10 milliseconds
    timerInterval = setInterval(tick, 10);

    // Update button text and styles
    startBtn.textContent = 'Pause';
    startBtn.classList.add('running');
    startBtn.classList.remove('stopped');

    // Enable Lap and Reset buttons
    lapBtn.disabled   = false;
    resetBtn.disabled = false;

  } else {
    // ---- PAUSE ----
    isRunning = false;

    // clearInterval STOPS the setInterval — no more ticks
    clearInterval(timerInterval);

    // Update button appearance
    startBtn.textContent = 'Resume';
    startBtn.classList.remove('running');
    startBtn.classList.add('stopped');

    // Disable lap button while paused
    lapBtn.disabled = true;
  }
}


/* ============================================
   STEP 5: RESET FUNCTION
   ============================================
   Stops everything and wipes back to zero.
*/

function resetWatch() {
  // Stop the interval timer
  clearInterval(timerInterval);

  // Reset all state variables
  isRunning   = false;
  elapsedTime = 0;
  startTime   = 0;
  lapTimes    = [];

  // Reset the display back to 00:00.00
  minutesEl.textContent = '00';
  secondsEl.textContent = '00';
  millisEl.textContent  = '00';

  // Reset buttons
  startBtn.textContent = 'Start';
  startBtn.classList.remove('running', 'stopped');
  lapBtn.disabled   = true;
  resetBtn.disabled = true;

  // Clear the lap list HTML
  lapList.innerHTML = '';

  // Hide the lap section
  lapSection.classList.remove('visible');
}


/* ============================================
   STEP 6: LAP FUNCTION
   ============================================
   Records the current time as a "lap" entry,
   and highlights fastest/slowest laps.
*/

function recordLap() {
  // Save the current elapsed time for this lap
  const lapTime = elapsedTime;
  lapTimes.push(lapTime);   // .push() adds to the end of an array

  // Show the lap section if it's hidden
  lapSection.classList.add('visible');

  // Determine fastest and slowest lap times
  const minLap = Math.min(...lapTimes);  // spread ... unpacks the array
  const maxLap = Math.max(...lapTimes);

  // Re-render the whole list (so we can update fastest/slowest highlights)
  lapList.innerHTML = '';   // clear all existing rows

  // Loop through laps IN REVERSE so newest is at the top
  // for...of loops through each item in an array
  for (let i = lapTimes.length - 1; i >= 0; i--) {
    const t = lapTimes[i];

    // Format this lap time into MM:SS.ms
    const formatted = formatTime(t);

    // Create a new <li> element
    const li = document.createElement('li');

    // Set its content: lap number on left, time on right
    li.innerHTML = `
      <span class="lap-num">LAP ${i + 1}</span>
      <span class="lap-time">${formatted}</span>
    `;

    // Add colour class for fastest / slowest (only if 2+ laps exist)
    if (lapTimes.length > 1) {
      if (t === minLap) li.classList.add('fastest');
      if (t === maxLap) li.classList.add('slowest');
    }

    // appendChild adds this <li> to the end of the <ol>
    lapList.appendChild(li);
  }

  // Scroll to the top of the lap list so newest is visible
  lapSection.scrollTop = 0;
}


/* ============================================
   STEP 7: HELPER — FORMAT TIME
   ============================================
   Converts a raw millisecond number into
   the "MM:SS.ms" string for display.
   We reuse this for lap rows.
*/

function formatTime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const m  = Math.floor(totalSeconds / 60);
  const s  = totalSeconds % 60;
  const cs = Math.floor((ms % 1000) / 10);  // centiseconds

  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}.${String(cs).padStart(2,'0')}`;
}


/* ============================================
   STEP 8: KEYBOARD SHORTCUTS (Bonus!)
   ============================================
   Lets the user control the stopwatch with keys.
   document.addEventListener listens for events.
*/

document.addEventListener('keydown', function(event) {
  // event.code is the physical key pressed
  switch (event.code) {
    case 'Space':
      event.preventDefault();   // stop page from scrolling on Space
      startStop();
      break;
    case 'KeyL':
      if (!lapBtn.disabled) recordLap();
      break;
    case 'KeyR':
      if (!resetBtn.disabled) resetWatch();
      break;
  }
});