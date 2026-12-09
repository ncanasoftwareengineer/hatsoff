export function Footer() {
  const year = new Date().getFullYear();

  return `
    <footer class="border-t border-slate-200/80 bg-white/80 px-6 py-4 text-sm text-slate-500 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80 dark:text-slate-400">
      <div class="flex flex-col items-center justify-between gap-2 sm:flex-row sm:justify-center">
        <span>
          Crafted with <span class="text-rose-500">♥</span> in ${year}
        </span>
        <span>
          © ${year} GoNotB
        </span>
      </div>
    </footer>
  `;
}
