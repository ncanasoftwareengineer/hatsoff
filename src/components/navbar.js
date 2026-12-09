export function Navbar() {
  const email = (typeof localStorage !== "undefined" ? localStorage.getItem("gonotb_user_email") : "") || "";
  const initial = email ? email.trim().charAt(0).toUpperCase() : "A";

  return `

  <header class="

  h-20

  flex

  items-center

  justify-between

  px-3

  sm:px-6

  bg-white

  dark:bg-slate-900

  border-b

  dark:border-slate-800

  shadow-sm

  fixed

  left-0

  md:left-72

  right-0

  top-0

  z-50

  "

  role="banner"

  style="box-sizing: border-box;"

  >


    <div class="flex min-w-0 items-center gap-2 sm:gap-4">

      <button

      type="button"

      id="mobileMenuBtn"

      aria-label="Open navigation menu"

      aria-controls="mobileSidebar mobileSidebarOverlay"

      aria-expanded="false"

      class="

      md:hidden

      w-10

      h-10

      rounded-xl

      bg-slate-200

      dark:bg-slate-800

      "

      >

      ☰

      </button>

      <div class="flex min-w-0 items-center gap-2 sm:gap-3">

        <img
          src="./src/images/logo.webp"
          alt="GoNotB logo"
          class="h-6 w-6 rounded-lg object-cover shadow-sm sm:h-7 sm:w-7 md:h-8 md:w-8"
        />

        <div class="min-w-0">

          <div class="flex items-center gap-2">

            <h1 class="

            text-base

            sm:text-2xl

            font-black

            truncate

            ">

            GoNotB

            </h1>

            <div class="relative">
              <button type="button" id="profileBtn" aria-label="Open profile" aria-haspopup="true" aria-controls="profileMenu" aria-expanded="false" class="

              w-10

              h-10

              sm:w-11

              sm:h-11

              rounded-full

              text-white

              flex

              items-center

              justify-center

              text-sm

              font-semibold

              shadow-lg

              ring-2

              ring-white

              dark:ring-slate-800

              "
              style="background-color: #facc15; color: #ffffff; border-radius: 9999px 9999px 9999px 0; padding: 0.35rem;">

              ${initial}

              </button>

              <div id="profileOverlay" class="fixed inset-0 z-40 hidden bg-slate-950/20 backdrop-blur-[2px]"></div>

              <div id="profileMenu" class="fixed left-1/2 top-1/2 z-[60] hidden w-[min(92vw,22rem)] max-w-[calc(100vw-1rem)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[28px] border border-slate-200/80 bg-white/90 p-3 shadow-[0_24px_80px_rgba(15,23,42,0.22)] backdrop-blur-[16px] dark:border-slate-700 dark:bg-slate-900/90 dark:shadow-[0_24px_80px_rgba(2,6,23,0.45)]" style="backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);">
                <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-yellow-400 to-emerald-400"></div>
                <div class="rounded-[20px] border border-slate-100 bg-gradient-to-r from-slate-50 via-white to-slate-100 px-4 py-4 shadow-sm dark:border-slate-800 dark:from-slate-800/70 dark:via-slate-900 dark:to-slate-800/70">
                  <div class="flex items-center gap-3">
                    <div class="flex h-12 w-12 items-center justify-center rounded-full text-sm font-semibold text-white shadow-lg" style="background-color: #facc15; color: #ffffff; border-radius: 9999px 9999px 9999px 0; padding: 0.35rem;">
                      ${initial}
                    </div>
                    <div>
                      <p class="font-semibold text-slate-900 dark:text-white">Welcome back</p>
                      <p class="text-sm text-slate-700 dark:text-slate-300">Manage your account</p>
                    </div>
                  </div>
                </div>
                <div class="mt-3 space-y-1.5">
                  <button type="button" id="openProfile" class="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-900 transition hover:bg-slate-100 hover:text-slate-950 dark:text-white dark:hover:bg-slate-800 dark:hover:text-white">
                    <i class="fa-solid fa-user" aria-hidden="true"></i>
                    <span>Open profile</span>
                  </button>
                  <button type="button" id="logoutBtn" class="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-900 transition hover:bg-slate-100 hover:text-slate-950 dark:text-white dark:hover:bg-slate-800 dark:hover:text-white">
                    <i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            </div>

          </div>

          <p class="

          text-xs

          sm:text-sm

          text-slate-500

          ">

          Learn smarter

          </p>

        </div>

      </div>

    </div>

    <div class="flex items-center gap-1.5 sm:gap-4">

      <button type="button" id="themeToggle" aria-label="Toggle theme" class="

      w-9

      h-9

      sm:w-10

      sm:h-10

      rounded-full

      bg-sky-400

      flex

      items-center

      justify-center

      shadow-sm

      ">

      <i id="themeIcon" class="fa-solid fa-moon text-lg text-white"></i>

      </button>



    </div>

  </header>

  `;
}