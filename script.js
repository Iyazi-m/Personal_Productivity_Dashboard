
// GET HTML ELEMENTS

const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

// TASK NOTIFICATIONS ELEMENT

const taskNotifications = document.getElementById("taskNotifications");

// DEADLINE SUMMARY ELEMENTS

const dueTodayCount = document.getElementById("dueTodayCount");
const upcomingCount = document.getElementById("upcomingCount");
const overdueCount = document.getElementById("overdueCount");

// TASK DUE DATE ELEMENT

const taskDueDate = document.getElementById("taskDueDate");

// TASK REPEAT ELEMENT

const taskRepeat = document.getElementById("taskRepeat");

// TASK SEARCH ELEMENT

const taskSearch = document.getElementById("taskSearch");

// TASK FILTER ELEMENTS

const filterCategory = document.getElementById("filterCategory");
const filterPriority = document.getElementById("filterPriority");
const sortTasks = document.getElementById("sortTasks");
const exportTasksBtn = document.getElementById("exportTasksBtn");
const downloadPDFBtn = document.getElementById("downloadPDFBtn");
const importTasksBtn = document.getElementById("importTasksBtn");
const importTasksInput = document.getElementById("importTasksInput");

// TASK CATEGORY AND PRIORITY

const taskCategory = document.getElementById("taskCategory");
const taskPriority = document.getElementById("taskPriority");

// DARK MODE ELEMENTS

const darkModeBtn = document.getElementById("darkModeBtn");

let darkMode = localStorage.getItem("darkMode") === "true";

// STORE TASKS

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];


// GET LOCAL DATE

function getLocalDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// ADD A NEW TASK

function addTask() {

    const taskText = taskInput.value.trim();

    if (taskText === "") {
        alert("Please enter a task!");
        return;
    }

const task = {
    id: Date.now(),
    text: taskText,
    category: taskCategory.value,
    priority: taskPriority.value,
    dueDate: taskDueDate.value,
    repeat: taskRepeat.value,
    completed: false,
    completedAt: null
};

    tasks.push(task);

    taskInput.value = "";
    taskDueDate.value = "";

    displayTasks();
}


// DISPLAY TASKS

function displayTasks() {

    localStorage.setItem("tasks", JSON.stringify(tasks));

    taskList.innerHTML = "";

    // GET SELECTED FILTERS
    const selectedCategory = filterCategory.value;
    const selectedPriority = filterPriority.value;
    const searchText = taskSearch.value.toLowerCase();

    // FILTER TASKS
    const filteredTasks = tasks.filter(function(task) {

        const categoryMatch =
            selectedCategory === "All" ||
            (task.category || "Other") === selectedCategory;

        const priorityMatch =
            selectedPriority === "All" ||
            (task.priority || "Medium") === selectedPriority;
            const searchMatch =
            task.text.toLowerCase().includes(searchText);


        return categoryMatch && priorityMatch && searchMatch;

    });

    // GET SORTING OPTION
const sortOption = sortTasks.value;

// SORT TASKS
if (sortOption === "dueDate") {

    filteredTasks.sort(function(a, b) {
        return (a.dueDate || "9999-12-31").localeCompare(
            b.dueDate || "9999-12-31"
        );
    });

}

else if (sortOption === "priority") {

    const priorityOrder = {
        High: 1,
        Medium: 2,
        Low: 3
    };

    filteredTasks.sort(function(a, b) {
        return priorityOrder[a.priority || "Medium"] -
               priorityOrder[b.priority || "Medium"];
    });

}

else if (sortOption === "alphabetical") {

    filteredTasks.sort(function(a, b) {
        return a.text.localeCompare(b.text);
    });

}

    // SHOW MESSAGE IF NO TASKS MATCH

if (filteredTasks.length === 0) {

    taskList.innerHTML = "<li>No tasks found. Try changing your filters.</li>";

}

    // DISPLAY FILTERED TASKS
    filteredTasks.forEach(function(task) {

        const li = document.createElement("li");

        li.innerHTML = `
            <span></span>

            <small class="task-due-date">
               Due: ${task.dueDate || "No deadline"}
            </small>

            <small class="task-category">
                ${task.category || "Other"}
            </small>

            <small class="task-priority ${task.priority || "Medium"}">
                ${task.priority || "Medium"} Priority
            </small>

            <button onclick="completeTask(${task.id})">
                ${task.completed ? "Undo" : "Complete"}
            </button>

            <button onclick="editTask(${task.id})">
                Edit
            </button>  

            <button onclick="deleteTask(${task.id})">
                Delete
            </button>
        `;

        li.querySelector("span").textContent = task.text;

        if (task.completed) {
            li.style.textDecoration = "line-through";
            li.style.opacity = "0.5";
        }

        // CHECK IF TASK IS OVERDUE

       const today = getLocalDateKey(new Date());

        if (task.dueDate && task.dueDate < today && !task.completed) {
            li.classList.add("overdue-task");
        }

        taskList.appendChild(li);

    });

    updateSummary();
}



// COMPLETE OR UNDO TASK

function completeTask(id) {

    const task = tasks.find(function(task) {
        return task.id === id;
    });

    if (task) {

        task.completed = !task.completed;

        if (task.completed) {

            task.completedAt = getLocalDateKey(new Date());

            // CREATE NEXT RECURRING TASK

            if (task.repeat && task.repeat !== "None" && task.dueDate) {

                const nextDate = new Date(task.dueDate + "T12:00:00");

                if (task.repeat === "Daily") {
                    nextDate.setDate(nextDate.getDate() + 1);
                }

                else if (task.repeat === "Weekly") {
                    nextDate.setDate(nextDate.getDate() + 7);
                }

                else if (task.repeat === "Monthly") {
                    nextDate.setMonth(nextDate.getMonth() + 1);
                }

                const nextTask = {
                    id: Date.now(),
                    text: task.text,
                    category: task.category,
                    priority: task.priority,
                    dueDate: getLocalDateKey(nextDate),
                    repeat: task.repeat,
                    completed: false,
                    completedAt: null
                };

                tasks.push(nextTask);

            }

        } else {

            task.completedAt = null;

        }

    }

    displayTasks();
}


// EXPORT TASKS

function exportTasks() {

    const data = JSON.stringify(tasks, null, 4);

    const blob = new Blob([data], {
        type: "application/json"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "my-tasks-backup.json";

    link.click();

    URL.revokeObjectURL(url);
}

// DOWNLOAD TASKS AS PDF

function downloadTasksPDF() {

    const printWindow = window.open("", "_blank");

    let taskContent = "";

    tasks.forEach(function(task) {

        taskContent += `
            <tr>
                <td>${task.text}</td>
                <td>${task.category || "Other"}</td>
                <td>${task.priority || "Medium"}</td>
                <td>${task.dueDate || "No deadline"}</td>
                <td>${task.completed ? "Completed" : "Pending"}</td>
            </tr>
        `;

    });

    printWindow.document.write(`
        <html>
        <head>
            <title>My Tasks</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 25px;
                }

                h1 {
                    text-align: center;
                    color: #d63384;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                }

                th, td {
                    border: 1px solid #ccc;
                    padding: 10px;
                    text-align: left;
                }

                th {
                    background: #fce4ec;
                }
            </style>
        </head>
        <body>
            <h1>My Productivity Dashboard</h1>
            <h2>Task List</h2>

            <table>
                <tr>
                    <th>Task</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Due Date</th>
                    <th>Status</th>
                </tr>
                ${taskContent}
            </table>
        </body>
        </html>
    `);

    printWindow.document.close();

    printWindow.onload = function() {
        printWindow.print();
    };

}

// IMPORT TASKS

function importTasks() {

    const file = importTasksInput.files[0];

    if (!file) {
        alert("Please select a backup file.");
        return;
    }

    const reader = new FileReader();

    reader.onload = function(event) {

        try {

            const importedTasks = JSON.parse(event.target.result);

            if (!Array.isArray(importedTasks)) {
                throw new Error("Invalid backup file");
            }

            tasks = importedTasks;

            localStorage.setItem("tasks", JSON.stringify(tasks));

            displayTasks();

            alert("Tasks imported successfully!");

        } catch (error) {

            alert("Invalid backup file.");

        }

    };

    reader.readAsText(file);
}

// DELETE TASK

function deleteTask(id) {

    tasks = tasks.filter(function(task) {
        return task.id !== id;
    });

    displayTasks();
}


// EDIT TASK

function editTask(id) {

    const task = tasks.find(function(task) {
        return task.id === id;
    });

    const newText = prompt("Edit your task:", task.text);

    if (newText === null || newText.trim() === "") {
        return;
    }

    const newCategory = prompt(
        "Enter category (Study, Work, Personal, Other):",
        task.category || "Other"
    );

    if (newCategory === null) {
        return;
    }

    const newPriority = prompt(
        "Enter priority (Low, Medium, High):",
        task.priority || "Medium"
    );

    if (newPriority === null) {
        return;
    }

    const validCategories = ["Study", "Work", "Personal", "Other"];
    const validPriorities = ["Low", "Medium", "High"];

    if (!validCategories.includes(newCategory.trim())) {
        alert("Please enter a valid category.");
        return;
    }

    if (!validPriorities.includes(newPriority.trim())) {
        alert("Please enter a valid priority.");
        return;
    }

    task.text = newText.trim();
    task.category = newCategory.trim();
    task.priority = newPriority.trim();

    displayTasks();

}


// UPDATE DEADLINE SUMMARY

function updateDeadlineSummary() {

    const today = getLocalDateKey(new Date());

    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);

    const nextWeekKey = getLocalDateKey(nextWeek);

    const dueToday = tasks.filter(function(task) {
        return task.dueDate === today && !task.completed;
    });

    const upcoming = tasks.filter(function(task) {
        return task.dueDate > today &&
               task.dueDate <= nextWeekKey &&
               !task.completed;
    });

    const overdue = tasks.filter(function(task) {
        return task.dueDate &&
               task.dueDate < today &&
               !task.completed;
    });

    dueTodayCount.textContent = dueToday.length;
    upcomingCount.textContent = upcoming.length;
    overdueCount.textContent = overdue.length;

}


// UPDATE TASK NOTIFICATIONS

function updateTaskNotifications() {

    const today = getLocalDateKey(new Date());

    const dueToday = tasks.filter(function(task) {
        return task.dueDate === today && !task.completed;
    });

    const overdue = tasks.filter(function(task) {
        return task.dueDate &&
               task.dueDate < today &&
               !task.completed;
    });

    taskNotifications.innerHTML = "";

    if (overdue.length > 0) {
        taskNotifications.innerHTML += `
            <p class="overdue-notification">
                ⚠️ You have ${overdue.length} overdue task(s)!
            </p>
        `;
    }

    if (dueToday.length > 0) {
        taskNotifications.innerHTML += `
            <p class="today-notification">
                📅 You have ${dueToday.length} task(s) due today!
            </p>
        `;
    }

    if (overdue.length === 0 && dueToday.length === 0) {
        taskNotifications.innerHTML = `
            <p class="success-notification">
                🎉 You're all caught up with your deadlines!
            </p>
        `;
    }

}



// UPDATE SUMMARY CARDS

function updateSummary() {

    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    const cards = document.querySelectorAll(".card p");

    cards[0].textContent = total;
    cards[1].textContent = completed;
    cards[2].textContent = pending;

    const progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("progressFill").style.width =
        progress + "%";

    document.getElementById("progressText").textContent =
        progress + "% completed";

    displayDailyGoal();
    displayWeeklyProgress();
    updateAnalytics();
    updateDeadlineSummary();
    updateTaskNotifications();
}


// WEEKLY PRODUCTIVITY CHART

function displayWeeklyProgress() {

    const today = new Date();

    // Find Monday of the current week

    const monday = new Date(today);

    const day = monday.getDay();

    const difference = day === 0 ? -6 : 1 - day;

    monday.setDate(monday.getDate() + difference);

    const days = [
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
        "sunday"
    ];

    const weeklyCounts = [];

    // Count completed tasks for each day

    for (let i = 0; i < 7; i++) {

        const currentDay = new Date(monday);

        currentDay.setDate(monday.getDate() + i);

        const dateKey = getLocalDateKey(currentDay);

        const count = tasks.filter(function(task) {
            return task.completed && task.completedAt === dateKey;
        }).length;

        weeklyCounts.push(count);

    }

    // Find the highest daily count

    const highestCount = Math.max(...weeklyCounts, 1);

    // Update chart bars

    days.forEach(function(day, index) {

        const bar = document.getElementById(day + "Bar");

        const count = weeklyCounts[index];

        const height = (count / highestCount) * 150;

        bar.style.height = height + "px";

        bar.textContent = count > 0 ? count : "";

        bar.style.color = "white";
        bar.style.fontSize = "12px";
        bar.style.textAlign = "center";
        bar.style.paddingTop = "4px";
        bar.style.boxSizing = "border-box";

        bar.title = count + " tasks completed";

    });

}


// BUTTON EVENT

addTaskBtn.addEventListener("click", addTask);


// TASK FILTER EVENTS

filterCategory.addEventListener("change", displayTasks);
filterPriority.addEventListener("change", displayTasks);
sortTasks.addEventListener("change", displayTasks);
taskSearch.addEventListener("input", displayTasks);
exportTasksBtn.addEventListener("click", exportTasks);
downloadPDFBtn.addEventListener("click", downloadTasksPDF);
importTasksBtn.addEventListener("click", function() {
    importTasksInput.click();
});

importTasksInput.addEventListener("change", importTasks);
// ENTER KEY EVENT

taskInput.addEventListener("keypress", function(event) {

    if (event.key === "Enter") {
        addTask();
    }

});


// PERSONALIZED GREETING

function updateGreeting() {

    const hour = new Date().getHours();

    const greeting = document.getElementById("greeting");

    if (hour < 12) {
        greeting.textContent = "Good morning!";
    } else if (hour < 18) {
        greeting.textContent = "Good afternoon!";
    } else {
        greeting.textContent = "Good evening!";
    }
}


// DISPLAY CURRENT DATE

function updateDate() {

    const today = new Date();

    document.getElementById("currentDate").textContent =
        today.toLocaleDateString("en-ZA", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });

}


// RUN GREETING AND DATE

updateGreeting();
updateDate();


// HABIT TRACKER

const habitInput = document.getElementById("habitInput");
const addHabitBtn = document.getElementById("addHabitBtn");
const habitList = document.getElementById("habitList");


// LOAD SAVED HABITS

let habits = JSON.parse(localStorage.getItem("habits")) || [];


// DISPLAY HABITS

function displayHabits() {

    habitList.innerHTML = "";

    habits.forEach(function(habit, index) {

        const div = document.createElement("div");

        div.className = "habit";

        div.innerHTML = `
            <label>
                <input
                    type="checkbox"
                    ${habit.completed ? "checked" : ""}
                    onchange="toggleHabit(${index})"
                >
                <span>${habit.name}</span>
            </label>

            <button onclick="deleteHabit(${index})">
                Delete
            </button>
        `;

        habitList.appendChild(div);

    });

    localStorage.setItem("habits", JSON.stringify(habits));

}


// ADD HABIT

function addHabit() {

    const habitName = habitInput.value.trim();

    if (habitName === "") {
        alert("Please enter a habit!");
        return;
    }

    habits.push({
        name: habitName,
        completed: false
    });

    habitInput.value = "";

    displayHabits();

}


// COMPLETE HABIT

function toggleHabit(index) {

    habits[index].completed = !habits[index].completed;

    displayHabits();

}


// DELETE HABIT

function deleteHabit(index) {

    habits.splice(index, 1);

    displayHabits();

}


// DAILY GOAL ELEMENTS

const dailyGoalInput = document.getElementById("dailyGoalInput");
const setGoalBtn = document.getElementById("setGoalBtn");
const dailyGoalText = document.getElementById("dailyGoalText");


// LOAD SAVED DAILY GOAL

let dailyGoal = Number(localStorage.getItem("dailyGoal")) || 0;


// DISPLAY DAILY GOAL

function displayDailyGoal() {

    if (dailyGoal > 0) {

        dailyGoalText.textContent =
            `Your daily goal is to complete ${dailyGoal} tasks.`;

        const completedTasks = tasks.filter(function(task) {
            return task.completed;
        }).length;

        const percentage = Math.min(
            (completedTasks / dailyGoal) * 100,
            100
        );

        document.getElementById("goalProgressFill").style.width =
            percentage + "%";

        document.getElementById("goalProgressText").textContent =
            `${completedTasks} / ${dailyGoal} tasks completed (${Math.round(percentage)}%)`;

    } else {

        dailyGoalText.textContent =
            "Your daily goal has not been set yet.";

        document.getElementById("goalProgressFill").style.width = "0%";

        document.getElementById("goalProgressText").textContent =
            "0% completed";
    }
}


// SET DAILY GOAL

setGoalBtn.addEventListener("click", function() {

    const goal = Number(dailyGoalInput.value);

    if (goal <= 0 || !Number.isInteger(goal)) {
        alert("Please enter a whole number greater than 0.");
        return;
    }

    dailyGoal = goal;

    localStorage.setItem("dailyGoal", dailyGoal);

    displayDailyGoal();

    dailyGoalInput.value = "";

});


// HABIT BUTTON EVENT

addHabitBtn.addEventListener("click", addHabit);


// HABIT ENTER KEY EVENT

habitInput.addEventListener("keypress", function(event) {

    if (event.key === "Enter") {
        addHabit();
    }

});


// DISPLAY SAVED DATA WHEN PAGE LOADS

displayHabits();
displayDailyGoal();

// CALENDAR ELEMENTS

const calendarGrid = document.getElementById("calendarGrid");
const monthYear = document.getElementById("monthYear");
const prevMonthBtn = document.getElementById("prevMonth");
const nextMonthBtn = document.getElementById("nextMonth");
// TASK PLANNER ELEMENTS

const scheduledTaskInput =
    document.getElementById("scheduledTaskInput");

const addScheduledTaskBtn =
    document.getElementById("addScheduledTaskBtn");

const scheduledTaskList =
    document.getElementById("scheduledTaskList");

const selectedDateTitle =
    document.getElementById("selectedDateTitle");


// STORE SCHEDULED TASKS

let scheduledTasks =
    JSON.parse(localStorage.getItem("scheduledTasks")) || [];
// ANALYTICS ELEMENTS

const analyticsTotal = document.getElementById("analyticsTotal");
const analyticsCompleted = document.getElementById("analyticsCompleted");
const analyticsRate = document.getElementById("analyticsRate");
const analyticsScheduled = document.getElementById("analyticsScheduled");
const mostProductiveDay = document.getElementById("mostProductiveDay");


// UPDATE ANALYTICS

function updateAnalytics() {

    const totalTasks = tasks.length + scheduledTasks.length;

    const completedGeneralTasks = tasks.filter(task => task.completed).length;

    const completedScheduledTasks = scheduledTasks.filter(task => task.completed).length;

    const completedTasks = completedGeneralTasks + completedScheduledTasks;

    const completionRate = totalTasks === 0
        ? 0
        : Math.round((completedTasks / totalTasks) * 100);

    analyticsTotal.textContent = totalTasks;
    analyticsCompleted.textContent = completedTasks;
    analyticsRate.textContent = completionRate + "%";
    analyticsScheduled.textContent = scheduledTasks.length;


    // FIND MOST PRODUCTIVE DAY

    const dailyCounts = {};

    tasks.forEach(task => {

        if (task.completed && task.completedAt) {

            const day = new Date(task.completedAt + "T12:00:00")
                .toLocaleDateString("en-US", { weekday: "long" });

            dailyCounts[day] = (dailyCounts[day] || 0) + 1;

        }

    });

    scheduledTasks.forEach(task => {

        if (task.completed && task.completedAt) {

            const day = new Date(task.completedAt + "T12:00:00")
                .toLocaleDateString("en-US", { weekday: "long" });

            dailyCounts[day] = (dailyCounts[day] || 0) + 1;

        }

    });

    const days = Object.keys(dailyCounts);

    if (days.length === 0) {

        mostProductiveDay.textContent = "No data available yet.";

    } else {

        const bestDay = days.reduce((a, b) =>
            dailyCounts[a] >= dailyCounts[b] ? a : b
        );

        mostProductiveDay.textContent =
            bestDay + " (" + dailyCounts[bestDay] + " completed tasks)";

    }

}

// SELECT TODAY BY DEFAULT

let selectedDate = getLocalDateKey(new Date());


// CURRENT MONTH AND YEAR

let currentDate = new Date();

let currentMonth = currentDate.getMonth();
let currentYear = currentDate.getFullYear();


// DISPLAY CALENDAR

function displayCalendar() {

    calendarGrid.innerHTML = "";

    const monthNames = [
        "January", "February", "March",
        "April", "May", "June",
        "July", "August", "September",
        "October", "November", "December"
    ];

    monthYear.textContent =
        `${monthNames[currentMonth]} ${currentYear}`;

    const weekdays = [
        "Sun", "Mon", "Tue", "Wed",
        "Thu", "Fri", "Sat"
    ];

    weekdays.forEach(function(day) {

        const dayElement = document.createElement("div");

        dayElement.className = "calendar-weekday";

        dayElement.textContent = day;

        calendarGrid.appendChild(dayElement);

    });

    const firstDay = new Date(
        currentYear,
        currentMonth,
        1
    ).getDay();

    const daysInMonth = new Date(
        currentYear,
        currentMonth + 1,
        0
    ).getDate();

    // EMPTY SPACES BEFORE FIRST DAY

    for (let i = 0; i < firstDay; i++) {

        const emptyDay = document.createElement("div");

        calendarGrid.appendChild(emptyDay);

    }

    // ADD CALENDAR DATES

    for (let day = 1; day <= daysInMonth; day++) {

        const dayElement = document.createElement("div");

        dayElement.className = "calendar-day";

        dayElement.textContent = day;

        const today = new Date();

        if (
            day === today.getDate() &&
            currentMonth === today.getMonth() &&
            currentYear === today.getFullYear()
        ) {

            dayElement.classList.add("today");

        }

        dayElement.addEventListener("click", function() {

    selectedDate = getLocalDateKey(
        new Date(currentYear, currentMonth, day)
    );

    displaySelectedDateTasks();

});

        calendarGrid.appendChild(dayElement);

    }

}


// PREVIOUS MONTH

prevMonthBtn.addEventListener("click", function() {

    currentMonth--;

    if (currentMonth < 0) {

        currentMonth = 11;

        currentYear--;

    }

    displayCalendar();

});


// NEXT MONTH

nextMonthBtn.addEventListener("click", function() {

    currentMonth++;

    if (currentMonth > 11) {

        currentMonth = 0;

        currentYear++;

    }

    displayCalendar();

});


// SHOW CALENDAR WHEN PAGE LOADS

displayCalendar();

// DISPLAY TASKS FOR SELECTED DATE

function displaySelectedDateTasks() {

    selectedDateTitle.textContent =
        "Tasks for " + new Date(
            selectedDate + "T12:00:00"
        ).toLocaleDateString("en-ZA", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    scheduledTaskList.innerHTML = "";

    const filteredTasks = scheduledTasks.filter(function(task) {
        return task.date === selectedDate;
    });

    filteredTasks.forEach(function(task) {

        const li = document.createElement("li");

        const label = document.createElement("label");
        const checkbox = document.createElement("input");
        const span = document.createElement("span");
        const deleteBtn = document.createElement("button");

        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        span.textContent = " " + task.text;

        span.style.textDecoration =
            task.completed ? "line-through" : "none";

       checkbox.addEventListener("change", function() {

    task.completed = checkbox.checked;

    if (task.completed) {
        task.completedAt = getLocalDateKey(new Date());
    } else {
        task.completedAt = null;
    }

    saveScheduledTasks();
    displaySelectedDateTasks();
    updateAnalytics();

});

       deleteBtn.addEventListener("click", function() {
    scheduledTasks = scheduledTasks.filter(function(item) {
        return item.id !== task.id;
    });

    saveScheduledTasks();
    displaySelectedDateTasks();
    updateAnalytics();
});

        label.appendChild(checkbox);
        label.appendChild(span);

        li.appendChild(label);
        li.appendChild(deleteBtn);

        scheduledTaskList.appendChild(li);

    });

}


// SAVE SCHEDULED TASKS

function saveScheduledTasks() {

    localStorage.setItem(
        "scheduledTasks",
        JSON.stringify(scheduledTasks)
    );

}


// ADD SCHEDULED TASK

addScheduledTaskBtn.addEventListener("click", function() {

    const taskText = scheduledTaskInput.value.trim();

    if (taskText === "") {
        alert("Please enter a task!");
        return;
    }

    scheduledTasks.push({
        id: Date.now(),
        text: taskText,
        date: selectedDate,
        completed: false
    });

    scheduledTaskInput.value = "";

    saveScheduledTasks();

    displaySelectedDateTasks();
    updateAnalytics();

});


// LOAD TODAY'S TASKS

displaySelectedDateTasks();
displayTasks();

// SCROLL TO TOP BUTTON

const topButton = document.createElement("button");

topButton.textContent = "↑";
topButton.id = "topButton";

document.body.appendChild(topButton);

// SHOW BUTTON WHEN SCROLLING DOWN

window.addEventListener("scroll", function() {

    if (window.scrollY > 300) {
        topButton.style.display = "block";
    } else {
        topButton.style.display = "none";
    }

});

// SCROLL TO TOP WHEN CLICKED

topButton.addEventListener("click", function() {

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});

// SIDEBAR TOGGLE

const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebarToggle");

// SHOW OR HIDE SIDEBAR

sidebarToggle.addEventListener("click", function() {

    sidebar.classList.toggle("show");

    if (sidebar.classList.contains("show")) {
        sidebarToggle.textContent = "×";
    } else {
        sidebarToggle.textContent = "☰";
    }

});

// HIDE SIDEBAR WHEN SCROLLING

window.addEventListener("scroll", function() {

    sidebar.classList.remove("show");
    sidebarToggle.textContent = "☰";

});

// HIDE SIDEBAR AFTER CLICKING A NAVIGATION LINK

sidebar.querySelectorAll("nav a").forEach(function(link) {

    link.addEventListener("click", function() {
        sidebar.classList.remove("show");
        sidebarToggle.textContent = "☰";
    });

});

// THEME CUSTOMIZER

const themeToggle = document.getElementById("themeToggle");
const themePanel = document.getElementById("themePanel");
const themeOptions = document.querySelectorAll(".themeOption");

const themes = {
    pink: {
        primary: "#e8a1b5",
        secondary: "#d77f9a",
        background: "#fff0f5"
    },

    purple: {
        primary: "#b39ddb",
        secondary: "#9575cd",
        background: "#f3e5f5"
    },

    blue: {
        primary: "#90caf9",
        secondary: "#64b5f6",
        background: "#e3f2fd"
    },

    green: {
        primary: "#a5d6a7",
        secondary: "#81c784",
        background: "#e8f5e9"
    },

    dark: {
        primary: "#424242",
        secondary: "#616161",
        background: "#212121"
    }
};


// APPLY THEME

function applyTheme(themeName) {

    const theme = themes[themeName] || themes.pink;

    document.documentElement.style.setProperty(
        "--primary-color", theme.primary
    );

    document.documentElement.style.setProperty(
        "--secondary-color", theme.secondary
    );

    document.documentElement.style.setProperty(
        "--background-color", theme.background
    );

    darkMode = themeName === "dark";

    localStorage.setItem("darkMode", darkMode);

    document.body.classList.toggle("dark-mode", darkMode);

    darkModeBtn.textContent = darkMode
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";

    if (themeName !== "dark") {
        localStorage.setItem("lastLightTheme", themeName);
    }

    localStorage.setItem("selectedTheme", themeName);
}


// OPEN THEME PANEL

themeToggle.addEventListener("click", function() {
    themePanel.classList.toggle("show");
});


// SELECT COLOUR THEME

themeOptions.forEach(function(button) {

    button.addEventListener("click", function() {

        const selectedTheme = button.dataset.theme;

        applyTheme(selectedTheme);

        themePanel.classList.remove("show");

    });

});



// DARK MODE BUTTON

darkModeBtn.addEventListener("click", function() {

    if (darkMode) {

        const previousTheme =
            localStorage.getItem("lastLightTheme") || "pink";

        applyTheme(previousTheme);

    } else {

        applyTheme("dark");

    }

});

// LOAD SAVED THEME

const savedTheme =
    localStorage.getItem("selectedTheme") ||
    (darkMode ? "dark" : "pink");

applyTheme(savedTheme);