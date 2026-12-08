const notificationSound = new Audio("assets/sounds/notification.mp3")

const time = document.getElementById("time-display");
const sessionStatus = document.getElementById("session-status");
const start = document.getElementById("start");
const pause = document.getElementById("pause");
const resume = document.getElementById("resume");
const reset = document.getElementById("reset");

const circle = document.querySelector(".progress-ring");
const modeButtons = document.querySelectorAll(".mode-buttons button");

let settings = {
    focus: 25,
    short: 5,
    long: 15
}

let currentMode = "focus";
let timeLeft = settings.focus * 60;
let totalTime = settings.focus * 60;
let timerId = null;
const radius = Number(circle.getAttribute("r"));
const circumference = 2 * Math.PI * radius;

circle.style.strokeDasharray = circumference;
circle.style.strokeDashoffset = 0;

function updateRing (){
    let fraction = timeLeft/ totalTime
    circle.style.strokeDashoffset = circumference * (1-fraction)
}

function updateDisplay(){
    let min = Math.floor(timeLeft/60)
    let sec = timeLeft % 60
    min= String(min).padStart(2,"0")
    sec= String(sec).padStart(2,"0")
    time.textContent = `${min}:${sec}`
    updateRing()
}
let focusCount = 0;

function handleSessionComplete (){
    notificationSound.play().catch((err)=> console.log(err))
    const finishedMode = currentMode
    if (finishedMode === "focus"){
        focusCount++;
        let nextMode;
        if (focusCount % 4 === 0){
          nextMode = "long"
        }
        else {
            nextMode = "short"
        }
        setMode(nextMode)  
        startTimer()
    }
    else{
        setMode("focus")
    }
}
// step 23 record the completed session here
function tick(){
    timeLeft--;
    updateDisplay()
    if (timeLeft <= 0){
        clearInterval(timerId)
        timerId = null
        handleSessionComplete()
    }
}

function updateButtons (state){
    if (state === "idle"){
        start.hidden = false;
        pause.hidden = true;
        resume.hidden = true;
        reset.hidden = false;
    }
    else if (state === "running") {
        start.hidden = true;
        pause.hidden = false;
        resume.hidden = true;
        reset.hidden = false;
    } 
    else if (state === "paused"){
        start.hidden = true;
        pause.hidden = true;
        resume.hidden = false;
        reset.hidden = false;
    }  
}
function startTimer(){
    if (timerId !== null){
        return;
    }
    timerId = setInterval(()=> tick(),1000)
    if (currentMode === "focus"){
        sessionStatus.textContent = "Focusing..."
    }
    else if (currentMode === "short" || currentMode === "long" ){
        sessionStatus.textContent = "Break time"
    }
    updateButtons("running")
    }
function pauseTimer (){
    clearInterval(timerId);
    timerId = null;
    sessionStatus.textContent = "Paused"
    updateButtons("paused")
}
function resetTimer (){
    clearInterval(timerId);
    timerId = null;
    timeLeft = settings[currentMode] * 60;
    totalTime = settings[currentMode] * 60;
    updateDisplay()
    if(currentMode === "focus"){
        sessionStatus.textContent = "Ready to focus";
    }
    else{
        sessionStatus.textContent = "Ready for a break";
    }
    updateButtons("idle")
}
start.addEventListener("click", startTimer)
pause.addEventListener("click", pauseTimer)
reset.addEventListener("click", resetTimer)
resume.addEventListener("click", startTimer)

function setMode(mode){
    currentMode = mode;
    resetTimer();
    modeButtons.forEach((btn)=>{
         btn.classList.toggle("active" , 
            btn.dataset.mode === mode
         )
    });
}
modeButtons.forEach((btn)=>{
    btn.addEventListener("click", ()=> setMode(btn.dataset.mode) )
})
setMode("focus");


