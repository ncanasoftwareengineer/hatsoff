/*
===========================================
Planner View
Part 1
===========================================
*/

import { TaskEditor }
from "../components/task-editor.js";

import { TaskList }
from "../components/task-list.js";

import { AiModal }
from "../components/ai-modal.js";
import { showDeleteConfirmation } from "../components/confirmation-modal.js";

import {
    Pomodoro,
    mountPomodoro
}
from "../components/planner/pomodoro.js";

import {
    mygenerateStudyPlan
}
from "../services/groq-service.js";

import {

    syncTasks,

subscribeToTasks,
    getTasks,

    getTaskById,

    getTaskStats,

    createTask,

    updateTask,

    toggleComplete,

    deleteTask,

    getUpcomingTasks

}
from "../modules/task-store.js";

import {

    createNote

}
from "../modules/notes-store.js";

/*
===========================================
PLANNER REFRESH
===========================================
*/

let plannerSubscribed = false;

export async function refreshPlanner(){

    const view =

    document.getElementById("view");

    if(!view || window.location.hash !== "#planner"){

        return;

    }

    const plannerHtml =

    await Planner();

    if (window.location.hash !== "#planner") {
        return;
    }

    view.innerHTML = plannerHtml;
    bindEvents();
    mountPomodoro();

}
/*
===========================================
LOAD CLOUD TASKS FIRST
===========================================
*/

export async function Planner(){

    await syncTasks();
if(!plannerSubscribed){

    subscribeToTasks(

        refreshPlanner

    );

    plannerSubscribed = true;

}
    const tasks =
    getTasks();

    const upcomingTasks =
    getUpcomingTasks();

    const stats =
    getTaskStats();

    return `

<section class="p-6 lg:p-8">

<h1 class="
text-5xl
font-black
mb-6
">

📅 Planner

</h1>

<div class="
grid
md:grid-cols-4
gap-4
mb-8
">

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-5
shadow-xl
">

<div class="text-sm text-slate-500">

Total Tasks

</div>

<div class="
text-4xl
font-black
mt-2
">

${stats.totalTasks}

</div>

</div>

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-5
shadow-xl
">

<div class="text-sm text-slate-500">

Completed

</div>

<div class="
text-4xl
font-black
mt-2
">

${stats.completedTasks}

</div>

</div>

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-5
shadow-xl
">

<div class="text-sm text-slate-500">

Pending

</div>

<div class="
text-4xl
font-black
mt-2
">

${stats.pendingTasks}

</div>

</div>

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-5
shadow-xl
">

<div class="text-sm text-slate-500">

High Priority

</div>

<div class="
text-4xl
font-black
mt-2
">

${stats.highPriority}

</div>

</div>

</div>

<div class="
grid
xl:grid-cols-3
gap-8
">

<div class="
xl:col-span-2
space-y-8
">

${Pomodoro()}

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-5
shadow-xl
">

<input

id="taskSearch"

placeholder="🔍 Search tasks..."

class="
w-full
p-4
rounded-xl
bg-slate-100
dark:bg-slate-800
focus:outline-none
focus:ring-2
focus:ring-indigo-500
"

/>

</div>

<div class="
flex
flex-wrap
gap-2
">

<button
class="
task-filter
px-4
py-2
rounded-xl
bg-indigo-500
text-white
"
data-filter="all">

All

</button>

<button
class="
task-filter
px-4
py-2
rounded-xl
bg-white
dark:bg-slate-900
"
data-filter="pending">

Pending

</button>

<button
class="
task-filter
px-4
py-2
rounded-xl
bg-white
dark:bg-slate-900
"
data-filter="completed">

Completed

</button>

<button
class="
task-filter
px-4
py-2
rounded-xl
bg-white
dark:bg-slate-900
"
data-filter="high">

High Priority

</button>

</div>

<div class="mb-6">

<button

id="generateStudyPlanBtn"

class="
px-5
py-3
rounded-xl
bg-indigo-500
text-white
font-medium
hover:scale-105
transition-all
">

🤖 Generate AI Study Plan

</button>

</div>

${TaskList(tasks)}
<!-- RIGHT SIDE -->

<div>

<div
class="
bg-white
dark:bg-slate-900
rounded-3xl
p-6
shadow-xl
mb-6
">

<h3
class="
text-xl
font-bold
mb-4
">

📅 Upcoming Tasks

</h3>

${
upcomingTasks.length

?

upcomingTasks.map(task=>`

<div
class="
mb-3
p-3
rounded-xl
bg-slate-100
dark:bg-slate-800
">

<div class="font-medium">

${task.title}

</div>

<div
class="
text-xs
text-slate-500
mt-1
">

${task.dueDate}

</div>

</div>

`).join("")

:

`

<p class="text-slate-500">

No upcoming tasks.

</p>

`

}

</div>

${TaskEditor()}

</div>

</div>

</section>

${AiModal()}

`;

}

/*
===========================================
EVENTS
===========================================
*/

function positionTaskEditor() {
    const titleInput = document.getElementById("taskTitle");
    if (!titleInput) {
        return;
    }

    const rect = titleInput.getBoundingClientRect();
    const headerBottom = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
    if (rect.top < headerBottom || rect.bottom > window.innerHeight) {
        titleInput.scrollIntoView({ behavior: "smooth", block: "center" });
    }
}

function bindEvents() {
    const saveTaskBtn = document.getElementById("saveTaskBtn");
    if (saveTaskBtn) {
        saveTaskBtn.onclick = async () => {
            try {
                const id = document.getElementById("editingTaskId").value;
                const title = document.getElementById("taskTitle").value.trim();
                const subject = document.getElementById("taskSubject").value.trim();
                const priority = document.getElementById("taskPriority").value;
                const dueDate = document.getElementById("taskDueDate").value;

                if (!title) {
                    alert("Please enter a task title.");
                    return;
                }

                saveTaskBtn.disabled = true;

                let saveResult;
                if (id) {
                    saveResult = await updateTask(Number(id), { title, subject, priority, dueDate });
                } else {
                    saveResult = await createTask({ title, subject, priority, dueDate });
                }

                if (saveResult?.cloudSyncError) {
                    await refreshPlanner();
                    if (window.location.hash === "#planner") {
                        document.getElementById("editingTaskId").value = id;
                        document.getElementById("taskTitle").value = title;
                        document.getElementById("taskSubject").value = subject;
                        document.getElementById("taskPriority").value = priority;
                        document.getElementById("taskDueDate").value = dueDate;
                        alert("Task change could not be saved to your account. Your entries are restored so you can retry.");
                    }
                    return;
                }

                await refreshPlanner();
            } catch (error) {
                console.error("Save Task Error:", error);
                alert("Failed to save task.");
            } finally {
                saveTaskBtn.disabled = false;
            }
        };
    }

    document.querySelectorAll("[data-complete]").forEach((btn) => {
        btn.onclick = async () => {
            try {
                const result = await toggleComplete(Number(btn.dataset.complete));
                await refreshPlanner();
                if (result?.cloudSyncError && window.location.hash === "#planner") {
                    alert("Task status changed on this device, but cloud sync failed.");
                }
            } catch (error) {
                console.error("Task completion update failed:", error);
                await refreshPlanner();
                if (window.location.hash === "#planner") {
                    alert("Task status changed locally, but cloud sync failed.");
                }
            }
        };
    });

    document.querySelectorAll("[data-delete-task]").forEach((btn) => {
        btn.onclick = async () => {
            let deletePromise;
            const confirmed = await showDeleteConfirmation({
                title: "Delete Item?",
                message: "This action cannot be undone. Are you sure you want to continue?",
                onConfirm: () => {
                    deletePromise = deleteTask(Number(btn.dataset.deleteTask));
                    return deletePromise;
                },
            });

            if (!confirmed) {
                return;
            }

            await refreshPlanner();
            try {
                const result = await deletePromise;
                if (result?.cloudSyncError && window.location.hash === "#planner") {
                    alert("Task deleted on this device, but cloud deletion failed. It may reappear after syncing.");
                }
            } catch (error) {
                console.error("Task deletion failed:", error);
                if (window.location.hash === "#planner") {
                    alert("Task deleted locally, but cloud deletion failed.");
                }
            }
        };
    });

    document.querySelectorAll("[data-edit-task]").forEach((btn) => {
        btn.onclick = () => {
            const task = getTaskById(Number(btn.dataset.editTask));
            if (!task) {
                return;
            }

            document.getElementById("editingTaskId").value = task.id;
            document.getElementById("taskTitle").value = task.title;
            document.getElementById("taskSubject").value = task.subject;
            document.getElementById("taskPriority").value = task.priority;
            document.getElementById("taskDueDate").value = task.dueDate;

            positionTaskEditor();
        };
    });

    const taskSearch = document.getElementById("taskSearch");
    if (taskSearch) {
        taskSearch.addEventListener("input", () => {
            const term = taskSearch.value.toLowerCase();
            document.querySelectorAll("[data-task-card]").forEach((card) => {
                card.style.display = card.innerText.toLowerCase().includes(term) ? "block" : "none";
            });
        });
    }

    document.querySelectorAll(".task-filter").forEach((btn) => {
        btn.onclick = () => {
            document.querySelectorAll(".task-filter").forEach((filter) => {
                filter.classList.remove("bg-indigo-500", "text-white");
            });
            btn.classList.add("bg-indigo-500", "text-white");
            const mode = btn.dataset.filter;

            document.querySelectorAll("[data-task-card]").forEach((card) => {
                if (mode === "all") {
                    card.style.display = "block";
                    return;
                }
                if (mode === "completed") {
                    card.style.display = card.dataset.completed === "true" ? "block" : "none";
                    return;
                }
                if (mode === "pending") {
                    card.style.display = card.dataset.completed === "false" ? "block" : "none";
                    return;
                }
                if (mode === "high") {
                    card.style.display = card.dataset.priority === "High" ? "block" : "none";
                }
            });
        };
    });

    const studyPlanBtn = document.getElementById("generateStudyPlanBtn");
    if (studyPlanBtn) {
        studyPlanBtn.onclick = async () => {
            const tasks = getTasks();
            if (!tasks.length) {
                alert("Create some tasks first.");
                return;
            }

            const modal = document.getElementById("aiModal");
            const modalTitle = document.getElementById("aiModalTitle");
            const modalContent = document.getElementById("aiModalContent");

            modal?.classList.remove("hidden");
            if (modalTitle) modalTitle.textContent = "🗓 AI Study Plan";
            if (modalContent) modalContent.textContent = "GoNotB Ai Generating";

            const combinedContent = tasks
                .map((task) => `\n${task.title}\nSubject: ${task.subject}\nPriority: ${task.priority}\nDue Date: ${task.dueDate}\n`)
                .join("\n");

            studyPlanBtn.disabled = true;
            studyPlanBtn.textContent = "GoNotB Ai Generating";

            try {
                const result = await mygenerateStudyPlan("Study Planner", combinedContent);
                if (modalContent) modalContent.textContent = result;
            } catch (error) {
                console.error(error);
                if (modalContent) modalContent.textContent = "Failed to generate study plan.";
            } finally {
                studyPlanBtn.disabled = false;
                studyPlanBtn.textContent = "🤖 Generate AI Study Plan";
            }
        };
    }

    const aiModal = document.getElementById("aiModal");
    const aiModalTitle = document.getElementById("aiModalTitle");
    const aiModalContent = document.getElementById("aiModalContent");
    const closeAiModal = document.getElementById("closeAiModal");
    const copyAiResult = document.getElementById("copyAiResult");
    const saveAiResult = document.getElementById("saveAiResult");

    if (closeAiModal) {
        closeAiModal.onclick = () => {
            aiModal?.classList.add("hidden");
        };
    }

    if (copyAiResult) {
        copyAiResult.onclick = async (event) => {
            event?.preventDefault();
            event?.stopPropagation();
            const text = aiModalContent?.textContent;
            if (!text || text === "GoNotB Ai Generating") {
                return;
            }

            try {
                await navigator.clipboard.writeText(text);
                copyAiResult.textContent = "✅ Copied";
                setTimeout(() => {
                    copyAiResult.textContent = "📋 Copy";
                }, 2000);
            } catch (error) {
                console.error(error);
                alert("Failed to copy.");
            }
        };
    }

    if (saveAiResult) {
        saveAiResult.onclick = async (event) => {
            event?.preventDefault();
            event?.stopPropagation();
            const content = aiModalContent?.textContent;
            if (!content || content === "GoNotB Ai Generating") {
                return;
            }

            try {
                await createNote({
                    title: aiModalTitle?.textContent || "AI Study Plan",
                    content,
                    tag: "AI Study Plan",
                });
                saveAiResult.textContent = "✅ Saved";
            } catch (err) {
                console.error("Planner: save failed", err);
                saveAiResult.textContent = "Failed";
                alert("Failed to save study plan. See console.");
            }

            setTimeout(() => {
                saveAiResult.textContent = "💾 Save As Note";
            }, 2000);
        };
    }
}

export function mount() {
    bindEvents();
    mountPomodoro();
}

/*
===========================================
TOGGLE COMPLETE
===========================================
*/

document

.querySelectorAll(
"[data-complete]"
)

.forEach(btn=>{

btn.onclick = async ()=>{

await toggleComplete(

Number(
btn.dataset.complete
)

);

await refreshPlanner();

};

});

/*
===========================================
DELETE TASK
===========================================
*/

document

.querySelectorAll(
"[data-delete-task]"
)

.forEach(btn=>{

btn.onclick = async ()=>{

const confirmed = await showDeleteConfirmation({
  title: "Delete Item?",
  message: "This action cannot be undone. Are you sure you want to continue?",
  onConfirm: () => deleteTask(Number(btn.dataset.deleteTask))
});

if (!confirmed) {
  return;
}

await refreshPlanner();

};

});

/*
===========================================
EDIT TASK
===========================================
*/

document

.querySelectorAll(
"[data-edit-task]"
)

.forEach(btn=>{

btn.onclick = ()=>{

const task =
getTaskById(

Number(
btn.dataset.editTask
)

);

if(!task){

return;

}

document.getElementById(
"editingTaskId"
).value =
task.id;

document.getElementById(
"taskTitle"
).value =
task.title;

document.getElementById(
"taskSubject"
).value =
task.subject;

document.getElementById(
"taskPriority"
).value =
task.priority;

document.getElementById(
"taskDueDate"
).value =
task.dueDate;

positionTaskEditor();

};

});
/*
===========================================
SEARCH TASKS
===========================================
*/

const taskSearch =
document.getElementById(
"taskSearch"
);

if(taskSearch){

taskSearch.addEventListener(
"input",
()=>{

const term =
taskSearch.value
.toLowerCase();

document
.querySelectorAll(
"[data-task-card]"
)
.forEach(card=>{

card.style.display =

card.innerText
.toLowerCase()
.includes(term)

?

"block"

:

"none";

});

});

}

/*
===========================================
TASK FILTERS
===========================================
*/

document

.querySelectorAll(
".task-filter"
)

.forEach(btn=>{

btn.onclick=()=>{

document

.querySelectorAll(
".task-filter"
)

.forEach(filter=>{

filter.classList.remove(

"bg-indigo-500",

"text-white"

);

});

btn.classList.add(

"bg-indigo-500",

"text-white"

);

const mode =
btn.dataset.filter;

document

.querySelectorAll(
"[data-task-card]"
)

.forEach(card=>{

if(mode==="all"){

card.style.display="block";

return;

}

if(mode==="completed"){

card.style.display =

card.dataset.completed==="true"

?

"block"

:

"none";

return;

}

if(mode==="pending"){

card.style.display =

card.dataset.completed==="false"

?

"block"

:

"none";

return;

}

if(mode==="high"){

card.style.display =

card.dataset.priority==="High"

?

"block"

:

"none";

}

});

};

});

/*
===========================================
AI STUDY PLAN
===========================================
*/

const studyPlanBtn =
document.getElementById(
"generateStudyPlanBtn"
);

if(studyPlanBtn){

studyPlanBtn.onclick =
async()=>{

const tasks =
getTasks();

if(!tasks.length){

alert(
"Create some tasks first."
);

return;

}

const modal =
document.getElementById(
"aiModal"
);

const modalTitle =
document.getElementById(
"aiModalTitle"
);

const modalContent =
document.getElementById(
"aiModalContent"
);

modal.classList.remove(
"hidden"
);

modalTitle.textContent =
"🗓 AI Study Plan";

modalContent.textContent =
"GoNotB Ai Generating";

const combinedContent =

tasks.map(task=>`

${task.title}

Subject: ${task.subject}

Priority: ${task.priority}

Due Date: ${task.dueDate}

`).join("\n");

studyPlanBtn.disabled=true;

studyPlanBtn.textContent=
"GoNotB Ai Generating";

try{

const result =
await mygenerateStudyPlan(

"Study Planner",

combinedContent

);

modalContent.textContent =
result;

}catch(error){

console.error(error);

modalContent.textContent =
"Failed to generate study plan.";

}

studyPlanBtn.disabled=false;

studyPlanBtn.textContent=
"🤖 Generate AI Study Plan";

};

}

/*
===========================================
AI MODAL
===========================================
*/

const aiModal =
document.getElementById(
"aiModal"
);

const aiModalTitle =
document.getElementById(
"aiModalTitle"
);

const aiModalContent =
document.getElementById(
"aiModalContent"
);

const closeAiModal =
document.getElementById(
"closeAiModal"
);

const copyAiResult =
document.getElementById(
"copyAiResult"
);

const saveAiResult =
document.getElementById(
"saveAiResult"
);

/*
CLOSE MODAL
*/

if(closeAiModal){

closeAiModal.onclick=()=>{

aiModal.classList.add(
"hidden"
);

};

}

/*
COPY RESULT
*/

if(copyAiResult){

copyAiResult.onclick=async(event)=>{

if(event && event.preventDefault){
  event.preventDefault();
}
if(event && event.stopPropagation){
  event.stopPropagation();
}

const text =
aiModalContent.textContent;

if(
!text ||
text==="GoNotB Ai Generating"
){

return;

}

try{

await navigator.clipboard.writeText(
text
);

copyAiResult.textContent =
"✅ Copied";

setTimeout(()=>{

copyAiResult.textContent =
"📋 Copy";

},2000);

}catch(error){

console.error(error);

alert(
"Failed to copy."
);

}

};

}

/*
SAVE RESULT
*/

if(saveAiResult){

saveAiResult.onclick=async (event)=>{

if(event && event.preventDefault){
  event.preventDefault();
}
if(event && event.stopPropagation){
  event.stopPropagation();
}

const content =
aiModalContent.textContent;

if(
!content ||
content==="GoNotB Ai Generating"
){

return;

}

        try {
            console.log("Planner: saving AI study plan", { title: aiModalTitle.textContent, content });
            await createNote({ title: aiModalTitle.textContent, content, tag: "AI Study Plan" });
            saveAiResult.textContent = "✅ Saved";
            console.log("Planner: save successful");
        } catch (err) {
            console.error("Planner: save failed", err);
            saveAiResult.textContent = "Failed";
            alert("Failed to save study plan. See console.");
        }

setTimeout(()=>{

saveAiResult.textContent =
"💾 Save As Note";

},2000);

};

}

