import { Heatmap } from "../components/heatmap.js";

import {
syncNotes,
getNotes,
getRecentNotes
}
from "../modules/notes-store.js";

import {
syncFlashcards,
getFlashcards
}
from "../modules/flashcard-store.js";

function getDisplayNameFromEmail(email) {
  if (!email || typeof email !== "string") {
    return "Student";
  }

  const local = email.split("@")[0] || "";
  const base = local.match(/^[^\d]+/)?.[0] || local;
  const parts = base.split(/[._]+/).filter(Boolean);

  if (parts.length === 0) {
    return base || "Student";
  }

  return parts
    .map((part) =>
      part
        .toLowerCase()
        .replace(/^[a-z]/, (char) => char.toUpperCase())
    )
    .join(" ");
}

import {
syncTasks,
getTaskStats,
getUpcomingTasks
}
from "../modules/task-store.js";

import {
getStudyStreak
}
from "../modules/streak-store.js";

export async function Dashboard(){

await Promise.all([
  syncNotes(),
  syncFlashcards(),
  syncTasks()
]);

const notes =
getNotes();

const flashcards =
getFlashcards();

const taskStats =
getTaskStats();

const streak =
getStudyStreak();

const upcomingTasks =
getUpcomingTasks(3);

const recentNotes =
getRecentNotes(3);

const recentNotesHtml =

recentNotes.map(note => `

<div class="
p-3
rounded-xl
bg-slate-100
dark:bg-slate-800
mb-3
">

<div class="font-medium break-words">
${note.title}
</div>

<div class="
text-xs
text-slate-500
mt-1
break-words
">
${note.tag}
</div>

</div>

`).join("");

const upcomingTasksHtml =

upcomingTasks.map(task => `

<div class="
p-3
rounded-xl
bg-slate-100
dark:bg-slate-800
mb-3
">

<div class="font-medium break-words">
${task.title}
</div>

<div class="
text-xs
text-slate-500
mt-1
break-words
">
${task.dueDate}
</div>

</div>

`).join("");

const productivityScore =

Math.min(

100,

Math.round(

(notes.length * 2) +
(flashcards.length * 3) +
(taskStats.completedTasks * 5)

)

);

const userEmail = localStorage.getItem("gonotb_user_email") || "";
const userName = getDisplayNameFromEmail(userEmail);

  return `

<section class="p-8">

<div class="mb-6 flex flex-col gap-4 rounded-[1.5rem] border border-emerald-200/70 bg-emerald-50/90 p-5 shadow-sm dark:border-emerald-900/50 dark:bg-emerald-950/30 md:flex-row md:items-center md:justify-between">
  <div>
    <p class="text-sm font-semibold uppercase tracking-[0.25em] text-emerald-600 dark:text-emerald-300">Need help?</p>
    <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">Reach support instantly through WhatsApp for questions and quick assistance.</p>
  </div>
  <a href="https://wa.me/254102498745" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-2 rounded-full border-0 bg-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2">
    <span aria-hidden="true">💬</span>
    Contact support via WhatsApp
  </a>
</div>

<div class="mb-10">

<h1 class="
text-5xl
font-black
">
Welcome back, <span id="dashboardUserName">${userName}</span> 👋
</h1>

<p class="
mt-3
text-lg
text-slate-500
dark:text-slate-400
">
Your next achievement is waiting.
</p>

</div>

<div class="
grid
grid-cols-1
md:grid-cols-4
gap-6
">

<div class="
bg-gradient-to-br
from-indigo-500
to-purple-600
text-white
rounded-3xl
p-7
shadow-xl
break-words
">

<p class="break-words">📝 Notes</p>

<h2 class="
text-4xl
font-black
mt-3
break-words
">
${notes.length}
</h2>

<p class="mt-3 break-words">
Total Notes Created
</p>

</div>

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-7
shadow-xl
break-words
">

<p class="text-slate-500 break-words">
🎴 Flashcards
</p>

<h2 class="
text-4xl
font-black
mt-3
break-words
">
${flashcards.length}
</h2>

<p class="mt-2 break-words">
Study Cards
</p>

</div>

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-7
shadow-xl
break-words
">

<p class="text-slate-500 break-words">
🔥 Streak
</p>

<h2 class="
text-4xl
font-black
mt-3
break-words
">
${streak}
</h2>

<p class="break-words">Days</p>

</div>

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-7
shadow-xl
break-words
">

<p class="text-slate-500 break-words">
📊 Study Score
</p>

<h2 class="
text-4xl
font-black
mt-3
break-words
">
${productivityScore}
</h2>

<p class="break-words">Productivity</p>

</div>

</div>

<div class="
grid
lg:grid-cols-3
gap-6
mt-10
">

<div class="
lg:col-span-2
bg-white
dark:bg-slate-900
rounded-3xl
p-8
shadow-xl
">

<h2 class="
text-2xl
font-bold
mb-4
">
📊 Study Activity
</h2>

${Heatmap()}

</div>

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-8
shadow-xl
">

<h2 class="
text-2xl
font-bold
mb-5
">
⚡ Quick Actions
</h2>

<div class="space-y-3">

<button
id="goNotes"
class="
w-full
p-4
rounded-xl
bg-indigo-500
text-white
">
📝 Notes </button>

<button
id="goFlashcards"
class="
w-full
p-4
rounded-xl
bg-green-500
text-white
">
🎴 Flashcards </button>

<button
id="goPlanner"
class="
w-full
p-4
rounded-xl
bg-orange-500
text-white
">
📅 Planner </button>

<button
id="goAiTools"
class="
w-full
p-4
rounded-xl
bg-purple-500
text-white
">
🤖 AI Tools </button>

</div>

</div>

</div>

<div class="
grid
lg:grid-cols-2
gap-6
mt-10
">

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-8
shadow-xl
">

<h2 class="
text-2xl
font-bold
mb-4
">
📝 Recent Notes
</h2>

${recentNotesHtml || "<p>No notes yet.</p>"}

</div>

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-8
shadow-xl
">

<h2 class="
text-2xl
font-bold
mb-4
">
📅 Upcoming Tasks
</h2>

${upcomingTasksHtml || "<p>No upcoming tasks.</p>"}

</div>

</div>

<footer class="mt-10 text-center">
  <div class="text-sm text-slate-500 dark:text-slate-400">
    <a href="about.html" target="_blank" rel="noopener noreferrer" class="hover:underline mr-4">About</a>
    <a href="privacy.html" target="_blank" rel="noopener noreferrer" class="hover:underline mr-4">Privacy Policy</a>
    <a href="terms.html" target="_blank" rel="noopener noreferrer" class="hover:underline">Terms of Service</a>
  </div>
  <div class="mt-2 text-xs text-slate-400">© GoNotB</div>
</footer>

</section>

`;

}

// Footer links for legal pages are rendered on the dashboard

function bindDashboard(){

const notes =
document.getElementById("goNotes");

const flashcards =
document.getElementById("goFlashcards");

const planner =
document.getElementById("goPlanner");

const ai =
document.getElementById("goAiTools");

if(notes){

notes.onclick = () => {

window.location.hash =
"notes";

};

}

if(flashcards){

flashcards.onclick = () => {

window.location.hash =
"flashcards";

};

}

if(planner){

planner.onclick = () => {

window.location.hash =
"planner";

};

}

if(ai){

ai.onclick = () => {

window.location.hash =
"ai-tools";

};

}

    const dashboardUserName = document.getElementById("dashboardUserName");
    if (dashboardUserName) {
      const storedEmail = localStorage.getItem("gonotb_user_email");
      if (storedEmail) {
        dashboardUserName.textContent = getDisplayNameFromEmail(storedEmail);
      }
    }

}

export function mount() {
  bindDashboard();
}