const time = document.getElementById("time-display");
const status = document.getElementById("session-status");
const start = document.getElementById("start");
const pause = document.getElementById("pause");
const resume = document.getElementById("resume");
const reset = document.getElementById("reset");

const circle = document.querySelector(".progress-wrapper");
const mode = document.querySelectorAll(".mode-buttons button");

let settings = {
    focus: 25,
    short: 5,
    long: 15
}

let currentMode = "focus";
let timeLeft = settings.focus * 60;
let totalTime = settings.focus * 60;
let timerId = null;

function updateDisplay(){
    let min = Math.floor(timeLeft/60)
    let sec = timeLeft % 60
    min= String(min).padStart(2,"0")
    sec= String(sec).padStart(2,"0")
    time.textContent = `${min}:${sec}`
}
updateDisplay()
