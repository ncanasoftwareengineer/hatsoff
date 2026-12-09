import {
getNotes,
getSubjectCounts
,
syncNotes
}
from "../modules/notes-store.js";
import {
getAchievements
}
from "../modules/achievement-store.js";
import {
getTasks,
getTaskStats
,
syncTasks
}
from "../modules/task-store.js";
import {
getStudyStreak
}
from "../modules/streak-store.js";
import {
getFlashcards
,
syncFlashcards
}
from "../modules/flashcard-store.js";
import {
getRecentNotes
}
from "../modules/notes-store.js";
export async function Analytics(){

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

const recentNotes =
getRecentNotes(5);

const subjectCounts =
getSubjectCounts();

const achievements =

getAchievements({

notes:
notes.length,

flashcards:
flashcards.length,

completedTasks:
taskStats.completedTasks

});

const achievementsHtml =

achievements.map(badge => `

<div class="
bg-slate-100
dark:bg-slate-800
rounded-xl
px-4
py-3
">

${badge}

</div>

`).join("");

const recentActivity =

recentNotes.map(note => `

<div class="
p-3
rounded-xl
bg-slate-100
dark:bg-slate-800
mb-3
break-words
">

<div class="
font-medium
break-words
">
📝 ${note.title}
</div>

<div class="
text-xs
text-slate-500
mt-1
break-words
">
${note.updatedAt}
</div>

</div>

`).join("");

const productivityScore =

Math.min(

100,

Math.round(

(notes.length * 2) +

(taskStats.completedTasks * 5) +

(flashcards.length * 3)

)

);

const subjectsHtml =

Object.entries(subjectCounts)

.map(([subject,count]) => `

<div class="
flex
justify-between
py-2
border-b
border-slate-200
dark:border-slate-700
">

<span>${subject}</span>

<span>${count}</span>

</div>

`)

.join("");

return `

<section class="p-6 lg:p-8">

<h1 class="
text-5xl
font-black
mb-8
">
📊 Analytics
</h1>

<div class="
grid
md:grid-cols-5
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

<div>Total Notes</div>

<div class="
text-4xl
font-black
mt-2
">
${notes.length}
</div>

</div>

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-5
shadow-xl
break-words
">

<div class="break-words">Flashcards</div>

</div>

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-5
shadow-xl
break-words
">

<div class="break-words">completed Tasks</div>

</div>

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-5
shadow-xl
">

<div>Study Score</div>

<div class="
text-4xl
font-black
text-indigo-500
mt-2
">
${productivityScore}
</div>

</div>

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-5
shadow-xl
break-words
">

<div class="break-words">
🔥 Study Streak
</div>

<div class="
text-4xl
font-black
mt-2
break-words
">
${streak}
</div>

</div>

</div>

<div class="
grid
xl:grid-cols-2
gap-8
">

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-6
shadow-xl
">

<h2 class="
text-2xl
font-bold
mb-4
">
📚 Subject Breakdown
</h2>

${subjectsHtml || "<p>No subjects yet.</p>"}

</div>

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-6
shadow-xl
">

<h2 class="
text-2xl
font-bold
mb-4
">
🎯 Productivity
</h2>

<div class="space-y-4">

<div>

Notes Contribution

<div class="
w-full
bg-slate-200
rounded-full
h-3
mt-2
">

<div
class="
bg-indigo-500
h-3
rounded-full
"
style="
width:${Math.min(notes.length*5,100)}%;
"
></div>

</div>

</div>

<div>

Flashcards Contribution

<div class="
w-full
bg-slate-200
rounded-full
h-3
mt-2
">

<div
class="
bg-green-500
h-3
rounded-full
"
style="
width:${Math.min(flashcards.length*5,100)}%;
"
></div>

</div>

</div>

<div>

Completed Tasks

<div class="
w-full
bg-slate-200
rounded-full
h-3
mt-2
">

<div
class="
bg-orange-500
h-3
rounded-full
"
style="
width:${Math.min(taskStats.completedTasks*10,100)}%;
"
></div>

</div>

</div>

</div>

</div>

</div>

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-6
shadow-xl
mt-8
">

<h2 class="
text-2xl
font-bold
mb-4
">
📌 Recent Activity
</h2>

${recentActivity || "<p>No activity yet.</p>"}

</div>

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-6
shadow-xl
mt-8
">

<h2 class="
text-2xl
font-bold
mb-4
">
🏆 Achievements
</h2>

<div class="
grid
md:grid-cols-2
xl:grid-cols-3
gap-3
">

${achievementsHtml || "<p>No achievements yet.</p>"}

</div>

</div>

</section>

`;

}
