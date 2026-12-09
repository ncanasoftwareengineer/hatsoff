import { getCurrentUser } from "../auth/auth.js";
import { supabase } from "../services/supabase.js";

const STORAGE_KEY = "gonotb_flashcards";

let flashcards = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let flashcardChannel = null;
let flashcardSyncPromise = null;
let flashcardSyncedAt = 0;

function saveLocal() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(flashcards));
}

function emitFlashcardsChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("gonotb:flashcards-updated"));
  }
}

function mapCloudFlashcard(card) {
  const localId = card.local_id ?? card.id;
  return {
    id: localId,
    cloudId: card.id,
    question: card.question,
    answer: card.answer,
    subject: card.subject || "",
    createdAt: card.created_at,
    updatedAt: card.updated_at
  };
}

async function getUser() {
  return await getCurrentUser();
}

export async function syncFlashcards(force = false) {
  if (!force && flashcardSyncPromise) {
    return flashcardSyncPromise;
  }
  if (!force && flashcardSyncedAt && Date.now() - flashcardSyncedAt < 15000) {
    return flashcards;
  }

  flashcardSyncPromise = (async () => {
  const user = await getUser();

  if (!user) {
    return flashcards;
  }

  const { data, error } = await supabase
    .from("flashcards")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Flashcard sync failed:", error);
    return flashcards;
  }

  const cloudFlashcards = (data || []).map(mapCloudFlashcard);
  const merged = [];
  const matchedLocalIds = new Set();

  cloudFlashcards.forEach(cloudCard => {
    const existingLocal = flashcards.find(card => {
      const sameCloudId = card.cloudId && String(card.cloudId) === String(cloudCard.cloudId);
      const sameLocalId = String(card.id) === String(cloudCard.id);
      return sameCloudId || sameLocalId;
    });

    if (existingLocal) {
      matchedLocalIds.add(String(existingLocal.id));
      merged.push({
        ...existingLocal,
        id: existingLocal.id,
        cloudId: cloudCard.cloudId,
        question: cloudCard.question,
        answer: cloudCard.answer,
        subject: cloudCard.subject || "",
        createdAt: cloudCard.createdAt || existingLocal.createdAt,
        updatedAt: cloudCard.updatedAt || existingLocal.updatedAt
      });
    } else {
      merged.push(cloudCard);
    }
  });

  const localOnly = flashcards.filter(card => {
    if (card.cloudId) {
      return !cloudFlashcards.some(cloudCard => String(cloudCard.cloudId) === String(card.cloudId));
    }
    return !matchedLocalIds.has(String(card.id));
  });

  flashcards = [...merged, ...localOnly];
  saveLocal();
  flashcardSyncedAt = Date.now();
  emitFlashcardsChanged();

  return flashcards;
  })();

  try {
    return await flashcardSyncPromise;
  } finally {
    flashcardSyncPromise = null;
  }
}

export async function subscribeToFlashcards(onChange) {
  const user = await getUser();
  if (!user) {
    console.warn("subscribeToFlashcards: no authenticated user, realtime disabled");
    return null;
  }

  if (flashcardChannel) {
    supabase.removeChannel(flashcardChannel);
  }

  flashcardChannel = supabase
    .channel(`gonotb-flashcards-${user.id}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "flashcards",
        filter: `user_id=eq.${user.id}`
      },
      async () => {
        await syncFlashcards(true);
        emitFlashcardsChanged();
        if (typeof onChange === "function") {
          onChange();
        }
      }
    )
    .subscribe();

  return flashcardChannel;
}

export function getFlashcards() {
  return [...flashcards].sort((a, b) => {
    const aTime = new Date(a.updatedAt || a.createdAt).getTime();
    const bTime = new Date(b.updatedAt || b.createdAt).getTime();
    return bTime - aTime;
  });
}

export function getFlashcardById(id) {
  return flashcards.find(card => card.id === id);
}

export async function createFlashcard(card) {
  const localCard = {
    id: Date.now(),
    cloudId: null,
    question: card.question,
    answer: card.answer,
    subject: card.subject || "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  flashcards.unshift(localCard);
  saveLocal();
  emitFlashcardsChanged();

  const user = await getUser();
  if (!user) {
    return localCard;
  }

  const { data: cloudCard, error } = await supabase
    .from("flashcards")
    .insert({
      user_id: user.id,
      local_id: localCard.id,
      question: localCard.question,
      answer: localCard.answer,
      subject: localCard.subject
    })
    .select()
    .single();

  if (error) {
    console.error("Cloud flashcard creation failed:", error);
    emitFlashcardsChanged();
    return { ...localCard, cloudSyncError: error };
  }

  if (cloudCard) {
    localCard.cloudId = cloudCard.id;
    flashcards = flashcards.map(item => item.id === localCard.id ? { ...item, cloudId: cloudCard.id } : item);
    saveLocal();
  }

  emitFlashcardsChanged();
  return localCard;
}

export async function updateFlashcard(id, updates) {
  const card = flashcards.find(item => item.id === id);
  if (!card) {
    return;
  }

  const updated = {
    ...card,
    question: updates.question,
    answer: updates.answer,
    subject: updates.subject || "",
    updatedAt: new Date().toISOString()
  };

  flashcards = flashcards.map(item => item.id === id ? updated : item);
  saveLocal();
  emitFlashcardsChanged();

  const user = await getUser();
  if (!user || !card.cloudId) {
    return updated;
  }

  const { error } = await supabase
    .from("flashcards")
    .update({
      question: updated.question,
      answer: updated.answer,
      subject: updated.subject
    })
    .eq("id", card.cloudId);

  if (error) {
    console.error("Cloud flashcard update failed:", error);
    return { ...updated, cloudSyncError: error };
  }

  emitFlashcardsChanged();
  return updated;
}

export async function deleteFlashcard(id) {
  const card = flashcards.find(item => item.id === id);
  flashcards = flashcards.filter(item => item.id !== id);
  saveLocal();
  emitFlashcardsChanged();

  if (!card) {
    return;
  }

  const user = await getUser();
  if (!user || !card.cloudId) {
    return;
  }

  const { error } = await supabase
    .from("flashcards")
    .delete()
    .eq("id", card.cloudId);

  if (error) {
    console.error("Cloud flashcard deletion failed:", error);
    return { cloudSyncError: error };
  }

  emitFlashcardsChanged();
}