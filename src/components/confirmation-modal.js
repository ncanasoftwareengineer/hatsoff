let currentTriggerElement = null;
let modalRoot = null;
let resolveCurrent = null;
let confirmAction = null;

function createModalRoot() {
  modalRoot = document.createElement("div");
  modalRoot.id = "deleteConfirmationModal";
  modalRoot.className = "hidden fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto";
  modalRoot.innerHTML = `
    <div
      class="relative w-full max-w-md rounded-[1.75rem] border border-slate-200/70 bg-white dark:border-slate-700/70 dark:bg-slate-900 p-6 shadow-2xl shadow-slate-950/20 transform opacity-0 scale-95 transition duration-200 ease-out"
      role="dialog"
      aria-modal="true"
      aria-labelledby="deleteConfirmationModalTitle"
      aria-describedby="deleteConfirmationModalMessage"
      data-modal-content
    >
      <div class="flex flex-col items-center text-center">
        <div class="flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600 shadow-inner mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="h-8 w-8" fill="currentColor">
            <path d="M11.001 2.998c-5.523 0-9.999 4.477-9.999 10s4.476 10 9.999 10c5.522 0 9.999-4.477 9.999-10s-4.477-10-9.999-10zm0 18c-4.411 0-8.001-3.589-8.001-8s3.59-8 8.001-8c4.412 0 8.001 3.589 8.001 8s-3.589 8-8.001 8zm-.999-3h2v2h-2v-2zm0-10h2v8h-2v-8z"/>
          </svg>
        </div>
        <h2 id="deleteConfirmationModalTitle" class="text-2xl font-bold text-slate-900 dark:text-white">Delete Item?</h2>
        <p id="deleteConfirmationModalMessage" class="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">This action cannot be undone. Are you sure you want to continue?</p>
      </div>

      <div class="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-center">
        <button
          type="button"
          data-modal-cancel
          class="inline-flex w-full items-center justify-center rounded-2xl border border-slate-300 bg-slate-100 px-5 py-3 text-sm font-medium text-slate-900 transition hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          Cancel
        </button>
        <button
          type="button"
          data-modal-confirm
          class="inline-flex w-full items-center justify-center rounded-2xl border border-red-500 bg-red-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2 active:scale-[0.98]"
        >
          Delete
        </button>
      </div>
    </div>
  `;

  const cancelButton = modalRoot.querySelector("[data-modal-cancel]");
  const confirmButton = modalRoot.querySelector("[data-modal-confirm]");
  const contentPanel = modalRoot.querySelector("[data-modal-content]");

  function closeModal(confirmed = false) {
    if (!modalRoot || modalRoot.classList.contains("hidden")) {
      return;
    }

    contentPanel.classList.add("opacity-0", "scale-95");
    setTimeout(() => {
      modalRoot.classList.add("hidden");
      document.body.style.overflow = "";
      if (currentTriggerElement instanceof HTMLElement) {
        currentTriggerElement.focus();
      }
      if (confirmed && typeof confirmAction === "function") {
        Promise.resolve(confirmAction()).catch(() => {
          /* swallow, preserve original behavior */
        });
      }
      if (typeof resolveCurrent === "function") {
        resolveCurrent(confirmed);
      }
      confirmAction = null;
      resolveCurrent = null;
      currentTriggerElement = null;
    }, 180);
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeModal(false);
      return;
    }

    if (event.key === "Tab") {
      const focusable = [cancelButton, confirmButton];
      const currentIndex = focusable.indexOf(document.activeElement);
      if (event.shiftKey && currentIndex === 0) {
        event.preventDefault();
        confirmButton.focus();
      } else if (!event.shiftKey && currentIndex === focusable.length - 1) {
        event.preventDefault();
        cancelButton.focus();
      }
    }
  }

  modalRoot.addEventListener("click", event => {
    if (event.target === modalRoot) {
      closeModal(false);
    }
  });

  cancelButton.addEventListener("click", () => closeModal(false));
  confirmButton.addEventListener("click", () => closeModal(true));
  document.addEventListener("keydown", handleKeyDown);

  document.body.appendChild(modalRoot);
}

export function showDeleteConfirmation({ title = "Delete Item?", message = "This action cannot be undone. Are you sure you want to continue?", onConfirm }) {
  if (typeof window === "undefined") {
    return Promise.resolve(false);
  }

  if (!modalRoot) {
    createModalRoot();
  }

  const titleEl = modalRoot.querySelector("#deleteConfirmationModalTitle");
  const messageEl = modalRoot.querySelector("#deleteConfirmationModalMessage");
  const contentPanel = modalRoot.querySelector("[data-modal-content]");
  const cancelButton = modalRoot.querySelector("[data-modal-cancel]");

  titleEl.textContent = title;
  messageEl.textContent = message;
  confirmAction = onConfirm;
  currentTriggerElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;

  modalRoot.classList.remove("hidden");
  document.body.style.overflow = "hidden";

  requestAnimationFrame(() => {
    contentPanel.classList.remove("opacity-0", "scale-95");
    contentPanel.classList.add("opacity-100", "scale-100");
    cancelButton.focus();
  });

  return new Promise(resolve => {
    resolveCurrent = resolve;
  });
}
