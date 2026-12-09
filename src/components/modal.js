export function AIModal(){


return `


<div

id="aiModal"

class="

hidden

fixed

inset-0

bg-black/50

flex

items-center

justify-center

z-50

">


<div class="

bg-white

dark:bg-slate-900

rounded-3xl

p-4

sm:p-8

w-full

max-w-[min(92vw,24rem)]

box-border

">


<h2 class="text-2xl font-bold">

🤖 AI Summary

</h2>


<p id="summaryText"

class="

mt-5

text-slate-500

">

Waiting for summary...

</p>



<button

id="closeAI"

class="

mt-6

px-5

py-3

rounded-full

bg-indigo-500

text-white

">

Close

</button>



</div>


</div>


`;

}