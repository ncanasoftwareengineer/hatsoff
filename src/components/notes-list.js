export function NotesList(notes) {

if (!notes.length) {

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
">s

<div class="text-6xl mb-4">
📝
</div>

<h3 class="
text-2xl
font-bold
mb-2
">
No Notes Yet
</h3>

<p class="
text-slate-500
">
Create your first study note to get started.
</p>

</div>

`;

}

return notes.map(note => `

<div
data-note-card
data-subject="${note.tag}"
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
min-w-0
w-full
">

<div class="
flex
flex-col
gap-4
sm:flex-row
sm:justify-between
sm:items-start
min-w-0
w-full
">

<div class="flex-1 min-w-0">

<div class="
flex
items-center
gap-2
flex-wrap
min-w-0
">

<h3 class="
text-xl
font-bold
break-words
min-w-0
">
${note.title}
</h3>

${note.pinned ? `

<span class="
px-2
py-1
rounded-full
text-xs
bg-amber-500/20
text-amber-500
font-medium
flex
items-center
gap-1
">
<i class="fa-solid fa-thumbtack"></i>
<span>Pinned</span>
</span>

` : ""}

</div>

<div class="
flex
gap-2
items-center
mt-2
flex-wrap
min-w-0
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
${note.tag}
</span>

</div>

</div>

<div class="
flex
gap-2
flex-wrap
justify-end
shrink-0
min-w-0
">

<button
data-pin="${note.id}"
class="
w-9
h-9
sm:w-10
sm:h-10
rounded-xl
hover:bg-slate-100
dark:hover:bg-slate-800
transition-all
flex
items-center
justify-center
"
aria-label="Pin Note"
>
<i class="fa-solid fa-thumbtack"></i>
</button>

<button
data-edit="${note.id}"
class="
w-9
h-9
sm:w-10
sm:h-10
rounded-xl
hover:bg-indigo-500/10
transition-all
flex
items-center
justify-center
"
aria-label="Edit Note"
>
<i class="fa-solid fa-pen"></i>
</button>

<button
data-export="${note.id}"
class="
w-9
h-9
sm:w-10
sm:h-10
rounded-xl
hover:bg-emerald-500/10
transition-all
flex
items-center
justify-center
"
aria-label="Export Note"
>
<i class="fa-solid fa-arrow-up-right-from-square"></i>
</button>

<button
data-export-pdf="${note.id}"
class="
w-9
h-9
sm:w-10
sm:h-10
rounded-xl
hover:bg-slate-100
dark:hover:bg-slate-800
transition-all
flex
items-center
justify-center
"
aria-label="Export as PDF"
>
<i class="fa-solid fa-file-pdf"></i>
</button>

<button
data-export-docx="${note.id}"
class="
w-9
h-9
sm:w-10
sm:h-10
rounded-xl
hover:bg-slate-100
dark:hover:bg-slate-800
transition-all
flex
items-center
justify-center
"
aria-label="Export as DOCX"
>
<i class="fa-solid fa-file-word"></i>
</button>

<button
data-delete="${note.id}"
class="
w-9
h-9
sm:w-10
sm:h-10
rounded-xl
hover:bg-red-500/10
transition-all
flex
items-center
justify-center
"
aria-label="Delete Note"
>
<i class="fa-solid fa-trash"></i>
</button>

</div>

</div>

<div class="
mt-5
text-sm
leading-7
whitespace-pre-wrap
break-words
w-full
min-w-0
"
style="overflow-wrap:anywhere;word-break:break-word;"
>
${note.content}
</div>

<div class="
mt-5
grid
grid-cols-1
md:grid-cols-2
xl:grid-cols-3
gap-2
min-w-0
w-full
">

<button
data-summary="${note.id}"
class="
px-4
py-3
rounded-xl
bg-indigo-500
text-white
font-medium
hover:scale-105
transition-all
"
>
🤖 Summarize
</button>

<button
data-quiz="${note.id}"
class="
px-4
py-3
rounded-xl
bg-emerald-500
text-white
font-medium
hover:scale-105
transition-all
"
>
🧠 Quiz
</button>

<button
data-flashcards="${note.id}"
class="
px-4
py-3
rounded-xl
bg-amber-500
text-white
font-medium
hover:scale-105
transition-all
"
>
📚 Flashcards
</button>

<button
data-studyplan="${note.id}"
class="
px-4
py-3
rounded-xl
bg-cyan-500
text-white
font-medium
hover:scale-105
transition-all
"
>
🗓 Study Plan
</button>

<button
data-explain="${note.id}"
class="
px-4
py-3
rounded-xl
bg-violet-500
text-white
font-medium
hover:scale-105
transition-all
"
>
🔍 Explain
</button>

<button
data-mcqs="${note.id}"
class="
px-4
py-3
rounded-xl
bg-rose-500
text-white
font-medium
hover:scale-105
transition-all
"
>
🎯 MCQs
</button>

<button
data-revisionpack="${note.id}"
class="
px-4
py-3
rounded-xl
bg-cyan-500
text-white
font-medium
hover:scale-105
transition-all
"
>
🚀 Revision Pack
</button>

<button
data-improve="${note.id}"
class="
px-4
py-3
rounded-xl
bg-violet-500
text-white
font-medium
hover:scale-105
transition-all
"
>
✨ Improve
</button>

<button
data-mindmap="${note.id}"
class="
px-4
py-3
rounded-xl
bg-pink-500
text-white
font-medium
hover:scale-105
transition-all
"
>
🧠 Mind Map
</button>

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
min-w-0
w-full
">

<div>
Created: ${note.createdAt || "Unknown"}
</div>

<div>
Updated: ${note.updatedAt || note.createdAt || "Unknown"}
</div>

</div>

</div>

`).join("");

}