import { getCurrentUser } from "../auth/auth.js";
import { supabase } from "../services/supabase.js";

const STORAGE_KEY = "gonotb_notes";

let notes = JSON.parse(
  localStorage.getItem(STORAGE_KEY)
) || [];

let notesChannel = null;
let notesSyncPromise = null;
let notesSyncedAt = 0;

function saveLocal() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(notes)
  );
}

function emitNotesChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("gonotb:notes-updated"));
  }
}

function mapCloudNote(note) {
  return {
    id: note.local_id || Date.now(),
    cloudId: note.id,
    title: note.title,
    content: note.content,
    tag: note.tag || "General",
    pinned: note.pinned || false,
    createdAt: note.created_at,
    updatedAt: note.updated_at
  };
}

async function getUser() {
  return await getCurrentUser();
}

export async function syncNotes(force = false) {
  if (!force && notesSyncPromise) {
    return notesSyncPromise;
  }
  if (!force && notesSyncedAt && Date.now() - notesSyncedAt < 15000) {
    return notes;
  }

  notesSyncPromise = (async () => {
  const user = await getUser();

  if (!user) {
    return notes;
  }

  try {
    const { data, error } = await supabase
      .from("notes")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      const message = error?.message || "Unknown Supabase error";
      const isMissingTable = /does not exist|relation "notes"|404|not found/i.test(message);
      if (!isMissingTable) {
        console.warn("Note sync skipped:", message);
      }
      return notes;
    }

    const cloudNotes = (data || []).map(mapCloudNote);

    // Merge cloud-backed notes with local-only notes so we don't wipe unsynced local notes
    const localOnly = notes.filter(n => !n.cloudId);

    notes = [...cloudNotes, ...localOnly];
    saveLocal();
    notesSyncedAt = Date.now();
    emitNotesChanged();

    return notes;
  } catch (err) {
    console.warn("Note sync failed unexpectedly:", err);
    return notes;
  }
  })();

  try {
    return await notesSyncPromise;
  } finally {
    notesSyncPromise = null;
  }
}

export async function subscribeToNotes(onChange) {
  const user = await getUser();
  if (!user) {
    return null;
  }

  if (notesChannel) {
    supabase.removeChannel(notesChannel);
  }

  notesChannel = supabase
    .channel("gonotb-notes")
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "notes",
        filter: `user_id=eq.${user.id}`
      },
      async () => {
        await syncNotes(true);
        emitNotesChanged();
        if (typeof onChange === "function") {
          onChange();
        }
      }
    )
    .subscribe();

  return notesChannel;
}

export function getNotes() {
  return [...notes].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return b.id - a.id;
  });
}

export function getRecentNotes(limit = 5) {
  return [...notes]
    .sort((a, b) => {
      const aTime = new Date(a.updatedAt || a.createdAt).getTime();
      const bTime = new Date(b.updatedAt || b.createdAt).getTime();
      return bTime - aTime;
    })
    .slice(0, limit);
}

export function getSubjects() {
  return [
    ...new Set(
      notes
        .map(note => note.tag)
        .filter(Boolean)
    )
  ];
}

export function getSubjectCounts() {
  const counts = {};

  notes.forEach(note => {
    const tag = note.tag || "General";
    counts[tag] = (counts[tag] || 0) + 1;
  });

  return counts;
}

export function getNoteById(id) {
  return notes.find(note => note.id === id);
}

export async function createNote(data) {
  const now = new Date().toLocaleString();

  const localNote = {
    id: Date.now(),
    cloudId: null,
    title: data.title,
    content: data.content,
    tag: data.tag || "General",
    pinned: false,
    createdAt: now,
    updatedAt: now
  };

  notes.unshift(localNote);
  saveLocal();
  emitNotesChanged();

  const user = await getUser();

  if (!user) {
    return localNote;
  }

  const { data: cloudNote, error } = await supabase
    .from("notes")
    .insert({
      user_id: user.id,
      local_id: localNote.id,
      title: localNote.title,
      content: localNote.content,
      tag: localNote.tag,
      pinned: localNote.pinned
    })
    .select()
    .single();

  if (error) {
    try {
      console.error("Cloud note creation failed (detailed):", JSON.stringify(error, null, 2));
    } catch (e) {
      console.error("Cloud note creation failed:", error);
    }
    return localNote;
  }

  localNote.cloudId = cloudNote.id;
  notes = notes.map(note => note.id === localNote.id ? { ...note, cloudId: cloudNote.id } : note);
  saveLocal();

  emitNotesChanged();

  return localNote;
}

export async function updateNote(id, data) {
  const note = getNoteById(id);
  if (!note) {
    return;
  }

  const updated = {
    ...note,
    title: data.title,
    content: data.content,
    tag: data.tag || "General",
    updatedAt: new Date().toLocaleString()
  };

  notes = notes.map(item => item.id === id ? updated : item);
  saveLocal();
  emitNotesChanged();

  const user = await getUser();
  if (!user) {
    return updated;
  }

  if (note.cloudId) {
    const { error } = await supabase
      .from("notes")
      .update({
        title: updated.title,
        content: updated.content,
        tag: updated.tag,
        pinned: updated.pinned
      })
      .eq("id", note.cloudId);

    if (error) {
      console.error("Cloud note update failed:", error);
    }

    return updated;
  }

  const {
    data: cloudNote,
    error
  } = await supabase
    .from("notes")
    .insert({
      user_id: user.id,
      local_id: updated.id,
      title: updated.title,
      content: updated.content,
      tag: updated.tag,
      pinned: updated.pinned
    })
    .select()
    .single();

  if (!error && cloudNote) {
    updated.cloudId = cloudNote.id;
    notes = notes.map(item => item.id === id ? updated : item);
    saveLocal();
  }

  emitNotesChanged();

  if (error) {
    console.error("Cloud note update failed:", error);
  }

  return updated;
}

export async function togglePin(id) {
  const note = getNoteById(id);
  if (!note) {
    return;
  }

  const updated = {
    ...note,
    pinned: !note.pinned,
    updatedAt: new Date().toLocaleString()
  };

  notes = notes.map(item => item.id === id ? updated : item);
  saveLocal();
  emitNotesChanged();

  const user = await getUser();
  if (!user || !note.cloudId) {
    return updated;
  }

  const { error } = await supabase
    .from("notes")
    .update({ pinned: updated.pinned })
    .eq("id", note.cloudId);

  if (error) {
    console.error("Cloud note pin update failed:", error);
  }

  return updated;
}

export async function deleteNote(id) {
  const note = getNoteById(id);
  notes = notes.filter(item => item.id !== id);
  saveLocal();
  if (!note) {
    return;
  }

  const user = await getUser();
  if (!user || !note.cloudId) {
    return;
  }

  const { error } = await supabase
    .from("notes")
    .delete()
    .eq("id", note.cloudId);

  emitNotesChanged();

  if (error) {
    console.error("Cloud note deletion failed:", error);
  }
}

export function getStats() {
  return {
    totalNotes: notes.length,
    pinnedNotes: notes.filter(note => note.pinned).length,
    subjects: getSubjects().length
  };
}
