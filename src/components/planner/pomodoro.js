/*
===========================================
GoNotB Pomodoro UI
Premium UI Version
File:
src/components/planner/pomodoro.js
===========================================
*/


import {

subscribePomodoro,

startPomodoro,

pausePomodoro,

resetPomodoro,

skipPomodoroPhase,

switchToFocus,

switchToShortBreak,

switchToLongBreak,

formatPomodoroTime,

TIMER_MODE

}

from "../../modules/pomodoro-timer.js";



import {

createPomodoroProgress

}

from "./pomodoro-progress.js";



import {

createPomodoroControls

}

from "./pomodoro-controls.js";




let progress = null;


let controls = null;


let initialized = false;




function modeTitle(mode){


switch(mode){


case TIMER_MODE.FOCUS:

return "🎯 Focus Session";



case TIMER_MODE.SHORT_BREAK:

return "☕ Short Break";



case TIMER_MODE.LONG_BREAK:

return "🌴 Long Break";



default:

return "🍅 Pomodoro";

}


}




export function Pomodoro(){


return `


<section

class="

relative

overflow-hidden

rounded-3xl

w-full

max-w-full

box-border

shadow-2xl

border

border-slate-200

dark:border-slate-800

bg-white

dark:bg-slate-900

animate-[fadeIn_.5s_ease]

"

>


<div

class="

absolute

inset-0

bg-gradient-to-br

from-red-500/10

via-orange-500/10

to-pink-500/10

pointer-events-none

"

></div>



<div

class="

relative

bg-gradient-to-r

from-red-500

via-orange-500

to-pink-500

text-white

p-4

sm:p-8

"

>


<h2

class="

text-4xl

font-black

tracking-tight

"

>

🍅 Pomodoro Timer

</h2>



<p

class="

mt-3

text-lg

opacity-90

"

>

Stay focused using structured study sessions.

</p>



</div>



<div

class="

relative

p-6

md:p-10

space-y-10

"

>


<div

class="

flex

flex-wrap

justify-center

gap-3

"

>


<button

id="focusModeBtn"

class="

pomodoro-mode

px-6

py-3

rounded-2xl

bg-red-500

text-white

font-bold

shadow-lg

hover:-translate-y-1

active:scale-95

transition-all

duration-300

"

>

🍅 Focus

</button>



<button

id="shortBreakBtn"

class="

pomodoro-mode

px-6

py-3

rounded-2xl

bg-slate-200

dark:bg-slate-800

font-bold

shadow

hover:-translate-y-1

active:scale-95

transition-all

duration-300

"

>

☕ Short Break

</button>



<button

id="longBreakBtn"

class="

pomodoro-mode

px-6

py-3

rounded-2xl

bg-slate-200

dark:bg-slate-800

font-bold

shadow

hover:-translate-y-1

active:scale-95

transition-all

duration-300

"

>

🌴 Long Break

</button>



</div>
<div

class="

flex

justify-center

"

>

<div

id="pomodoroProgressContainer"

>

</div>

</div>




<div

class="

text-center

space-y-4

"

>


<h3

id="pomodoroModeTitle"

class="

text-3xl

font-black

"

>

🎯 Focus Session

</h3>



<div

id="pomodoroTime"

class="

text-7xl

md:text-8xl

font-black

tracking-widest

tabular-nums

animate-pulse

"

>

25:00

</div>



<div

id="pomodoroSessions"

class="

text-slate-500

dark:text-slate-400

font-medium

"

>

Completed Sessions: 0

</div>



</div>




<div

id="pomodoroControlsContainer"

>

</div>



</div>



</section>


`;

}





function updateModeButtons(mode){


const buttons = [


document.getElementById(
"focusModeBtn"
),


document.getElementById(
"shortBreakBtn"
),


document.getElementById(
"longBreakBtn"
)


];



buttons.forEach(button=>{


if(!button) return;



button.classList.remove(


"bg-red-500",

"bg-green-500",

"bg-blue-500",

"text-white"


);



button.classList.add(


"bg-slate-200",

"dark:bg-slate-800"


);



});





if(mode === TIMER_MODE.FOCUS){


const button =
document.getElementById(
"focusModeBtn"
);


button?.classList.remove(
"bg-slate-200"
);


button?.classList.add(

"bg-red-500",

"text-white"

);


}




if(mode === TIMER_MODE.SHORT_BREAK){


const button =
document.getElementById(
"shortBreakBtn"
);


button?.classList.remove(
"bg-slate-200"
);


button?.classList.add(

"bg-green-500",

"text-white"

);


}




if(mode === TIMER_MODE.LONG_BREAK){


const button =
document.getElementById(
"longBreakBtn"
);


button?.classList.remove(
"bg-slate-200"
);


button?.classList.add(

"bg-blue-500",

"text-white"

);


}


}





function renderState(state){


const time =
document.getElementById(
"pomodoroTime"
);


const title =
document.getElementById(
"pomodoroModeTitle"
);


const sessions =
document.getElementById(
"pomodoroSessions"
);



if(time){

time.textContent =

formatPomodoroTime(

state.secondsRemaining

);

}



if(title){

title.textContent =

modeTitle(

state.mode

);

}



if(sessions){

sessions.textContent =

`Completed Sessions: ${state.completedSessions}`;

}



updateModeButtons(
state.mode
);



if(progress){

progress.update(
state
);

}



if(controls){

controls.update(
state
);

}


}
export function initPomodoro(){

  if (!initialized) {
    subscribePomodoro(
      renderState
    );
    initialized = true;
  }

  progress = createPomodoroProgress(
    "pomodoroProgressContainer"
  );

  controls = createPomodoroControls(
    "pomodoroControlsContainer",
    {
      onStart:startPomodoro,
      onPause:pausePomodoro,
      onReset:resetPomodoro,
      onSkip:skipPomodoroPhase
    }
  );

}




function bindModeEvents(){


const focusBtn =

document.getElementById(

"focusModeBtn"

);



const shortBtn =

document.getElementById(

"shortBreakBtn"

);



const longBtn =

document.getElementById(

"longBreakBtn"

);




if(focusBtn){


focusBtn.onclick = ()=>{


switchToFocus();


};


}




if(shortBtn){


shortBtn.onclick = ()=>{


switchToShortBreak();


};


}




if(longBtn){


longBtn.onclick = ()=>{


switchToLongBreak();


};


}



}




export function mountPomodoro(){


initPomodoro();


bindModeEvents();


}




export function destroyPomodoroUI(){


initialized = false;


progress = null;


controls = null;


}
function showPomodoroCelebration(){

const container =
document.getElementById(
"pomodoroProgressContainer"
);


if(!container) return;


const celebration =
document.createElement("div");


celebration.className = `

fixed

inset-0

z-50

flex

items-center

justify-center

pointer-events-none

`;


celebration.innerHTML = `

<div

class="

bg-white

dark:bg-slate-900

rounded-3xl

shadow-2xl

p-8

text-center

animate-bounce

"

>

<div

class="

text-6xl

mb-4

"

>

🎉

</div>


<h2

class="

text-3xl

font-black

"

>

Session Complete!

</h2>


<p

class="

text-slate-500

mt-2

"

>

Great work. Time for the next phase.

</p>


</div>

`;


document.body.appendChild(
celebration
);



setTimeout(()=>{


celebration.remove();


},3000);


}
