/*
===========================================
GoNotB Login
File:
src/auth/login.js
===========================================
*/

import { getSession, login } from "./auth.js";
import { VERSION } from "../version.js";

import {
    validateEmail
} from "./validators.js";

export function initLogin(){

    const form =
    document.getElementById("loginForm");

    if(!form){

        console.warn(
            "Login form not found."
        );

        return;

    }

    const email =
    document.getElementById("loginEmail");

    const password =
    document.getElementById("loginPassword");

    const remember =
    document.getElementById("rememberMe");

    const submitButton =
    document.getElementById("loginSubmit");

    const loadingText =
    document.getElementById("loginLoading");

    const emailError =
    document.getElementById("emailError");

    const loginError =
    document.getElementById("loginError");

    const togglePassword =
    document.getElementById("togglePassword");

    /*
    ===========================================
    UI HELPERS
    ===========================================
    */

    function clearMessages(){

        emailError.textContent = "";

        loginError.textContent = "";

    }

    function setLoading(loading){

        submitButton.disabled = loading;

        if(loading){

            loadingText.classList.remove("hidden");

            submitButton.classList.add(

                "opacity-70",

                "cursor-not-allowed"

            );

        }

        else{

            loadingText.classList.add("hidden");

            submitButton.classList.remove(

                "opacity-70",

                "cursor-not-allowed"

            );

        }

    }

    /*
    ===========================================
    PASSWORD TOGGLE
    ===========================================
    */

    if(togglePassword){

        togglePassword.addEventListener(

            "click",

            ()=>{

                password.type =

                password.type==="password"

                ? "text"

                : "password";

                const isVisible = password.type === "text";
                togglePassword.textContent = isVisible ? "Hide" : "Show";
                togglePassword.setAttribute(
                    "aria-label",
                    `${isVisible ? "Hide" : "Show"} password`
                );
                togglePassword.setAttribute("aria-pressed", String(isVisible));

            }

        );

    }

    /*
    ===========================================
    EMAIL VALIDATION
    ===========================================
    */

    email.addEventListener(

        "input",

        ()=>{

            email.value =
            email.value.trim();

            if(email.value===""){

                emailError.textContent = "";

                return;

            }

            if(validateEmail(email.value)){

                emailError.textContent = "";

                email.classList.remove(

                    "border-red-500"

                );

                email.classList.add(

                    "border-green-500"

                );

            }

            else{

                emailError.textContent =

                "Please enter a valid email.";

                email.classList.remove(

                    "border-green-500"

                );

                email.classList.add(

                    "border-red-500"

                );

            }

        }

    );
        /*
    ===========================================
    CHECK EXISTING SESSION
    ===========================================
    */

    (async()=>{

        try{

            const session = await getSession();
            if (session) {
                window.location.replace(`dashboard.html?v=${VERSION}`);
            }

        }

        catch(err){

            console.error(

                "Session Check Failed:",

                err

            );

        }

    })();



    /*
    ===========================================
    LOGIN SUBMIT
    ===========================================
    */

    form.addEventListener(

        "submit",

        async(e)=>{

            e.preventDefault();

            clearMessages();

            email.value =

            email.value.trim();

            if(

                !validateEmail(

                    email.value

                )

            ){

                emailError.textContent =

                "Please enter a valid email.";

                return;

            }

            if(password.value===""){

                loginError.textContent =

                "Please enter your password.";

                return;

            }

            setLoading(true);

            try{
                const data = await login(email.value, password.value);

                localStorage.setItem(
                    "gonotb_user_email",
                    data.user?.email || email.value
                );

                if(remember.checked){
                    localStorage.setItem(
                        "gonotb_remember",
                        "true"
                    );
                }
                else{
                    localStorage.removeItem(
                        "gonotb_remember"
                    );
                }

                window.location.replace(
                    `dashboard.html?v=${VERSION}`
                );

            }

            catch(error){

                console.group(

                    "========== LOGIN FAILED =========="

                );

                console.error(

                    "Message:",

                    error.message

                );

                console.error(

                    "Status:",

                    error.status

                );

                console.error(

                    "Code:",

                    error.code

                );

                console.error(

                    "Name:",

                    error.name

                );

                console.error(

                    "Full Error Object:",

                    error

                );

                console.groupEnd();

                loginError.textContent =

                error.message;

            }

            finally{

                setLoading(false);

            }

        }

    );
    
    /*
    ===========================================
    ENTER KEY SUPPORT
    ===========================================
    */

    document.addEventListener(

        "keydown",

        (event)=>{

            if(

                event.key === "Enter" &&

                document.activeElement === password

            ){

                form.requestSubmit();

            }

        }

    );

}

/*
===========================================
END OF FILE
===========================================
*/