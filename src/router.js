
import { VERSION } from "./version.js";
import { Navbar } from "./components/navbar.js";
import { Sidebar } from "./components/sidebar.js?v=1.0.11";
import { Footer } from "./components/footer.js";

import { AiModal } from "./components/ai-modal.js";
import { Theme } from "./modules/theme.js";
import { logout } from "./auth/auth.js";
import { createSimpleCache } from "./utils/performance.js";

const routeConfig = {
    dashboard: { path: "./views/dashboard.js", exportName: "Dashboard" },
    notes: { path: "./views/notes.js", exportName: "Notes" },
    planner: { path: "./views/planner.js", exportName: "Planner" },
    platforms: { path: "./views/platforms.js", exportName: "Platforms" },
    flashcards: { path: "./views/flashcards.js", exportName: "Flashcards" },
    "ai-tools": { path: "./views/ai-tools.js", exportName: "AiTools" },
    analytics: { path: "./views/analytics.js", exportName: "Analytics" }
};

let shellMounted = false;
let routeRenderToken = 0;
const routeCache = createSimpleCache({ maxEntries: 10, ttlMs: 30 * 60 * 1000 });
const routeModulePromises = new Map();

/**
 * Measures the navbar's actual height and applies it as a CSS variable
 * for proper content offset. This ensures content never overlaps the fixed navbar.
 */
function applyNavbarOffset() {
    const navbar = document.querySelector("header");
    const main = document.querySelector("main#view");

    if (navbar && main) {
        const navbarHeight = navbar.offsetHeight;
        // Set CSS variable for potential use in stylesheets
        document.documentElement.style.setProperty("--navbar-height", `${navbarHeight}px`);
        // Apply margin-top directly to main content
        main.style.marginTop = `${navbarHeight}px`;
    }
}

function renderShell(content, activeRoute = "dashboard") {
    return `
    <div class="min-h-screen bg-slate-100 dark:bg-slate-950">
        ${Sidebar(activeRoute)}
        ${Navbar()}
        <div class="md:ml-72">
            <main id="view" class="p-6" role="main" aria-live="polite" aria-label="Page content">
                ${content}
            </main>
            ${Footer()}
        </div>
        ${AiModal()}
    </div>
    `;
}

async function loadRouteModule(routeName) {
    const route = routeConfig[routeName] || routeConfig.dashboard;
    const cacheKey = `${routeName}:${VERSION}`;

    if (routeCache.get(cacheKey)) {
        return routeCache.get(cacheKey);
    }

    if (routeModulePromises.has(cacheKey)) {
        return routeModulePromises.get(cacheKey);
    }

    const loadPromise = (async () => {
        const module = await import(`${route.path}?v=${VERSION}`);
        const View = module[route.exportName];
        const result = { module, View };
        routeCache.set(cacheKey, result);
        return result;
    })();

    routeModulePromises.set(cacheKey, loadPromise);
    try {
        return await loadPromise;
    } finally {
        routeModulePromises.delete(cacheKey);
    }
}

export async function router() {
    const app = document.getElementById("app");

    if (!app) {
        return;
    }

    const renderToken = ++routeRenderToken;
    const hash = window.location.hash.replace("#", "") || "dashboard";
    const routeName = routeConfig[hash]
        ? hash
        : hash.startsWith("group-details/")
            ? "group-details"
            : "dashboard";

    const main = app.querySelector("#view");
    if (!shellMounted) {
        app.innerHTML = renderShell(`
            <section class="animate-pulse p-6" aria-live="polite" aria-label="Loading page">
                <div class="h-10 w-64 rounded-xl bg-slate-200 dark:bg-slate-800"></div>
                <div class="mt-6 h-32 rounded-3xl bg-slate-200 dark:bg-slate-800"></div>
            </section>
        `, routeName);
        shellMounted = true;
        setupNavigation();
    } else if (main) {
        main.innerHTML = `
            <section class="animate-pulse p-6" aria-live="polite" aria-label="Loading ${routeName}">
                <div class="h-10 w-64 rounded-xl bg-slate-200 dark:bg-slate-800"></div>
                <div class="mt-6 h-32 rounded-3xl bg-slate-200 dark:bg-slate-800"></div>
            </section>
        `;
        updateActiveNavigation(routeName);
    }

    if (hash.startsWith("group-details/")) {
        const id = hash.split("/")[1];
        const view = app.querySelector("#view");
        if (view) view.innerHTML = `
            <h1 class="text-2xl font-bold">Group Details</h1>
            <p class="mt-2 text-slate-500">Group ID: ${id}</p>
        `;

        applyNavbarOffset();
        Theme();
        return;
    }

    const route = routeConfig[hash] || routeConfig.dashboard;
    const resolvedRouteName = Object.keys(routeConfig).find((path) => routeConfig[path] === route) || "dashboard";
    const { module, View } = await loadRouteModule(routeName);
    const viewHTML = typeof View === "function" ? await View() : "";

    if (renderToken !== routeRenderToken) {
        return;
    }

    const activeView = app.querySelector("#view");
    if (activeView) {
        activeView.innerHTML = viewHTML;
    }
    updateActiveNavigation(resolvedRouteName);

    applyNavbarOffset();
    Theme();

    // If the view exports a mount function, run it after render so dynamic UI works
    if (module?.mount) {
        try {
            module.mount();
        } catch (error) {
            console.error("Error mounting route:", error);
        }
    }
}

function prefetchRoute(routeName) {
    void loadRouteModule(routeName).catch((error) => {
        console.warn(`Route prefetch failed for "${routeName}":`, error);
    });
}

function updateActiveNavigation(activeRoute) {
    document.querySelectorAll("[data-route]").forEach((button) => {
        const isActive = button.dataset.route === activeRoute;
        button.classList.toggle("bg-indigo-500", isActive);
        button.classList.toggle("text-white", isActive);
        if (isActive) {
            button.setAttribute("aria-current", "page");
        } else {
            button.removeAttribute("aria-current");
        }
    });
}

function setupNavigation() {
    const mobileMenuBtn = document.getElementById("mobileMenuBtn");
    const closeSidebarBtn = document.getElementById("closeSidebarBtn");
    const mobileSidebar = document.getElementById("mobileSidebar");
    const mobileSidebarOverlay = document.getElementById("mobileSidebarOverlay");
    const profileBtn = document.getElementById("profileBtn");
    const profileMenu = document.getElementById("profileMenu");
    const profileOverlay = document.getElementById("profileOverlay");
    const logoutBtn = document.getElementById("logoutBtn");
    const openProfile = document.getElementById("openProfile");

    const openMobileSidebar = () => {
        mobileSidebar?.classList.remove("-translate-x-full");
        mobileSidebarOverlay?.classList.remove("hidden");
        document.body.classList.add("overflow-hidden");
    };

    const closeMobileSidebar = () => {
        mobileSidebar?.classList.add("-translate-x-full");
        mobileSidebarOverlay?.classList.add("hidden");
        document.body.classList.remove("overflow-hidden");
    };

    const closeProfileMenu = () => {
        profileMenu?.classList.add("hidden");
        profileOverlay?.classList.add("hidden");
    };

    const handleKeydown = (event) => {
        if (event.key === "Escape") {
            closeMobileSidebar();
        }
    };

    const handleDocumentClick = (event) => {
        if (
            profileMenu &&
            !profileMenu.classList.contains("hidden") &&
            !profileMenu.contains(event.target) &&
            event.target !== profileBtn
        ) {
            closeProfileMenu();
        }
    };

    mobileMenuBtn?.addEventListener("click", openMobileSidebar);
    closeSidebarBtn?.addEventListener("click", closeMobileSidebar);
    mobileSidebarOverlay?.addEventListener("click", closeMobileSidebar);

    document.addEventListener("keydown", handleKeydown);

    const routeButtons = document.querySelectorAll("[data-route]");
    const routePreloadHandlers = [];

    routeButtons.forEach((button) => {
        const preloadRoute = () => prefetchRoute(button.dataset.route);
        routePreloadHandlers.push([button, preloadRoute]);
        button.addEventListener("pointerenter", preloadRoute, { once: true });
        button.addEventListener("focus", preloadRoute, { once: true });

        button.addEventListener("click", (event) => {
            if (button.dataset.route) {
                event.preventDefault();
                window.location.hash = button.dataset.route;
                closeMobileSidebar();
            }
        });
    });

    if (profileBtn && profileMenu) {
        profileBtn.addEventListener("click", (event) => {
            event.stopPropagation();
            const isHidden = profileMenu.classList.contains("hidden");

            if (isHidden) {
                profileMenu.classList.remove("hidden");
                profileOverlay?.classList.remove("hidden");
            } else {
                closeProfileMenu();
            }
        });

        profileOverlay?.addEventListener("click", closeProfileMenu);
        document.addEventListener("click", handleDocumentClick);
    }

    openProfile?.addEventListener("click", (event) => {
        event.preventDefault();
        window.location.hash = "profile";
    });

    logoutBtn?.addEventListener("click", async (event) => {
        event.preventDefault();
        try {
            await logout();
        } catch (error) {
            console.error("Logout failed:", error);
        }
        window.location.href = "login.html";
    });

}