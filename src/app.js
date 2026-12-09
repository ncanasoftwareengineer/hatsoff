import { VERSION } from "./version.js";

function loadFontAwesome() {
  if (document.querySelector('link[href*="font-awesome"]')) {
    return;
  }

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css";
  link.crossOrigin = "anonymous";
  link.referrerPolicy = "no-referrer";

  document.head.appendChild(link);
}

async function resolveSession() {
    const cacheKey = `?v=${VERSION}`;
    const [{ getSession }, { router }] = await Promise.all([
        import("./auth/auth.js"),
        import(`./router.js${cacheKey}`)
    ]);

    const session = await getSession();

    return { router, session };
}

async function initializeApp() {
    loadFontAwesome();

    const { router, session } = await resolveSession();

    if (!session) {
        window.location.replace("login.html");
        return;
    }

    if (session.user?.email) {
        localStorage.setItem("gonotb_user_email", session.user.email);
    }

    await router();
    window.addEventListener("hashchange", () => {
        void router();
    });
}

initializeApp().catch((error) => {
    console.error("App initialization failed:", error);
});