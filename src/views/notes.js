import { NotesEditor } from "../components/notes-editor.js";
import { NotesList } from "../components/notes-list.js";
import { AiModal } from "../components/ai-modal.js";
import { showDeleteConfirmation } from "../components/confirmation-modal.js";

import {
summarizeNote,
generateQuiz,
generateFlashcards,
generateStudyPlan,
explainNote,
generateMcqs,
generateRevisionPack,
improveNote,
generateMindMap
} from "../services/groq-service.js";

import {
getNotes,
getNoteById,
getRecentNotes,
getSubjectCounts,
getStats,
createNote,
updateNote,
togglePin,
deleteNote,
syncNotes,
subscribeToNotes
} from "../modules/notes-store.js";

export async function Notes() {

await syncNotes();

try {
  await subscribeToNotes(() => {
    const container = document.getElementById("notesContainer");
    if (container) {
      container.innerHTML = NotesList(getNotes());
    }
  });
} catch (err) {
  console.warn("Notes realtime setup skipped:", err);
}

const notes =
getNotes();

const recentNotes =
getRecentNotes(5);

const subjectCounts =
getSubjectCounts();

const stats =
getStats();

const subjects =
Object.keys(subjectCounts);



return `

<section class="
w-full
min-w-0
p-6
lg:p-8
">

<h1 class="
text-5xl
font-black
mb-6
">
📝 Notes
</h1>

<div class="
grid
md:grid-cols-3
gap-4
mb-8
">

<div class="
w-full
min-w-0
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
Total Notes
</div>

<div class="
text-4xl
font-black
mt-2
">
${stats.totalNotes}
</div>
</div>

<div class="
w-full
min-w-0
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
Pinned Notes
</div>

<div class="
text-4xl
font-black
mt-2
">
${stats.pinnedNotes}
</div>
</div>

<div class="
w-full
min-w-0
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
${stats.subjects}
</div>
</div>

</div>

<input
id="searchNotes"
placeholder="🔍 Search notes..."
class="
w-full
p-4
rounded-2xl
bg-white
dark:bg-slate-900
shadow-xl
mb-5
focus:outline-none
focus:ring-2
focus:ring-indigo-500
"
/>

<div
class="
flex
flex-wrap
gap-3
mb-8
"
>

<button
data-subject="all"
class="
subject-filter
px-4
py-2
rounded-full
bg-indigo-500
text-white
shadow
transition-all
duration-300
"
>
All (${stats.totalNotes})
</button>

${subjects.map(subject => `

<button
data-subject="${subject}"
class="
subject-filter
px-4
py-2
rounded-full
bg-white
dark:bg-slate-900
shadow
transition-all
duration-300
"
>
${subject}
(${subjectCounts[subject]})
</button>

`).join("")}

</div>

<div class="
grid
w-full
min-w-0
xl:grid-cols-3
gap-8
">

<div class="
xl:col-span-2
w-full
min-w-0
">

<div id="notesContainer">

${NotesList(notes)}

</div>

</div>

<div class="
space-y-6
w-full
min-w-0
">

${NotesEditor()}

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

<h3 class="
text-xl
font-bold
mb-4
">
🕒 Recent Notes
</h3>

${recentNotes.length

? recentNotes.map(note => `

<div class="
py-3
border-b
border-slate-200
dark:border-slate-800
last:border-0
">

<div class="
font-semibold
">
${note.title}
</div>

<div class="
text-sm
text-slate-500
">
${note.tag}
</div>

</div>

`).join("")

:

`

<p class="
text-slate-500
">
No recent notes.
</p>

`

}

</div>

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

<h3 class="
text-xl
font-bold
mb-4
">
📊 Quick Stats
</h3>

<div class="
space-y-3
">

<div class="
flex
justify-between
">
<span>Total Notes</span>
<strong>${stats.totalNotes}</strong>
</div>

<div class="
flex
justify-between
">
<span>Pinned</span>
<strong>${stats.pinnedNotes}</strong>
</div>

<div class="
flex
justify-between
">
<span>Subjects</span>
<strong>${stats.subjects}</strong>
</div>

</div>

</div>

</div>

</div>

${AiModal()}

</section>

`;

}

export function mount() {
  bindEvents();
}

function bindEvents() {

  function reRenderNotes(){
    const container = document.getElementById("notesContainer");
    if(!container) return;
    container.innerHTML = NotesList(getNotes());
    // rebind events for the newly rendered content
    setTimeout(bindEvents, 0);
  }

/*
SAVE NOTE
*/

const saveBtn =
document.getElementById(
"saveNoteBtn"
);

if(saveBtn){

saveBtn.onclick = async () => {

const id =
document.getElementById(
"editingNoteId"
).value;

const title =
document.getElementById(
"noteTitle"
).value
.trim();

const content =
document.getElementById(
"noteContent"
).value
.trim();

const tag =
document.getElementById(
"noteTag"
).value
.trim();

if(!title || !content){

alert(
"Please fill all fields."
);

return;

}

    if(id){
      await updateNote(Number(id), { title, content, tag });
    } else {
      await createNote({ title, content, tag });
    }

    // clear form
    document.getElementById("editingNoteId").value = "";
    document.getElementById("noteTitle").value = "";
    document.getElementById("noteContent").value = "";
    document.getElementById("noteTag").value = "";

    // update the notes list in-place
    reRenderNotes();

};

}

/*
DELETE NOTE
*/

document
  .querySelectorAll("[data-delete]")
  .forEach(btn => {

    btn.onclick = async () => {

      const confirmed = await showDeleteConfirmation({
        title: "Delete Item?",
        message: "This action cannot be undone. Are you sure you want to continue?",
        onConfirm: () => deleteNote(Number(btn.dataset.delete))
      });

      if (!confirmed) {
        return;
      }

      reRenderNotes();

    };

  });



/*
PIN NOTE
*/

document
  .querySelectorAll("[data-pin]")
  .forEach(btn => {

    btn.onclick = async () => {

      await togglePin(Number(btn.dataset.pin));

      reRenderNotes();

    };

  });



/*
EDIT NOTE
*/

document
.querySelectorAll("[data-edit]")
.forEach(btn => {

btn.onclick = () => {

const note =
getNoteById(
Number(
btn.dataset.edit
)
);

if(!note) return;

document.getElementById(
"editingNoteId"
).value =
note.id;

document.getElementById(
"noteTitle"
).value =
note.title;

document.getElementById(
"noteContent"
).value =
note.content;

document.getElementById(
"noteTag"
).value =
note.tag;

window.scrollTo({

top: 0,

behavior: "smooth"

});

};

});



/*
EXPORT NOTE
*/

document
.querySelectorAll("[data-export]")
.forEach(btn => {

btn.onclick = () => {

const note =
getNoteById(
Number(
btn.dataset.export
)
);

if(!note) return;

const blob =
new Blob(

[
`${note.title}

${note.content}`
],

{
type:
"text/plain"
}

);

const url =
URL.createObjectURL(
blob
);

const link =
document.createElement(
"a"
);

link.href =
url;

link.download =
`${note.title}.txt`;

link.click();

URL.revokeObjectURL(
url
);

};

});


/*
EXPORT AS PDF
*/

document
  .querySelectorAll("[data-export-pdf]")
  .forEach(btn => {

    btn.onclick = async () => {

      const note = getNoteById(Number(btn.dataset.exportPdf));
      if (!note) return;

      try {
        console.log('Export PDF: attempting to load jsPDF (ESM -> UMD fallback)');

        let jsPDFCtor = null;

        // Try ESM import first
        try {
          const mod = await import('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.es.min.js');
          jsPDFCtor = mod.jsPDF || mod.default || (mod.default && mod.default.jsPDF) || null;
          console.log('Export PDF: ESM import result', !!jsPDFCtor, jsPDFCtor);
        } catch (esmErr) {
          console.warn('Export PDF: ESM import failed', esmErr);
        }

        // If ESM not available, inject UMD script and use global
        if (!jsPDFCtor) {
          if (!window._jspdf_loaded) {
            await new Promise((resolve, reject) => {
              const s = document.createElement('script');
              s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
              s.onload = () => { window._jspdf_loaded = true; resolve(); };
              s.onerror = (e) => reject(new Error('Failed to load jsPDF UMD script'));
              document.head.appendChild(s);
            });
          }

          // detect global jsPDF
          const g = window.jspdf || window.jsPDF || (window.jspdf && window.jspdf.default) || null;
          jsPDFCtor = (g && (g.jsPDF || g.default || g)) || null;
          console.log('Export PDF: UMD global detection', !!jsPDFCtor, jsPDFCtor);
        }

        if (!jsPDFCtor) throw new Error('jsPDF not available after ESM and UMD attempts');

        const DocClass = jsPDFCtor;
        const doc = new DocClass();
        const text = `${note.title}\n\n${note.content}`;
        const lines = doc.splitTextToSize(text, 180);
        doc.setFontSize(16);
        doc.text(note.title || '', 10, 20);
        doc.setFontSize(12);
        doc.text(lines, 10, 30);
        const filename = `${(note.title || 'note').replace(/[^a-z0-9-_ ]/gi, '')}.pdf`;
        doc.save(filename);
        console.log('Export PDF: file saved', filename);
      } catch (err) {
        console.error('Export PDF failed', err);
        alert('Failed to export PDF. See console for details.');
      }

    };

  });


/*
EXPORT AS DOCX
*/

document
  .querySelectorAll("[data-export-docx]")
  .forEach(btn => {

    btn.onclick = async () => {

      const note = getNoteById(Number(btn.dataset.exportDocx));
      if (!note) return;

      try {
        console.log('Export DOCX: attempting to load JSZip (ESM -> UMD fallback)');

        let JSZipCtor = null;

        try {
          const mod = await import('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.mjs');
          JSZipCtor = mod && (mod.default || mod.JSZip || mod);
          console.log('Export DOCX: ESM import result', !!JSZipCtor);
        } catch (esmErr) {
          console.warn('Export DOCX: ESM import failed', esmErr);
        }

        if (!JSZipCtor) {
          if (!window._jszip_loaded) {
            await new Promise((resolve, reject) => {
              const s = document.createElement('script');
              s.src = 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js';
              s.onload = () => { window._jszip_loaded = true; resolve(); };
              s.onerror = (e) => reject(new Error('Failed to load JSZip UMD script'));
              document.head.appendChild(s);
            });
          }

          JSZipCtor = window.JSZip || window.JSZip || null;
          console.log('Export DOCX: UMD global detection', !!JSZipCtor);
        }

        if (!JSZipCtor) throw new Error('JSZip not available after ESM and UMD attempts');

        const zip = new JSZipCtor();

        // [Content_Types].xml
        zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\">\n  <Default Extension=\"rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/>\n  <Default Extension=\"xml\" ContentType=\"application/xml\"/>\n  <Override PartName=\"/word/document.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml\"/>\n</Types>`);

        // _rels/.rels
        zip.folder('_rels').file('.rels', `<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\">\n  <Relationship Id=\"rId1\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument\" Target=\"/word/document.xml\"/>\n</Relationships>`);

        // word/document.xml
        const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
        const paragraphs = note.content.split('\n').map(p => `<w:p><w:r><w:t xml:space=\"preserve\">${esc(p)}</w:t></w:r></w:p>`).join('\n');

        const documentXml = `<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\n<w:document xmlns:w=\"http://schemas.openxmlformats.org/wordprocessingml/2006/main\">\n  <w:body>\n    <w:p><w:r><w:t>${esc(note.title)}</w:t></w:r></w:p>\n    ${paragraphs}\n    <w:sectPr>\n      <w:pgSz w:w=\"12240\" w:h=\"15840\"/>\n      <w:pgMar w:top=\"1440\" w:right=\"1440\" w:bottom=\"1440\" w:left=\"1440\"/>\n    </w:sectPr>\n  </w:body>\n</w:document>`;

        zip.folder('word').file('document.xml', documentXml);

        const blob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${(note.title || 'note').replace(/[^a-z0-9-_ ]/gi, '')}.docx`;
        a.click();
        URL.revokeObjectURL(url);

        console.log('Export DOCX: file saved');
      } catch (err) {
        console.error('Export DOCX failed', err);
        alert('Failed to export DOCX. See console for details.');
      }

    };

  });



/*
SEARCH NOTES
*/

const search =
document.getElementById(
"searchNotes"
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
"[data-note-card]"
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



/*
SUBJECT FILTERS
*/

document
.querySelectorAll(
".subject-filter"
)
.forEach(btn => {

btn.onclick = () => {

document
.querySelectorAll(
".subject-filter"
)
.forEach(filter => {

filter.classList.remove(
"bg-indigo-500",
"text-white"
);

filter.classList.add(
"bg-white",
"dark:bg-slate-900"
);

});

btn.classList.remove(
"bg-white",
"dark:bg-slate-900"
);

btn.classList.add(
"bg-indigo-500",
"text-white"
);

const subject =
btn.dataset.subject;

document
.querySelectorAll(
"[data-note-card]"
)
.forEach(card => {

if(
subject === "all"
){

card.style.display =
"block";

return;

}

card.style.display =

card.dataset.subject ===
subject

? "block"

: "none";

});

};

});



/*
AI MODAL HELPERS
*/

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

function openModal(title) {

 modal.classList.remove("hidden");

 modalTitle.textContent = title;

 modalContent.textContent = "GoNotB Ai Generating";

}

document
.querySelectorAll(
"[data-summary]"
)
.forEach(btn => {

 btn.onclick = async () => {

 const note = getNoteById(
 Number(
 btn.dataset.summary
 )
 );

 if (!note) return;

 openModal(
 "🤖 AI Summary"
 );

 try {

 const result = await summarizeNote(
 note.title,
 note.content
 );

 modalContent.textContent = result;

 } catch (error) {

 console.error(
 error
 );

 modalContent.textContent =
 "Failed to generate summary.";

}

};

});



/*
AI QUIZ
*/

document
.querySelectorAll(
"[data-quiz]"
)
.forEach(btn => {

btn.onclick =
async () => {

const note =
getNoteById(
Number(
btn.dataset.quiz
)
);

if(!note) return;

openModal(
"🧠 AI Quiz"
);

try {

const result =
await generateQuiz(
note.title,
note.content
);

modalContent.textContent =
result;

}
catch(error){

console.error(
error
);

modalContent.textContent =
"Failed to generate quiz.";

}

};

});



/*
AI FLASHCARDS
*/

document
.querySelectorAll(
"[data-flashcards]"
)
.forEach(btn => {

btn.onclick =
async () => {

const note =
getNoteById(
Number(
btn.dataset.flashcards
)
);

if(!note) return;

openModal(
"📚 Flashcards"
);

try {

const result =
await generateFlashcards(
note.title,
note.content
);

modalContent.textContent =
result;

}
catch(error){

console.error(
error
);

modalContent.textContent =
"Failed to generate flashcards.";

}

};

});

/*
AI STUDY PLAN
*/

document
.querySelectorAll(
"[data-studyplan]"
)
.forEach(btn => {

btn.onclick =
async () => {

const note =
getNoteById(
Number(
btn.dataset.studyplan
)
);

if(!note) return;

openModal(
"🗓 AI Study Plan"
);

try {

const result =
await generateStudyPlan(
note.title,
note.content
);

modalContent.textContent =
result;

}
catch(error){

console.error(
error
);

modalContent.textContent =
"Failed to generate study plan.";

}

};

});



/*
AI EXPLAIN
*/

document
.querySelectorAll(
"[data-explain]"
)
.forEach(btn => {

btn.onclick =
async () => {

const note =
getNoteById(
Number(
btn.dataset.explain
)
);

if(!note) return;

openModal(
"🔍 AI Explanation"
);

try {

const result =
await explainNote(
note.title,
note.content
);

modalContent.textContent =
result;

}
catch(error){

console.error(
error
);

modalContent.textContent =
"Failed to explain note.";

}

};

});



/*
AI MCQS
*/

document
.querySelectorAll(
"[data-mcqs]"
)
.forEach(btn => {

btn.onclick =
async () => {

const note =
getNoteById(
Number(
btn.dataset.mcqs
)
);

if(!note) return;

openModal(
"🎯 AI MCQs"
);

try {

const result =
await generateMcqs(
note.title,
note.content
);

modalContent.textContent =
result;

}
catch(error){

console.error(
error
);

modalContent.textContent =
"Failed to generate MCQs.";

}

};

});

/*
AI REVISION PACK
*/

document
.querySelectorAll(
"[data-revisionpack]"
)
.forEach(btn => {

btn.onclick =
async () => {

const note =
getNoteById(
Number(
btn.dataset.revisionpack
)
);

if(!note) return;

openModal(
"🚀 Revision Pack"
);

try {

const result =
await generateRevisionPack(
note.title,
note.content
);

modalContent.textContent =
result;

}
catch(error){

console.error(
error
);

modalContent.textContent =
"Failed to generate revision pack.";

}

};

});

/*
AI IMPROVE NOTE
*/

document
.querySelectorAll(
"[data-improve]"
)
.forEach(btn => {

btn.onclick =
async () => {

const note =
getNoteById(
Number(
btn.dataset.improve
)
);

if(!note) return;

openModal(
"✨ Improved Note"
);

try {

const result =
await improveNote(
note.title,
note.content
);

modalContent.textContent =
result;

}
catch(error){

console.error(
error
);

modalContent.textContent =
"Failed to improve note.";

}

};

});

/*
AI MIND MAP
*/

document
.querySelectorAll(
"[data-mindmap]"
)
.forEach(btn => {

btn.onclick =
async () => {

const note =
getNoteById(
Number(
btn.dataset.mindmap
)
);

if(!note) return;

openModal(
"🧠 Mind Map"
);

try {

const result =
await generateMindMap(
note.title,
note.content
);

modalContent.textContent =
result;

}
catch(error){

console.error(
error
);

modalContent.textContent =
"Failed to generate mind map.";

}

};

});

/*
CLOSE MODAL
*/

const closeBtn =
document.getElementById(
"closeAiModal"
);

if(closeBtn){

closeBtn.onclick =
() => {

modal.classList.add(
"hidden"
);

};

}



/*
COPY RESULT
*/

const copyBtn =
document.getElementById(
"copyAiResult"
);

if(copyBtn){

copyBtn.onclick =
async (event) => {

if(event && event.preventDefault){
  event.preventDefault();
}
if(event && event.stopPropagation){
  event.stopPropagation();
}

const text =
modalContent.textContent;

try {

await navigator
.clipboard
.writeText(
text
);

copyBtn.textContent =
"✅ Copied";

setTimeout(() => {

copyBtn.textContent =
"📋 Copy";

}, 2000);

}
catch(error){

console.error(
error
);

}

};

}



/*
SAVE AI RESULT AS NOTE
*/

const saveAiBtn =
document.getElementById(
"saveAiResult"
);

if(saveAiBtn){

saveAiBtn.onclick =
async (event) => {

if(event && event.preventDefault){
  event.preventDefault();
}
if(event && event.stopPropagation){
  event.stopPropagation();
}

const content =
modalContent.textContent;

if(
!content ||
content ===
"GoNotB Ai Generating"
){
return;
}

    try {
      await createNote({ title: modalTitle.textContent, content, tag: "AI Generated" });
      saveAiBtn.textContent = "✅ Saved";
      const container = document.getElementById("notesContainer");
      if (container) {
        container.innerHTML = NotesList(getNotes());
      }
      setTimeout(() => {
        saveAiBtn.textContent = "💾 Save As Note";
      }, 2000);
    } catch (err) {
      console.error("Notes view: save failed", err);
      alert("Failed to save note. See console for details.");
    }

};


}

}
