const notificationSound = new Audio("assets/sounds/notification.mp3")

const time = document.getElementById("time-display");
const sessionStatus = document.getElementById("session-status");
const start = document.getElementById("start");
const pause = document.getElementById("pause");
const resume = document.getElementById("resume");
const reset = document.getElementById("reset");

const circle = document.querySelector(".progress-ring");
const modeButtons = document.querySelectorAll(".mode-buttons button");

const form = document.getElementById("settings-form")
const focusInput = document.getElementById("focusin")
const shortBreak = document.getElementById("short-break")
const longBreak = document.getElementById("long-break")
const messageP = document.getElementById("settings-message")

const btnSound = document.querySelectorAll(".sound-grid button")
const soundCurrent = document.getElementById("current-sound")
const playPauseBtn = document.getElementById("play-pause")
const volumeSlider = document.getElementById("volume")

const goalForm = document.getElementById("goal-form");
const goalSet = document.getElementById("goal-set");
const goalTarget = document.getElementById("goal-target")
const goalAmount = document.getElementById("goal-amount")
const goalComplete = document.getElementById("goal-completed")
const goalRemain = document.getElementById("goal-remaining")
const progress = document.getElementById("progress")
const progressText = document.getElementById("progress-text");
const congra = document.getElementById("congra");
const goalMessage = document.getElementById("goal-message");

const todayCompleted = document.getElementById("today-completed");
const totalCompleted = document.getElementById("total-completed");
const totalFocus = document.getElementById("total-focus");
const focusMinute = document.getElementById("focus-minute");

const sessHistory = document.getElementById("sess-history");
const stateMessage = document.getElementById("state-message");
const currentDate = document.getElementById("current-date");

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task");
const currentTaskText = document.getElementById("current-task");
const taskList = document.getElementById("task-list");
const taskPending = document.getElementById("task-pending");

const themeToggle = document.getElementById("theme-toggle");

let dailyGoal = 0;
let todayMinutes = 0;
let todaySessions = 0;
let totalSessions = 0
let totalMinutes = 0;
let sessionHistory = [];
let trackedDate;

let tasks = [];
let currentTaskId = null;

const STORAGE_KEY = "focusRoomData";


function getTodayKey() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}
trackedDate = getTodayKey();

let currentLabel = "";

let settings = {
    focus: 25,
    short: 5,
    long: 15
}


let currentMode = "focus";
let timeLeft = settings.focus * 60;
let totalTime = settings.focus * 60;
let timerId = null;
let endTime = 0;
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
    checkDateChange();
    notificationSound.play().catch((err)=> console.log(err))
    const finishedMode = currentMode
    const finishedMinutes = totalTime/60
    if (finishedMode === "focus"){
        focusCount++;
        todayMinutes+= finishedMinutes;
        todaySessions++;

        totalSessions++;
        totalMinutes += finishedMinutes;

        sessionHistory.push({
            date: trackedDate,
            time: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit"
            }),
            minutes: finishedMinutes
        })
        updateGoalDisplay();
        updateStatsDisplay();
        saveData()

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
function tick(){
    timeLeft = Math.max(0, Math.round((endTime - Date.now()) / 1000));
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
        endTime = Date.now() + timeLeft * 1000;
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
form.addEventListener("submit", (event)=>{
    event.preventDefault()
    let f = Number(focusInput.value)
    let s = Number(shortBreak.value)
    let l = Number(longBreak.value)
    if (!Number.isInteger(f)|| f<1 || f>120 ||
        !Number.isInteger(s)|| s<1 || s> 60||
        !Number.isInteger(l)|| l<1 || l> 60 ){
            messageP.textContent ="Enter whole minutes: focus 1-120, breaks 1-60";
            return;
        }
    else{
        settings.focus = f;
        settings.short= s;
        settings.long= l;
    }
    resetTimer()
    messageP.textContent = "Settings saved"
    saveData();
})

const bgAudio = new Audio();
bgAudio.loop = true;
bgAudio.volume = volumeSlider.value / 100;
let currentSound = null;
playPauseBtn.textContent= "Play"
const soundFiles = {
    rain: "assets/sounds/rain.mp3",
    forest: "assets/sounds/forest.mp3",
    ocean: "assets/sounds/ocean.mp3",
    fireplace: "assets/sounds/fireplace.mp3",
    noise: "assets/sounds/white-noise.mp3",
    coffee: "assets/sounds/coffee-shop.mp3"
};

function selectSound(name, label) {
    currentSound = name;
    currentLabel= label;
    bgAudio.src = soundFiles[name];
    bgAudio.play()
        .then(() => {
            soundCurrent.textContent = `Now playing: ${label}`;
            playPauseBtn.textContent = "Pause";
        })
        .catch(() => {
            soundCurrent.textContent = "Could not load this sound";
        });

    btnSound.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.sound === currentSound); 
    });
}
btnSound.forEach((button)=>{
    button.addEventListener("click", ()=>{
        selectSound(button.dataset.sound,button.textContent);
    })
})

playPauseBtn.addEventListener("click", ()=>{
    if(currentSound === null){
        soundCurrent.textContent = "Select a sound first"
        return;
    }
    if (bgAudio.paused === true){
       bgAudio.play()
        .then(() => {
            soundCurrent.textContent = `Now playing: ${currentLabel}`;
            playPauseBtn.textContent = "Pause";
        })
        .catch(() => {
            soundCurrent.textContent = "Could not load this sound";
        });
    }
    else{
        bgAudio.pause()
        playPauseBtn.textContent = "Play";
        soundCurrent.textContent = `Paused: ${currentLabel}`
    }
})
volumeSlider.addEventListener("input", ()=>{
    bgAudio.volume = Number(volumeSlider.value)/ 100
     saveData();
})

function formatMinutes(mins){
    if (mins < 60){
        return `${Math.round(mins)} min`;
    }
    else{
        return `${Math.floor(mins/60)}h ${Math.round(mins%60)}m`
    }
}
function updateGoalDisplay (){
    if (dailyGoal === 0){
        goalTarget.textContent = "Not set"
    }
    else{
        goalTarget.textContent= formatMinutes(dailyGoal)
    }
    goalComplete.textContent = formatMinutes(todayMinutes)
    let remaining;
    remaining = Math.max(0,dailyGoal -todayMinutes)
    goalRemain.textContent = formatMinutes(remaining)
    let percent;
    if (dailyGoal === 0){
        percent=0;
    }
    else{
        percent = Math.min(100,Math.round(todayMinutes/dailyGoal * 100));
    }
    progress.value= percent;
    progressText.textContent = `${percent}%`;
    if (dailyGoal > 0 && todayMinutes >= dailyGoal){
        congra.hidden =false;
    }
    else{
        congra.hidden = true;
    }
}
goalForm.addEventListener("submit", (e)=>{
    e.preventDefault();
    const amount = Number(goalAmount.value);
    const unit =goalSet.value;
    if (!Number.isFinite(amount)|| amount<= 0|| (unit !== "minute" && unit !== "hour")){
        goalMessage.textContent = "Enter a valid amount and unit";
        return;
    }
    let minutes;
    if (unit === "hour"){
        minutes = Math.round(amount * 60);
    }
    else{
        minutes = Math.round(amount)
    }
    if (minutes < 1 || minutes > 1440) {
        goalMessage.textContent = "Goal must be between 1 and 1440 minutes (24 hours).";
        return;
    }
    dailyGoal = minutes;
    updateGoalDisplay()
    goalMessage.textContent = "Goal set";
     saveData();
})
function updateCurrentDate() {
    currentDate.textContent = new Date().toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric"
    });
}
function checkDateChange() {
    const newDate = getTodayKey();

    if (newDate !== trackedDate) {
        trackedDate = newDate;

        todayMinutes = 0;
        todaySessions = 0;

        updateGoalDisplay();
        updateStatsDisplay();
        updateCurrentDate();
    }
     saveData();
}

function updateStatsDisplay() {
    todayCompleted.textContent = todaySessions;
    totalCompleted.textContent = totalSessions;
    totalFocus.textContent = formatMinutes(totalMinutes);
    focusMinute.textContent = `${formatMinutes(todayMinutes)} focused today`;

    sessHistory.innerHTML = "";
    const todayHistory = sessionHistory
        .filter(session => session.date === trackedDate)
        .slice()
        .reverse();
    todayHistory.forEach(session => {
        const li = document.createElement("li");

        li.textContent = `${session.time} - ${session.minutes} min`;

        sessHistory.appendChild(li);
    });
    stateMessage.hidden = todayHistory.length > 0;
}
function renderTasks() {
    taskList.innerHTML = "";

    tasks.forEach((task) => {
        const li = document.createElement("li");
        li.className = "task-item";
        if (task.completed) {
            li.classList.add("completed");
        }
        if (task.id === currentTaskId) {
            li.classList.add("current");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", `Mark "${task.text}" as completed`);
        checkbox.addEventListener("change", () => toggleTask(task.id));

        const text = document.createElement("span");
        text.textContent = task.text;

        const selectBtn = document.createElement("button");
        selectBtn.type = "button";
        selectBtn.textContent = task.id === currentTaskId ? "Working" : "Work on";
        selectBtn.disabled = task.completed;
        selectBtn.addEventListener("click", () => selectTask(task.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", () => deleteTask(task.id));

        li.append(checkbox, text, selectBtn, deleteBtn);
        taskList.appendChild(li);
    });

    const pending = tasks.filter((task) => !task.completed).length;
    taskPending.textContent = pending === 1 ? "1 task pending" : `${pending} tasks pending`;

    const current = tasks.find((task) => task.id === currentTaskId);
    currentTaskText.textContent = current ? `Working on: ${current.text}` : "No task selected";
    saveData();
}

function toggleTask(id) {
    const task = tasks.find((t) => t.id === id);
    if (!task) {
        return;
    }
    task.completed = !task.completed;
    if (task.completed && currentTaskId === id) {
        currentTaskId = null;
    }
    renderTasks();
}

function selectTask(id) {
    currentTaskId = id;
    renderTasks();
}

function deleteTask(id) {
    tasks = tasks.filter((t) => t.id !== id);
    if (currentTaskId === id) {
        currentTaskId = null;
    }
    renderTasks();
}

taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = taskInput.value.trim();
    if (text === "") {
        taskInput.value = "";
        return;
    }
    tasks.push({ id: Date.now(), text: text, completed: false });
    taskInput.value = "";
    renderTasks();
});

function saveData() {
    const data = {
        settings: settings,
        volume: Number(volumeSlider.value),
        dailyGoal: dailyGoal,
        todayMinutes: todayMinutes,
        todaySessions: todaySessions,
        totalSessions: totalSessions,
        totalMinutes: totalMinutes,
        sessionHistory: sessionHistory.slice(-200),
        trackedDate: trackedDate,
        focusCount: focusCount,
        tasks: tasks,
        currentTaskId: currentTaskId
    };
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
        console.log("Could not save data:", err);
    }
}

function toNumber(value, fallback) {
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function loadData() {
    let saved = null;
    try {
        saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch (err) {
        saved = null;
    }
    if (!saved || typeof saved !== "object") {
        return;
    }

    const s = saved.settings || {};
    if (Number.isInteger(s.focus) && s.focus >= 1 && s.focus <= 120) {
        settings.focus = s.focus;
    }
    if (Number.isInteger(s.short) && s.short >= 1 && s.short <= 60) {
        settings.short = s.short;
    }
    if (Number.isInteger(s.long) && s.long >= 1 && s.long <= 60) {
        settings.long = s.long;
    }

    const vol = Number(saved.volume);
    if (Number.isFinite(vol) && vol >= 0 && vol <= 100) {
        volumeSlider.value = vol;
        bgAudio.volume = vol / 100;
    }

    dailyGoal = toNumber(saved.dailyGoal, 0);
    todayMinutes = toNumber(saved.todayMinutes, 0);
    todaySessions = toNumber(saved.todaySessions, 0);
    totalSessions = toNumber(saved.totalSessions, 0);
    totalMinutes = toNumber(saved.totalMinutes, 0);
    focusCount = toNumber(saved.focusCount, 0);

    if (Array.isArray(saved.sessionHistory)) {
        sessionHistory = saved.sessionHistory.filter((item) =>
            item &&
            typeof item.date === "string" &&
            typeof item.time === "string" &&
            Number.isFinite(item.minutes)
        );
    }

    if (Array.isArray(saved.tasks)) {
        tasks = saved.tasks
            .filter((task) => task && typeof task.text === "string" && typeof task.id === "number")
            .map((task) => ({ id: task.id, text: task.text, completed: task.completed === true }));
    }

    if (typeof saved.trackedDate === "string") {
        trackedDate = saved.trackedDate;
    }
    currentTaskId = tasks.some((t) => t.id === saved.currentTaskId) ? saved.currentTaskId : null;
}

function fillSettingsInputs() {
    focusInput.value = settings.focus;
    shortBreak.value = settings.short;
    longBreak.value = settings.long;
}

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeToggle.textContent = theme === "dark" ? "🌙" : "☀️";
    themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
    );
}

function loadTheme() {
    let saved = null;
    try {
        saved = localStorage.getItem("focusRoomTheme");
    } catch (err) {
        saved = null;
    }
    applyTheme(saved === "light" ? "light" : "dark");
}

themeToggle.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
        localStorage.setItem("focusRoomTheme", next);
    } catch (err) {
        console.log("Could not save theme:", err);
    }
});
loadTheme()

loadData();
fillSettingsInputs();
checkDateChange();
updateCurrentDate();
setMode("focus");
updateGoalDisplay();
updateStatsDisplay();
renderTasks();

setInterval(checkDateChange, 60000);

