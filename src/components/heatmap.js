export function Heatmap(){


return `


<div class="

grid

grid-cols-10

gap-2

mt-5

">


${
Array(70)
.fill("")
.map(()=>`

<div class="

h-6

rounded-lg

bg-indigo-500/30

hover:bg-indigo-500

transition

cursor-pointer

">

</div>

`)
.join("")
}


</div>


`;

}