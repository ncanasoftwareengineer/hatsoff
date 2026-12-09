import { AiToolCard }
from "../components/ai-tool-card.js";

import {
mygenerateStudyPlan
}
from "../services/groq-service.js";

import {
createNote
}
from "../modules/notes-store.js";
import { AiModal }
from "../components/ai-modal.js";

import {

summarizeNote,
generateQuiz,
generateFlashcards,
explainNote

}

from "../services/groq-service.js";
import { detectFileType, validateUploadedFile } from "../services/file-upload.js";
import { extractDocumentText, imageToText } from "../services/ocr.js";




export function AiTools(){

return `

<section class="
p-6
lg:p-8
">

<h1 class="
text-5xl
font-black
mb-6
">
🤖 AI Tools
</h1>

<p class="
text-slate-500
mb-8
">
Your AI-powered study assistant.
</p>

<div class="
bg-white
dark:bg-slate-900
rounded-3xl
p-6
shadow-xl
mb-8
">

<textarea

id="aiInput"

aria-label="AI input"

placeholder="Paste notes or enter a topic..."

class="
w-full
h-40
p-4
rounded-xl
bg-slate-100
dark:bg-slate-800
mb-4
resize-none
select-text
cursor-text
"

></textarea>

<div
id="selectedTool"
class="
text-indigo-500
font-medium
mb-4
"
>

Selected Tool:
None

</div>

<div class="
flex
flex-col
sm:flex-row
sm:items-center
sm:justify-between
gap-3
mb-4
">
  <label for="aiAttachmentInput" class="
    inline-flex
    items-center
    justify-center
    gap-2
    px-3
    py-2
    sm:px-4
    rounded-xl
    bg-indigo-600
    text-white
    text-sm
    sm:text-base
    font-medium
    cursor-pointer
    hover:bg-indigo-700
    transition
    w-full
    sm:w-auto
    whitespace-nowrap
  ">
    <span class="text-base sm:text-lg">📎</span>
    <span>Attach file</span>
    <input id="aiAttachmentInput" type="file" accept=".jpg,.jpeg,.png,.webp,.pdf,.docx,image/jpeg,image/png,image/webp,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" class="hidden" aria-label="Attach a file for OCR or document extraction" />
  </label>

  <div id="selectedAttachmentName" class="text-sm text-slate-500 dark:text-slate-400 text-center sm:text-left break-all" aria-live="polite">
    No file selected
  </div>
</div>

<div id="processingCard" class="hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-4 mb-4" role="status" aria-live="polite" aria-atomic="true">
  <div class="flex items-center justify-between gap-3 mb-3">
    <div>
      <div id="processingTitle" class="font-semibold text-slate-800 dark:text-slate-100">Processing</div>
      <div id="processingMessage" class="text-sm text-slate-500 dark:text-slate-400">Preparing your request…</div>
    </div>
    <button id="cancelProcessingBtn" type="button" class="rounded-lg border border-slate-300 dark:border-slate-600 px-3 py-1.5 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700" aria-label="Cancel processing">
      Cancel
    </button>
  </div>
  <div class="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
    <div id="processingProgress" class="h-full w-0 rounded-full bg-indigo-500 transition-all duration-300"></div>
  </div>
</div>

<div id="processingSuccess" class="hidden rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/30 p-4 mb-4 text-emerald-700 dark:text-emerald-300" role="status" aria-live="polite">
  Processing complete.
</div>

<div id="processingError" class="hidden rounded-2xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-900/30 p-4 mb-4 text-rose-700 dark:text-rose-300" role="alert" aria-live="assertive">
  Processing failed.
</div>

</div>

<div class="
grid
md:grid-cols-2
xl:grid-cols-3
gap-6
">

${AiToolCard(

"📝",

"Summarize Notes",

"Turn long notes into concise summaries.",

"summarize"

)}

${AiToolCard(

"❓",

"Generate Quiz",

"Create practice questions from notes.",

"quiz"

)}

${AiToolCard(

"🎴",

"Generate Flashcards",

"Convert notes into study flashcards.",

"flashcards"

)}

${AiToolCard(

"📅",

"Study Planner",

"Build a realistic study schedule automatically.",

"planner"

)}

${AiToolCard(

"📚",

"Explain Topic",

"Get simple and very detailed explanations of difficult topics.",

"explain"

)}

${AiToolCard(

"✍️",

"Rewrite Notes",

"Improve clarity  and structure while adding what was missing.",

"rewrite"

)}

</div>

${AiModal()}

</section>

`;

}
function bindEvents(){

let activeTool = null;
let selectedAttachment = null;
let processingCancelled = false;
let isProcessing = false;

const attachmentInput = document.getElementById("aiAttachmentInput");
const attachmentName = document.getElementById("selectedAttachmentName");
const processingCard = document.getElementById("processingCard");
const processingTitle = document.getElementById("processingTitle");
const processingMessage = document.getElementById("processingMessage");
const processingProgress = document.getElementById("processingProgress");
const processingSuccess = document.getElementById("processingSuccess");
const processingError = document.getElementById("processingError");
const cancelProcessingBtn = document.getElementById("cancelProcessingBtn");

const resetProcessingState = () => {
  processingCancelled = false;
  isProcessing = false;
  if(processingCard){ processingCard.classList.add("hidden"); }
  if(processingSuccess){ processingSuccess.classList.add("hidden"); }
  if(processingError){ processingError.classList.add("hidden"); }
  if(processingProgress){ processingProgress.style.width = "0%"; }
  if(processingTitle){ processingTitle.textContent = "Processing"; }
  if(processingMessage){ processingMessage.textContent = "Preparing your request…"; }
};

const showProcessingState = ({ title, message, progress = 0 }) => {
  if(processingCard){ processingCard.classList.remove("hidden"); }
  if(processingSuccess){ processingSuccess.classList.add("hidden"); }
  if(processingError){ processingError.classList.add("hidden"); }
  if(processingTitle){ processingTitle.textContent = title; }
  if(processingMessage){ processingMessage.textContent = message; }
  if(processingProgress){ processingProgress.style.width = `${Math.max(0, Math.min(100, progress))}%`; }
};

const showProcessingSuccess = (message = "Processing complete.") => {
  if(processingCard){ processingCard.classList.add("hidden"); }
  if(processingError){ processingError.classList.add("hidden"); }
  if(processingSuccess){
    processingSuccess.textContent = message;
    processingSuccess.classList.remove("hidden");
  }
};

const showProcessingError = (message = "Could not complete the request. Please try again.") => {
  if(processingCard){ processingCard.classList.add("hidden"); }
  if(processingSuccess){ processingSuccess.classList.add("hidden"); }
  if(processingError){
    processingError.textContent = message;
    processingError.classList.remove("hidden");
  }
};

if(cancelProcessingBtn){
  cancelProcessingBtn.onclick = () => {
    processingCancelled = true;
    showProcessingError("Processing cancelled.");
  };
}

const insertExtractedTextIntoInput = async (file) => {
  const aiInput = document.getElementById("aiInput");

  if(!aiInput || !file){
    return;
  }

  const existingValue = aiInput.value;
  const trimmedExistingValue = existingValue.trim();
  const isImage = /^image\//.test(file.type || "") || /\.(jpe?g|png|webp)$/i.test(file.name || "");

  showProcessingState({ title: "Extracting text", message: "Processing attached file…", progress: 30 });
  attachmentName.textContent = "Extracting text…";

  try {
    const extractedText = isImage
      ? await imageToText(file)
      : await extractDocumentText(file);

    const normalizedText = String(extractedText || "").trim();

    if(!normalizedText){
      showProcessingError("No text could be extracted from the selected file.");
      attachmentName.textContent = file.name;
      return;
    }

    const insertPrefix = trimmedExistingValue
      ? `${trimmedExistingValue}\n\nExtracted text from ${file.name}:\n`
      : "";
    const insertText = normalizedText;
    const nextValue = `${insertPrefix}${insertText}`;

    aiInput.value = nextValue;
    aiInput.focus();

    const start = insertPrefix.length;
    const end = start + insertText.length;

    aiInput.setSelectionRange(start, end);
    attachmentName.textContent = file.name;
    showProcessingSuccess("Extracted text inserted into the input.");
  } catch (error) {
    console.error(error);
    showProcessingError(error?.message || "Unable to extract text from the selected file.");
    attachmentName.textContent = file.name;
  }
};

if(attachmentInput && attachmentName){
  attachmentInput.onchange = async (event) => {
    const file = event.target.files?.[0] || null;

    if(!file){
      selectedAttachment = null;
      attachmentName.textContent = "No file selected";
      return;
    }

    const validation = validateUploadedFile(file);
    const fileType = detectFileType(file);

    if(!validation.isValid){
      attachmentName.textContent = validation.error;
      attachmentInput.value = "";
      selectedAttachment = null;
      return;
    }

    selectedAttachment = {
      file,
      name: file.name,
      type: fileType.kind,
      extension: fileType.extension,
      mimeType: fileType.mimeType
    };

    attachmentName.textContent = file.name;
    await insertExtractedTextIntoInput(file);
  };
}

/*
AI TOOL CARDS
*/

document
.querySelectorAll("[data-ai-tool]")
.forEach(card => {

card.onclick = () => {

activeTool =
card.dataset.aiTool;

const label =
document.getElementById(
"selectedTool"
);

label.textContent =
`Selected Tool: ${activeTool}`;

runAiTool(activeTool);

};

});

/*
RUN AI TOOL
*/

async function runAiTool(tool){

if(isProcessing){
  return;
}

isProcessing = true;
resetProcessingState();
processingCancelled = false;

const input =
document.getElementById(
"aiInput"
).value.trim();

if(selectedAttachment){
  const validation = validateUploadedFile(selectedAttachment.file);

  if(!validation.isValid){
    isProcessing = false;
    alert(validation.error);
    return;
  }
}

if(!input){
  isProcessing = false;
  alert("Enter some content first.");
  return;
}

showProcessingState({ title: "Processing", message: "Preparing your request…", progress: 10 });

const modal =
document.getElementById(
"aiModal"
);

const attachmentNotice = selectedAttachment
  ? `Attached file: ${selectedAttachment.name}`
  : "No file attached";

const title =
document.getElementById(
"aiModalTitle"
);

const content =
document.getElementById(
"aiModalContent"
);

modal.classList.remove(
"hidden"
);

content.textContent =
"GoNotB Ai Generating";

showProcessingState({ title: "Processing", message: "Running AI tool…", progress: 40 });

try{

let result = "";

switch(tool){

case "summarize":

title.textContent =
"📝 Summary";

result =
await summarizeNote(
"Notes",
input
);

break;

case "quiz":

title.textContent =
"❓ Quiz";

result =
await generateQuiz(
"Quiz",
input
);

break;

case "flashcards":

title.textContent =
"🎴 Flashcards";

result =
await generateFlashcards(
"Flashcards",
input
);

break;

case "explain":

title.textContent =
"📚 Explanation";

result =
await explainNote(
"Topic",
input
);

break;

case "planner":

title.textContent =
"📅 Study Plan";

result =
await mygenerateStudyPlan(
"Study Plan",
input
);

break;

case "rewrite":

title.textContent =
"✍️ Rewritten Notes";

result =
await explainNote(
"Rewrite these notes clearly:",
input
);

break;

default:

result =
"Tool coming soon.";

}

showProcessingState({ title: "Processing", message: "Finishing up…", progress: 90 });

if(processingCancelled){
  return;
}

content.textContent = result;
    showProcessingSuccess("Processing complete.");
  }
  catch(error){
    console.error("AI tool failed:", error?.message || error);
    const message = error?.message || "Could not complete the AI request. Please try again.";
    content.textContent = message;
    showProcessingError(message);
  }
  finally {
      isProcessing = false;
  }
}

/*
CLOSE MODAL
*/

const closeBtn =
document.getElementById(
"closeAiModal"
);

if(closeBtn){

closeBtn.onclick = () => {

document
.getElementById(
"aiModal"
)
.classList.add(
"hidden"
);

};

}

/*
SAVE AI RESULT
*/

const saveBtn =
document.getElementById(
"saveAiResult"
);

if(saveBtn){

saveBtn.onclick = async (event) => {

if(event && event.preventDefault){
  event.preventDefault();
}

const title =

document
.getElementById(
"aiModalTitle"
)
.textContent;

const content =

document
.getElementById(
"aiModalContent"
)
.textContent;

if(
!content ||
content === "GoNotB Ai Generating"
){
return;
}

    try {
      console.log("AI Tools: saving note", { title, content });
      await createNote({ title, content, tag: "AI Tool" });
      saveBtn.textContent = "✅ Saved";
      console.log("AI Tools: save successful");
    } catch (err) {
      console.error("AI Tools: save failed", err);
      saveBtn.textContent = "Failed";
    }

setTimeout(() => {

saveBtn.textContent =
"💾 Save As Note";

},2000);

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

document
.getElementById(
"aiModalContent"
)
.textContent;

if(!text){
return;
}

await navigator
.clipboard
.writeText(text);

copyBtn.textContent =
"✅ Copied";

setTimeout(() => {

copyBtn.textContent =
"📋 Copy";

},2000);

};

}

}

export function mount() {
  bindEvents();
}
