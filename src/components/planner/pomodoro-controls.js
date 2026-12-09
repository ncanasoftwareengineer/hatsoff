/*
===========================================
GoNotB Pomodoro Controls
Smooth UI Version
===========================================
*/

import {
  startPomodoro,
  pausePomodoro,
  resetPomodoro,
  skipPomodoroPhase,
  switchToFocus,
  switchToShortBreak,
  switchToLongBreak,
  getPomodoroState
} from "../../modules/pomodoro-timer.js";


export function createPomodoroControls(
  containerId,
  actions={}
){

  const container =
    document.getElementById(containerId);


  if(!container){

    return null;

  }


  container.innerHTML = `

<div
class="
space-y-6
"
>


<div
class="
grid
grid-cols-2
md:grid-cols-4
gap-4
"
>


<button
id="pomodoroStart"
class="
group
py-4
rounded-2xl
bg-gradient-to-r
from-indigo-500
to-purple-600
text-white
font-black
shadow-lg
hover:shadow-2xl
hover:-translate-y-1
active:scale-95
transition-all
duration-300
"
>
▶ Start
</button>


<button
id="pomodoroPause"
class="
group
py-4
rounded-2xl
bg-gradient-to-r
from-yellow-400
to-orange-500
text-white
font-black
shadow-lg
hover:shadow-2xl
hover:-translate-y-1
active:scale-95
transition-all
duration-300
"
>
⏸ Pause
</button>


<button
id="pomodoroReset"
class="
py-4
rounded-2xl
bg-gradient-to-r
from-red-500
to-pink-600
text-white
font-black
shadow-lg
hover:shadow-2xl
hover:-translate-y-1
active:scale-95
transition-all
duration-300
"
>
↺ Reset
</button>


<button
id="pomodoroSkip"
class="
py-4
rounded-2xl
bg-gradient-to-r
from-emerald-500
to-teal-600
text-white
font-black
shadow-lg
hover:shadow-2xl
hover:-translate-y-1
active:scale-95
transition-all
duration-300
"
>
⏭ Skip
</button>


</div>



<div
class="
grid
grid-cols-3
gap-3
"
>


<button
data-mode="focus"
class="
pomodoro-mode
py-3
rounded-xl
font-bold
transition-all
duration-300
hover:-translate-y-1
active:scale-95
"
>
🍅 Focus
</button>


<button
data-mode="shortBreak"
class="
pomodoro-mode
py-3
rounded-xl
font-bold
transition-all
duration-300
hover:-translate-y-1
active:scale-95
"
>
☕ Short
</button>


<button
data-mode="longBreak"
class="
pomodoro-mode
py-3
rounded-xl
font-bold
transition-all
duration-300
hover:-translate-y-1
active:scale-95
"
>
🌙 Long
</button>


</div>


</div>

`;



  bindEvents();


  updateButtons();


  return {

    update(){

      updateButtons();

    }

  };


}



function bindEvents(){


document
.getElementById("pomodoroStart")
?.addEventListener(
"click",
()=>startPomodoro()
);



document
.getElementById("pomodoroPause")
?.addEventListener(
"click",
()=>pausePomodoro()
);



document
.getElementById("pomodoroReset")
?.addEventListener(
"click",
()=>resetPomodoro()
);



document
.getElementById("pomodoroSkip")
?.addEventListener(
"click",
()=>skipPomodoroPhase()
);



document
.querySelectorAll(".pomodoro-mode")
.forEach(btn=>{


btn.onclick=()=>{


switch(btn.dataset.mode){


case "focus":

switchToFocus();

break;


case "shortBreak":

switchToShortBreak();

break;


case "longBreak":

switchToLongBreak();

break;


}


};


});


}



function updateButtons(){


const state =
getPomodoroState();


const start =
document.getElementById(
"pomodoroStart"
);


const pause =
document.getElementById(
"pomodoroPause"
);



if(start){

start.disabled =
state.running;


start.classList.toggle(
"opacity-50",
state.running
);

}



if(pause){

pause.disabled =
!state.running;


pause.classList.toggle(
"opacity-50",
!state.running
);

}


}