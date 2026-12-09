
export function Sidebar(active) {
 
  const links = [

    ["fa-solid fa-house", "Dashboard", "dashboard"],

    ["fa-solid fa-sticky-note", "Notes", "notes"],

    ["fa-solid fa-clone", "Flashcards", "flashcards"],

    ["fa-solid fa-robot", "AI Tools", "ai-tools"],

    ["fa-solid fa-calendar-days", "Planner", "planner"],

    ["fa-solid fa-arrow-up-right-from-square", "Our Platforms", "platforms"],

    ["fa-solid fa-chart-line", "Analytics", "analytics"]

  ];

  const navigation = links
    .map(link => {

      const isActive =
        active === link[2];

      return `

      <button

      type="button"

      data-route="${link[2]}"

      ${isActive ? 'aria-current="page"' : ''}

      class="

      w-full

      flex

      items-center

      gap-3

      min-w-0

      px-4

      py-4

      rounded-xl

      transition

      ${isActive
        ? "bg-indigo-500 text-white"
       : `
bg-slate-100
text-slate-700
hover:bg-slate-200
dark:bg-slate-800
dark:text-slate-300
dark:hover:bg-slate-700
`}

      ">

      <i class="${link[0]} text-lg" aria-hidden="true"></i>

      <span>${link[1]}</span>

      </button>

      `;
    })
    .join("");

  return `

  <div
    id="mobileSidebarOverlay"
    class="fixed inset-0 z-40 hidden bg-slate-950/40 backdrop-blur-[2px] md:hidden"
  ></div>

  <!-- Mobile Sidebar -->

  <aside

  id="mobileSidebar"

  class="

  fixed

  top-0

  left-0

  z-50

  overflow-y-auto

  w-[85vw]

  max-w-[18rem]

  h-screen

 bg-white
dark:bg-slate-950
border-r
border-slate-200
dark:border-slate-800

  p-6

  transform

  -translate-x-full

  transition-transform

  duration-300

  md:hidden

  "

  >

    <div class="

    flex

    justify-between

    items-center

    mb-8

    ">

      <h2 class="

      text-white

      text-2xl

      font-black

      ">

GoNotB

      </h2>

      <button

      type="button"

      id="closeSidebarBtn"

      aria-label="Close navigation menu"

      class="

     text-slate-900
dark:text-white

      text-3xl

      "

      >

      ✕

      </button>

    </div>

    <nav role="navigation" aria-label="Primary navigation" class="space-y-3">

      ${navigation}

    </nav>

  </aside>



  <!-- Desktop Sidebar -->

  <aside class="

  hidden

  md:flex

  fixed

  left-0

  top-0

  h-screen

  overflow-y-auto

  w-72

  bg-white
dark:bg-slate-950
border-r
border-slate-200
dark:border-slate-800

  flex-col

  p-6

  "

  >

    <h2 class="

    text-slate-900
dark:text-white

    text-3xl

    font-black

    mb-10

    ">

    GoNotB

    </h2>

    <nav role="navigation" aria-label="Primary navigation" class="space-y-3">

      ${navigation}

    </nav>

  </aside>

  `;
}