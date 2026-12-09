/*
===========================================
GoNotB Authentication Guard
===========================================
*/

import {
getSession
}
from "./auth.js";



export async function requireAuthentication(){

const session =

await getSession();
const storedEmail = localStorage.getItem("gonotb_user_email");

if(!session){

window.location.replace(

"login.html"

);

return false;

}



return session;

}



export async function redirectAuthenticated(){

const session =

await getSession();



if(session){

window.location.replace(

"dashboard.html"

);

return true;

}



return false;

}