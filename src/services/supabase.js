/*
===========================================
GoNotB Supabase Client
File:
src/services/supabase.js
===========================================
*/

import {
  createClient
}
from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";
import { getConfigValue } from "../config.js";

/*
===========================================
SUPABASE CONFIG
===========================================
*/

// Embedded defaults (will be used when runtime config or env is not provided)
const DEFAULT_SUPABASE_URL = "https://wfexvnnjcweafuszaqpr.supabase.co";
const DEFAULT_SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndmZXh2bm5qY3dlYWZ1c3phcXByIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODExNzI3MjgsImV4cCI6MjA5Njc0ODcyOH0.D4JA7A6tzhz3h6kpEH5Ea41TbQTB1mOTg2e0rqSGli4";

function createMissingSupabaseClient() {
  const emptyResult = {
    data: null,
    error: { message: "Supabase is not configured." }
  };

  return {
    auth: {
      signUp: async () => emptyResult,
      signInWithPassword: async () => emptyResult,
      signOut: async () => ({ error: null }),
      getUser: async () => ({ data: { user: null }, error: null }),
      getSession: async () => ({ data: { session: null }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } })
    },
    from: () => ({
      select: async () => ({ data: [], error: null }),
      insert: async () => ({ data: [], error: null }),
      update: async () => ({ data: [], error: null }),
      delete: async () => ({ data: [], error: null }),
      eq: () => ({
        select: async () => ({ data: [], error: null }),
        update: async () => ({ data: [], error: null }),
        delete: async () => ({ data: [], error: null })
      }),
      order: () => ({
        select: async () => ({ data: [], error: null })
      })
    }),
    channel: () => ({
      on: () => ({
        subscribe: async () => ({})
      }),
      subscribe: async () => ({})
    }),
    removeChannel: () => {}
  };
}

let _realSupabaseClient = null;

function ensureSupabaseClient() {
  if (_realSupabaseClient) return _realSupabaseClient;

  const SUPABASE_URL = getConfigValue("VITE_SUPABASE_URL", DEFAULT_SUPABASE_URL);
  const SUPABASE_ANON_KEY = getConfigValue(
    "VITE_SUPABASE_ANON_KEY",
    DEFAULT_SUPABASE_ANON_KEY
  );

  if (SUPABASE_URL && SUPABASE_ANON_KEY) {
    try {
      _realSupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      });
    } catch (err) {
      console.error("Failed to create Supabase client:", err);
      _realSupabaseClient = createMissingSupabaseClient();
    }
  } else {
    _realSupabaseClient = createMissingSupabaseClient();
  }

  return _realSupabaseClient;
}

export const supabase = new Proxy(
  {},
  {
    get(_, prop) {
      const client = ensureSupabaseClient();
      const value = client[prop];
      if (typeof value === "function") return value.bind(client);
      return value;
    },
    set(_, prop, val) {
      const client = ensureSupabaseClient();
      client[prop] = val;
      return true;
    }
  }
);

/*
===========================================
AUTH HELPERS
===========================================
*/

export async function getCurrentUser(){
  const {
    data,
    error
  } = await supabase.auth.getUser();

  if(error){
    console.error(
      "Unable to get user:",
      error
    );
    return null;
  }

  return data.user || null;
}

export async function getSession(){
  const {
    data,
    error
  } = await supabase.auth.getSession();

  if(error){
    console.error(
      "Unable to get session:",
      error
    );
    return null;
  }

  return data.session;
}

export async function signOut(){
  const {
    error
  } = await supabase.auth.signOut();

  if(error){
    console.error(
      "Logout failed:",
      error
    );
    return false;
  }

  return true;
}

/*
===========================================
AUTH STATE LISTENER
===========================================
*/

export function onAuthChange(callback){
  return supabase.auth.onAuthStateChange(
    (event, session)=>{
      callback(event, session);
    }
  );
}
