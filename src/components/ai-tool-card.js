export function AiToolCard(

icon,
title,
description,
tool

){

return `

<button

data-ai-tool="${tool}"

class="
w-full
bg-white
dark:bg-slate-900
rounded-3xl
p-6
shadow-xl
text-left
hover:scale-[1.02]
transition-all
"

>

<div class="
text-5xl
mb-4
">
${icon}
</div>

<h3 class="
text-2xl
font-bold
mb-2
">
${title}
</h3>

<p class="
text-slate-500
">
${description}
</p>

</button>

`;

}