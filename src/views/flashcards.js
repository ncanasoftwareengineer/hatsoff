import { FlashcardEditor }
from "../components/flashcard-editor.js";

import { FlashcardList }
from "../components/flashcard-list.js";

import { showDeleteConfirmation }
from "../components/confirmation-modal.js";

import {

getFlashcards,
getFlashcardById,
createFlashcard,
updateFlashcard,
deleteFlashcard,
syncFlashcards,
subscribeToFlashcards

}

from "../modules/flashcard-store.js";

export async function Flashcards(){

await syncFlashcards();

await subscribeToFlashcards(() => {
  renderFlashcardList();
});

const cards =
getFlashcards();

const subjects =

[

...new Set(
cards.map(
card => card.subject
)
)

];

return `

<section class="p-6 lg:p-8">

<h1 class="
text-5xl
font-black
mb-6
">
🎴 Flashcards
</h1>

<div class="
grid
md:grid-cols-3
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

<div class="
text-sm
text-slate-500
">
Total Cards
</div>

<div class="
text-4xl
font-black
mt-2
">
${cards.length}
</div>

</div>

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-5
shadow-xl
">

<div class="
text-sm
text-slate-500
">
Subjects
</div>

<div class="
text-4xl
font-black
mt-2
">
${subjects.length}
</div>

</div>

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-5
shadow-xl
">

<div class="
text-sm
text-slate-500
">
Study Ready
</div>

<div class="
text-4xl
font-black
mt-2
">
${cards.length}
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
">

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-5
shadow-xl
mb-6
">

<input
id="flashcardSearch"
placeholder="🔍 Search flashcards..."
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

<div
id="flashcardsContainer"
>

${FlashcardList(cards)}

</div>

</div>

<div>

${FlashcardEditor()}

</div>

</div>

</section>

`;

}

function renderFlashcardList() {
const container = document.getElementById("flashcardsContainer");
if (!container) return;
container.innerHTML = FlashcardList(getFlashcards());
bindFlashcardCardEvents(container);
}

function bindFlashcardCardEvents(container) {
container.querySelectorAll("[data-delete-flashcard]").forEach((btn) => {
  btn.onclick = async () => {
    try {
      let deletePromise;
      const confirmed = await showDeleteConfirmation({
        title: "Delete Item?",
        message: "This action cannot be undone. Are you sure you want to continue?",
        onConfirm: () => {
          deletePromise = deleteFlashcard(Number(btn.dataset.deleteFlashcard));
          return deletePromise;
        }
      });

      if (confirmed) {
        renderFlashcardList();
        const result = await deletePromise;
        if (result?.cloudSyncError && document.getElementById("flashcardsContainer")) {
          alert("Flashcard deleted on this device, but cloud deletion failed. It may reappear after syncing.");
        }
      }
    } catch (error) {
      console.error("Flashcard deletion failed:", error);
      if (document.getElementById("flashcardsContainer")) {
        alert("Flashcard deleted locally, but cloud deletion failed.");
      }
    }
  };
});

container.querySelectorAll("[data-edit-flashcard]").forEach((btn) => {
  btn.onclick = () => {
    const card = getFlashcardById(Number(btn.dataset.editFlashcard));
    if (!card) return;

    document.getElementById("editingFlashcardId").value = card.id;
    document.getElementById("flashcardQuestion").value = card.question;
    document.getElementById("flashcardAnswer").value = card.answer;
    document.getElementById("flashcardSubject").value = card.subject;
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
});

container.querySelectorAll("[data-flashcard-id]").forEach((card) => {
  card.onclick = (event) => {
    if (event.target.closest("button")) return;
    card.querySelector(".flashcard-front")?.classList.toggle("hidden");
    card.querySelector(".flashcard-back")?.classList.toggle("hidden");
  };
});
}

function bindEvents(){

const container = document.getElementById("flashcardsContainer");
if (container) bindFlashcardCardEvents(container);

/*
SAVE
*/

const saveBtn =
document.getElementById(
"saveFlashcardBtn"
);

if(saveBtn){
saveBtn.onclick = async () => {

const id =
document.getElementById(
"editingFlashcardId"
).value;

const question =
document.getElementById(
"flashcardQuestion"
).value.trim();

const answer =
document.getElementById(
"flashcardAnswer"
).value.trim();

const subject =
document.getElementById(
"flashcardSubject"
).value.trim();

if(
!question ||
!answer
){

alert(
"Fill all fields."
);

return;

}

if(saveBtn.disabled) return;
saveBtn.disabled = true;
saveBtn.textContent = "Saving...";

try {
let saveResult;
if(id){
saveResult = await updateFlashcard(

Number(id),

{
question,
answer,
subject
}

);

}
else{

saveResult = await createFlashcard({

question,
answer,
subject

});

}
if (!saveBtn.isConnected) return;
renderFlashcardList();
document.getElementById("editingFlashcardId").value = "";
document.getElementById("flashcardQuestion").value = "";
document.getElementById("flashcardAnswer").value = "";
document.getElementById("flashcardSubject").value = "";
if (saveResult?.cloudSyncError) {
alert("Flashcard saved on this device, but cloud sync failed. It may not be available on other devices.");
}
} catch (error) {
console.error("Flashcard save failed:", error);
if (saveBtn.isConnected) {
renderFlashcardList();
alert("Flashcard may be saved locally, but cloud sync failed.");
}
} finally {
saveBtn.disabled = false;
saveBtn.textContent = "Save Flashcard";
}
};

}

/*
SEARCH
*/

const search =
document.getElementById(
"flashcardSearch"
);

if(search){

search.addEventListener(
"input",
() => {

const term =
search.value
.toLowerCase();

document
.querySelectorAll(
"[data-flashcard-id]"
)
.forEach(card => {

card.style.display =

card.innerText
.toLowerCase()
.includes(term)

? "block"

: "none";

});

});

}

}

export function mount() {
  bindEvents();
}