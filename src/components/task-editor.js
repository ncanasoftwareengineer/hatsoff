export function TaskEditor() {

return `

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-6
shadow-xl
border
border-slate-200
dark:border-slate-800
">

<input
id="editingTaskId"
type="hidden"
/>

<div class="
flex
items-center
justify-between
mb-6
">

<div>

<h2 class="
text-2xl
font-bold
">
📅 Task Planner
</h2>

<p class="
text-sm
text-slate-500
mt-1
">
Create and organize your study tasks.
</p>

</div>

<div
class="
px-3
py-2
rounded-xl
bg-indigo-500/10
text-indigo-500
text-sm
font-medium
"
>
GoNotB
</div>

</div>

<label
class="
block
text-sm
font-medium
mb-2
"
>
Task Title
</label>

<input
id="taskTitle"
placeholder="e.g. Revise Chapter 5"
class="
w-full
p-4
rounded-xl
bg-slate-100
dark:bg-slate-800
border
border-transparent
focus:outline-none
focus:ring-2
focus:ring-indigo-500
mb-5
"
/>

<label
class="
block
text-sm
font-medium
mb-2
"
>
Subject
</label>

<input
id="taskSubject"
placeholder="Biology, Physics, CCNA..."
class="
w-full
p-4
rounded-xl
bg-slate-100
dark:bg-slate-800
border
border-transparent
focus:outline-none
focus:ring-2
focus:ring-indigo-500
mb-5
"
/>

<label
class="
block
text-sm
font-medium
mb-2
"
>
Priority
</label>

<select
id="taskPriority"
class="
w-full
p-4
rounded-xl
bg-slate-100
dark:bg-slate-800
focus:outline-none
focus:ring-2
focus:ring-indigo-500
mb-5
"
>

<option value="Low">
Low
</option>

<option value="Medium" selected>
Medium
</option>

<option value="High">
High
</option>

</select>

<label
class="
block
text-sm
font-medium
mb-2
"
>
Due Date
</label>

<input
id="taskDueDate"
type="date"
class="
w-full
p-4
rounded-xl
bg-slate-100
dark:bg-slate-800
border
border-transparent
focus:outline-none
focus:ring-2
focus:ring-indigo-500
mb-5
"
/>

<div class="
flex
justify-between
items-center
mt-5
">

<div
class="
text-xs
text-slate-500
"
>
Tasks are saved and you can always access them later.
</div>

<button
id="saveTaskBtn"
type="button"
class="
px-6
py-3
bg-indigo-500
hover:bg-indigo-600
text-white
font-medium
rounded-xl
transition-all
duration-300
shadow-lg
shadow-indigo-500/20
"
>
💾 Save Task
</button>

</div>

</div>

`;

}