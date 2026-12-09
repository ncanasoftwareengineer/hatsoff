export function FlashcardEditor() {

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
id="editingFlashcardId"
type="hidden"
/>

<h2 class="
text-2xl
font-bold
mb-6
">
🎴 Flashcard Editor
</h2>

<label class="
block
text-sm
font-medium
mb-2
">
Question
</label>

<textarea
id="flashcardQuestion"
placeholder="Enter question..."
class="
w-full
p-4
rounded-xl
bg-slate-100
dark:bg-slate-800
mb-5
h-28
resize-none
focus:outline-none
focus:ring-2
focus:ring-indigo-500
"
></textarea>

<label class="
block
text-sm
font-medium
mb-2
">
Answer
</label>

<textarea
id="flashcardAnswer"
placeholder="Enter answer..."
class="
w-full
p-4
rounded-xl
bg-slate-100
dark:bg-slate-800
mb-5
h-32
resize-none
focus:outline-none
focus:ring-2
focus:ring-indigo-500
"
></textarea>

<label class="
block
text-sm
font-medium
mb-2
">
Subject
</label>

<input
id="flashcardSubject"
placeholder="Physics, Math, CCNA..."
class="
w-full
p-4
rounded-xl
bg-slate-100
dark:bg-slate-800
mb-5
focus:outline-none
focus:ring-2
focus:ring-indigo-500
"
/>

<button
id="saveFlashcardBtn"
class="
w-full
px-6
py-4
rounded-xl
bg-indigo-500
text-white
font-medium
hover:bg-indigo-600
transition-all
"
>

💾 Save Flashcard

</button>

</div>

`;

}