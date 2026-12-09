/*
===========================================
GoNotB Authentication Service

File:
src/auth/auth.js
===========================================
*/


import {
  supabase
}
from "../services/supabase.js";

let sessionCache = null;
let sessionCachePromise = null;
let sessionCacheExpiresAt = 0;
let userCache = null;
let userCachePromise = null;
let userCacheExpiresAt = 0;

function invalidateAuthCache() {
  sessionCache = null;
  sessionCachePromise = null;
  sessionCacheExpiresAt = 0;
  userCache = null;
  userCachePromise = null;
  userCacheExpiresAt = 0;
}
export async function signup(

email,

password

){


const {

data,

error

}= await supabase.auth.signUp({

email,

password

});



if(error){

throw error;

}



return data;


}




export async function login(

email,

password

){


const {

data,

error

}= await supabase.auth.signInWithPassword({

email,

password

});



if(error){

throw error;

}

sessionCache = data.session;
sessionCacheExpiresAt = Date.now() + 30000;
sessionCachePromise = null;
userCache = data.user;
userCacheExpiresAt = Date.now() + 30000;
userCachePromise = null;

return data;


}




export async function logout(){


const {

error

}= await supabase.auth.signOut();



if(error){

throw error;

}

invalidateAuthCache();

return true;


}




export async function getUserEmail(){
  const user = await getCurrentUser();
  if (user?.email) {
    return user.email;
  }

  const session = await getSession();
  if (session?.user?.email) {
    return session.user.email;
  }

  return null;
}


export async function getCurrentUser(){
  if (userCache && userCacheExpiresAt > Date.now()) {
    return userCache;
  }
  if (userCachePromise) {
    return userCachePromise;
  }

  userCachePromise = (async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error) {
      return null;
    }
    const user = data?.user || (await getSession())?.user || null;
    if (user) {
      userCache = user;
      userCacheExpiresAt = Date.now() + 30000;
    } else {
      invalidateAuthCache();
    }
    return user;
  })();

  try {
    return await userCachePromise;
  } finally {
    userCachePromise = null;
  }
}






export async function getSession(){
  if (sessionCache && sessionCacheExpiresAt > Date.now()) {
    return sessionCache;
  }
  if (sessionCachePromise) {
    return sessionCachePromise;
  }

  sessionCachePromise = supabase.auth.getSession().then(({ data, error }) => {
    if (error) {
      return null;
    }
    sessionCache = data.session;
    sessionCacheExpiresAt = Date.now() + 30000;
    if (sessionCache?.user) {
      userCache = sessionCache.user;
      userCacheExpiresAt = Date.now() + 30000;
    }
    return sessionCache;
  });

  try {
    return await sessionCachePromise;
  } finally {
    sessionCachePromise = null;
  }
}






export function onAuthChange(callback){



return supabase.auth.onAuthStateChange(

(event, session)=>{
if (event === "SIGNED_OUT" || event === "USER_UPDATED" || event === "SIGNED_IN") {
  invalidateAuthCache();
  if (session) {
    sessionCache = session;
    sessionCacheExpiresAt = Date.now() + 30000;
  }
}
callback(

event,

session

);


}

);



}






export async function requireAuth(){



const session =

await getSession();



if(!session){


window.location.href =

"login.html";


return false;


}



return true;


}






export async function redirectIfLoggedIn(){



const session =

await getSession();



if(session){


window.location.href =

"dashboard.html";


return true;


}



return false;


}
