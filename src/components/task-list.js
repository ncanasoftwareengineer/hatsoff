export function TaskList(tasks) {

if(!tasks.length){

return `

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-12
shadow-xl
text-center
border
border-slate-200
dark:border-slate-800
">

<div class="mb-4 text-6xl text-indigo-500">
<i class="fa-solid fa-list-check"></i>
</div>

<h3 class="
text-2xl
font-bold
mb-2
">
No Tasks Yet
</h3>

<p class="
text-slate-500
">
Create your first study task to get started.
</p>

</div>

`;

}

return tasks.map(task => `

<div
<div
data-task-card
data-completed="${task.completed}"
data-priority="${task.priority}"
class="
bg-white
dark:bg-slate-900
rounded-3xl
p-6
shadow-xl
mb-5
border
border-slate-200
dark:border-slate-800
transition-all
duration-300
hover:-translate-y-1
hover:shadow-2xl
${task.completed
? " opacity-75"
: ""}
">

<div class="
flex
justify-between
items-start
gap-4
">

<div class="flex-1">

<div class="
flex
items-center
gap-2
flex-wrap
">

<h3 class="
text-xl
font-bold
break-words
${task.completed
? " line-through"
: ""}
">
${task.title}
</h3>

${task.completed
? `

<span class="
px-2
py-1
rounded-full
text-xs
bg-emerald-500/20
text-emerald-500
font-medium
">
<i class="fa-solid fa-circle-check mr-1"></i>Completed
</span>

`
: ""}

</div>

<div class="
flex
gap-2
items-center
mt-3
flex-wrap
">

<span class="
px-3
py-1
rounded-full
bg-indigo-500/20
text-indigo-500
text-xs
font-medium
">
${task.subject}
</span>

<span class="
px-3
py-1
rounded-full
text-xs
font-medium

${task.priority === "High"
? "bg-red-500/20 text-red-500"
: task.priority === "Medium"
? "bg-amber-500/20 text-amber-500"
: "bg-emerald-500/20 text-emerald-500"}
">
${task.priority}
</span>

</div>

</div>

<div class="
flex
gap-2
flex-wrap
justify-end
shrink-0
">

<button
data-complete="${task.id}"
class="
w-10
h-10
rounded-xl
hover:bg-emerald-500/10
transition-all
"
aria-label="Complete Task"
>
${task.completed
? '<i class="fa-solid fa-rotate-left"></i>'
: '<i class="fa-solid fa-check"></i>'}
</button>

<button
data-edit-task="${task.id}"
class="
w-10
h-10
rounded-xl
hover:bg-indigo-500/10
transition-all
"
aria-label="Edit Task"
>
<i class="fa-solid fa-pen"></i>
</button>

<button
data-delete-task="${task.id}"
class="
w-10
h-10
rounded-xl
hover:bg-red-500/10
transition-all
"
aria-label="Delete Task"
>
<i class="fa-solid fa-trash"></i>
</button>

</div>

</div>

<div class="
mt-5
pt-4
border-t
border-slate-200
dark:border-slate-800
flex
flex-wrap
justify-between
gap-3
text-xs
text-slate-500
">

<div>
<i class="fa-solid fa-calendar-days mr-1"></i>Due:
${task.dueDate || "No date"}
</div>

<div>
Created:
${task.createdAt || "Unknown"}
</div>

</div>

</div>

`).join("");

}