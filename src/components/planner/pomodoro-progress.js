/*
===========================================
GoNotB Pomodoro Progress
Premium Animated Ring
File:
src/components/planner/pomodoro-progress.js
===========================================
*/


import {
  getPomodoroState,
  formatPomodoroTime
}
from "../../modules/pomodoro-timer.js";



export function createPomodoroProgress(containerId){


const container =
document.getElementById(containerId);



if(!container){

return null;

}



function render(){


const state =
getPomodoroState();



const totalSeconds =
state.totalSeconds || 
(
state.secondsRemaining
+
1
);



const remainingSeconds =
state.secondsRemaining;



const percentage =

Math.min(

100,

Math.max(

0,

(
remainingSeconds
/
totalSeconds

)

*

100

)

);



const radius = 90;



const circumference =

2 *

Math.PI *

radius;



const offset =

circumference -

(
percentage / 100
)

*

circumference;



const colors =
getModeColors(state.mode);



container.innerHTML = `


<div

class="
bg-white
dark:bg-slate-900
rounded-3xl
shadow-xl
p-4
sm:p-8
flex
flex-col
items-center
w-full
max-w-full
box-border
"

>



<div

class="
relative
w-full
max-w-[18rem]
aspect-square
flex
items-center
justify-center
"

>



<div

class="
absolute
w-52
h-52
rounded-full
${colors.glow}
animate-pulse
"

>

</div>




<svg

width="260"

height="260"

class="
absolute
-rotate-90
"

>


<defs>


<linearGradient

id="pomodoroGradient"

x1="0%"

y1="0%"

x2="100%"

y2="100%"

>


<stop

offset="0%"

stop-color="${colors.start}"

/>


<stop

offset="100%"

stop-color="${colors.end}"

/>


</linearGradient>



<filter

id="pomodoroGlow"

>


<feGaussianBlur

stdDeviation="5"

/>


</filter>


</defs>




<circle

cx="130"

cy="130"

r="${radius}"

stroke="currentColor"

stroke-width="14"

fill="none"

class="
text-slate-200
dark:text-slate-700
"

/>





<circle

cx="130"

cy="130"

r="${radius}"

stroke="url(#pomodoroGradient)"

stroke-width="14"

fill="none"

stroke-linecap="round"

stroke-dasharray="${circumference}"

stroke-dashoffset="${offset}"

filter="url(#pomodoroGlow)"

class="
transition-all
duration-1000
ease-linear
"

/>

<circle

cx="${
130 +
radius *
Math.cos(
(
(percentage / 100) *
Math.PI *
2
)
-
Math.PI / 2
)

}"

cy="${
130 +
radius *
Math.sin(
(
(percentage / 100) *
Math.PI *
2
)
-
Math.PI / 2
)

}"

r="8"

fill="${colors.dot}"

class="
transition-all
duration-1000
ease-linear
"

filter="url(#pomodoroGlow)"

/>
<circle

cx="${
130 +
radius *
Math.cos(
(
(percentage / 100) *
Math.PI *
2
)
-
Math.PI / 2
)

}"

cy="${
130 +
radius *
Math.sin(
(
(percentage / 100) *
Math.PI *
2
)
-
Math.PI / 2
)

}"

r="18"

fill="${colors.dot}"

opacity="0.15"

class="
animate-ping
"

/>
<circle

cx="${
130 +
radius *
Math.cos(
(
(percentage / 100) *
Math.PI *
2
)
-
Math.PI / 2
)

}"

cy="${
130 +
radius *
Math.sin(
(
(percentage / 100) *
Math.PI *
2
)
-
Math.PI / 2
)

}"

r="11"

fill="${colors.dot}"

opacity="0.35"

class="
transition-all
duration-1000
ease-linear
"

/>
</svg>





<div

class="
relative
z-10
text-center
"

>


<div

id="pomodoroTime"

class="
text-6xl
font-black
tracking-widest
tabular-nums
"

>

${formatPomodoroTime(
remainingSeconds
)}

</div>



<div

class="
mt-3
font-bold
text-slate-500
"

>

${Math.round(100-percentage)}% Copmlete

</div>


</div>




</div>





<div

class="
mt-8
text-center
"

>


<h3

class="
text-2xl
font-black
"

>

${modeLabel(state.mode)}

</h3>



<p

class="
text-slate-500
mt-2
"

>

Completed Sessions:
${state.completedSessions}

</p>


</div>



</div>


`;

}


render();



return {

update(){

render();

}

};


}




function modeLabel(mode){


switch(mode){


case "focus":

return "🎯 Focus Session";


case "shortBreak":

return "☕ Short Break";


case "longBreak":

return "🌴 Long Break";


default:

return "🍅 Pomodoro";


}


}




function getModeColors(mode){


if(mode==="focus"){

return {

start:"#ef4444",

end:"#ec4899",

dot:"#ffffff",

glow:"bg-red-500/20"

};

}



if(mode==="shortBreak"){

return {

start:"#22c55e",

end:"#14b8a6",

dot:"#ffffff",

glow:"bg-green-500/20"

};

}



return {

start:"#3b82f6",

end:"#8b5cf6",

dot:"#ffffff",

glow:"bg-blue-500/20"

};


}