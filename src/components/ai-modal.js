export function AiModal() {

return `

<div
id="aiModal"
class="
hidden
fixed
inset-0
z-50
bg-black/50
backdrop-blur-sm
flex
items-center
justify-center
p-4
"
>

<div
class="
bg-white
dark:bg-slate-900
w-full
max-w-[min(92vw,42rem)]
xl:max-w-3xl
rounded-3xl
shadow-2xl
overflow-hidden
min-w-0
box-border
"
>

<div
class="
flex
justify-between
items-center
p-6
border-b
border-slate-200
dark:border-slate-800
"
>

<h2
id="aiModalTitle"
class="
text-2xl
font-bold
"
>
AI Result
</h2>

<button
id="closeAiModal"
class="
text-2xl
"
>
✖
</button>

</div>

<div
id="aiModalContent"
class="
p-6
max-h-[60vh]
overflow-y-auto
whitespace-pre-wrap
leading-7
break-words
min-w-0
"
style="overflow-wrap:anywhere;word-break:break-word;"
>

Waiting for AI...

</div>

<div
class="
flex
flex-wrap
gap-3
p-6
border-t
border-slate-200
dark:border-slate-800
"
>

<button
type="button"
id="copyAiResult"
class="
px-5
py-3
rounded-xl
bg-indigo-500
text-white
"
>
📋 Copy
</button>

<button
type="button"
id="saveAiResult"
class="
px-5
py-3
rounded-xl
bg-emerald-500
text-white
"
>
💾 Save As Note
</button>

</div>

</div>

</div>

`;

}