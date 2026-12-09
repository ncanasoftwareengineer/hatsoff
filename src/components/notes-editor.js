export function NotesEditor() {

return `

<div class="
w-full
min-w-0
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
id="editingNoteId"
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
📝 Note Editor
</h2>

<p class="
text-sm
text-slate-500
mt-1
">
Create, edit and organize your study notes.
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
Title
</label>

<input
id="noteTitle"
placeholder="e.g. Newton's Laws of Motion"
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
id="noteTag"
placeholder="Physics, Programming, CCNA..."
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
Content
</label>

<textarea
id="noteContent"
placeholder="Write your notes here..."
class="
w-full
h-56
p-4
rounded-xl
bg-slate-100
dark:bg-slate-800
border
border-transparent
focus:outline-none
focus:ring-2
focus:ring-indigo-500
resize-none
"
></textarea>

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
Your notes are saved and you can always access them later.
</div>

<button
id="saveNoteBtn"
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
💾 Save Note
</button>

</div>

</div>

`;

}