export function FlashcardList(cards){

if(!cards.length){

return `

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-12
shadow-xl
text-center
">

<div class="text-6xl mb-4">
🎴
</div>

<h3 class="
text-2xl
font-bold
mb-2
">
No Flashcards Yet
</h3>

<p class="
text-slate-500
">
Create your first flashcard.
</p>

</div>

`;

}

return cards.map(card => `

<div
data-flashcard-id="${card.id}"
class="
flashcard
bg-white
dark:bg-slate-900
rounded-3xl
p-6
shadow-xl
mb-5
cursor-pointer
transition-all
duration-300
"
>

<div
class="
flashcard-front
"
>

<div class="
text-xs
text-indigo-500
font-medium
mb-2
">
${card.subject}
</div>

<h3 class="
text-xl
font-bold
">
${card.question}
</h3>

<p class="
text-sm
text-slate-500
mt-4
">
Click to reveal answer
</p>

</div>

<div
class="
flashcard-back
hidden
"
>

<h4 class="
font-bold
mb-2
">
Answer
</h4>

<p class="
leading-7
">
${card.answer}
</p>

</div>

<div class="
flex
gap-2
mt-5
">

<button
data-edit-flashcard="${card.id}"
class="
px-3
py-2
rounded-xl
bg-indigo-500
text-white
"
>
✏️ Edit
</button>

<button
data-delete-flashcard="${card.id}"
class="
px-3
py-2
rounded-xl
bg-red-500
text-white
"
>
🗑 Delete
</button>

</div>

</div>

`).join("");

}