import {
    renderPlatformCards,
    renderPlatformDirectoryBrand,
} from "../components/platforms.js";

export function Platforms() {
    return `
        <section class="platform-directory mx-auto max-w-5xl px-2 py-6 sm:px-4">
            <div class="mb-8">
                <div class="platform-directory-brand">
                    ${renderPlatformDirectoryBrand()}
                    <p class="text-sm font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                        GoNotB ecosystem
                    </p>
                </div>
                <h1 class="text-3xl font-black sm:text-4xl">Explore Our Other Platforms</h1>
                <p class="mt-3 max-w-2xl leading-relaxed text-slate-600 dark:text-slate-300">
                    Discover more ways to learn, get things done, and stay connected. Explore what each platform offers and choose the solution that fits your needs.
                </p>
            </div>
            <section aria-label="Available platforms">
                <h2 class="sr-only">Available platforms</h2>
                <div class="platform-grid">
                    ${renderPlatformCards()}
                </div>
            </section>
        </section>
    `;
}
