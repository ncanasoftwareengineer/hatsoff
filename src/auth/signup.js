/*
===========================================
GoNotB Signup
===========================================
*/

import { supabase } from "../services/supabase.js";

import {
    validateEmail,
    validatePassword,
    passwordsMatch
} from "./validators.js";

import {
    calculatePasswordStrength,
    getStrengthPercentage
} from "./password-strength.js";

export function initSignup(){

    const form =
    document.getElementById("signupForm");

    if(!form){

        return;

    }

    const email =
    document.getElementById("signupEmail");

    const password =
    document.getElementById("signupPassword");

    const confirmPassword =
    document.getElementById("signupConfirmPassword");

    const togglePassword =
    document.getElementById("toggleSignupPassword");

    const toggleConfirmPassword =
    document.getElementById("toggleSignupConfirmPassword");

    const submitButton =
    document.getElementById("signupSubmit");

    const emailError =
    document.getElementById("emailError");

    const passwordError =
    document.getElementById("passwordError");

    const confirmError =
    document.getElementById("confirmError");

    const signupError =
    document.getElementById("signupError");

    const signupSuccess =
    document.getElementById("signupSuccess");

    const loadingText =
    document.getElementById("signupLoading");

    const strengthBar =
    document.getElementById("strengthBar");

    const strengthText =
    document.getElementById("strengthText");

    function bindPasswordToggle(input, button) {
        if (!input || !button) {
            return;
        }

        button.addEventListener("click", () => {
            const isVisible = input.type === "password";
            input.type = isVisible ? "text" : "password";
            button.textContent = isVisible ? "Hide" : "Show";
            button.setAttribute(
                "aria-label",
                `${isVisible ? "Hide" : "Show"} password`
            );
            button.setAttribute("aria-pressed", String(isVisible));
        });
    }

    bindPasswordToggle(password, togglePassword);
    bindPasswordToggle(confirmPassword, toggleConfirmPassword);

    function clearMessages(){

           if (emailError) emailError.textContent = "";
           if (passwordError) passwordError.textContent = "";
           if (confirmError) confirmError.textContent = "";
           if (signupError) signupError.textContent = "";
           if (signupSuccess) signupSuccess.textContent = "";

    }

    function setLoading(isLoading){

            if (submitButton) submitButton.disabled = isLoading;

            if (isLoading) {
                if (loadingText) loadingText.classList.remove("hidden");
                if (submitButton) submitButton.classList.add("opacity-70", "cursor-not-allowed");
            } else {
                if (loadingText) loadingText.classList.add("hidden");
                if (submitButton) submitButton.classList.remove("opacity-70", "cursor-not-allowed");
            }

    }
        /*
    ===========================================
    LIVE EMAIL VALIDATION
    ===========================================
    */

    if (email) {
        email.addEventListener("input",()=>{

        email.value =
        email.value.trim();

        if(email.value===""){

            emailError.textContent = "";

            return;

        }

        if(validateEmail(email.value)){

            emailError.textContent = "";

            email.classList.remove("border-red-500");

            email.classList.add("border-green-500");

        }

        else{

            emailError.textContent =

            "Please enter a valid email address.";

            email.classList.remove("border-green-500");

            email.classList.add("border-red-500");

        }

        });
    }



    /*
    ===========================================
    PASSWORD STRENGTH
    ===========================================
    */

    if (password) {
        password.addEventListener("input",()=>{

        const result =

        calculatePasswordStrength(

            password.value

        );

        strengthBar.style.width =

        getStrengthPercentage(

            result.score

        ) + "%";

        strengthBar.className =

        `h-2 rounded-full transition-all duration-300 ${result.color}`;

        strengthText.textContent =

        result.label;

        const validation =

        validatePassword(

            password.value

        );

        if(validation.valid){

            passwordError.textContent = "";

            password.classList.remove("border-red-500");

            password.classList.add("border-green-500");

        }

        else{

            passwordError.textContent =

            validation.errors[0];

            password.classList.remove("border-green-500");

            password.classList.add("border-red-500");

        }

        });
    }



    /*
    ===========================================
    CONFIRM PASSWORD
    ===========================================
    */

    if (confirmPassword) {
        confirmPassword.addEventListener("input",()=>{

        if(confirmPassword.value===""){

            confirmError.textContent="";

            return;

        }

        if(

            passwordsMatch(

                password.value,

                confirmPassword.value

            )

        ){

            confirmError.textContent = "";

            confirmPassword.classList.remove(

                "border-red-500"

            );

            confirmPassword.classList.add(

                "border-green-500"

            );

        }

        else{

            confirmError.textContent =

            "Passwords do not match.";

            confirmPassword.classList.remove(

                "border-green-500"

            );

            confirmPassword.classList.add(

                "border-red-500"

            );

        }

        });
    }
        /*
    ===========================================
    SIGNUP SUBMIT
    ===========================================
    */

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        clearMessages();

        // Trim email input
        if (email && email.value) email.value = email.value.trim();

        if (!validateEmail(email.value)) {
            emailError.textContent = "Please enter a valid email.";
            return;
        }

        const validation = validatePassword(password.value);

        if (!validation.valid) {
            passwordError.textContent = validation.errors[0];
            return;
        }

        if (!passwordsMatch(password.value, confirmPassword.value)) {
            confirmError.textContent = "Passwords do not match.";
            return;
        }

        setLoading(true);

        try {
            const { data, error } = await supabase.auth.signUp({
                email: email.value,
                password: password.value
            });

            console.debug("Supabase signUp response:", { data, error });

            if (error) {
                throw error;
            }

            if (data && data.user) {
                try {
                    const { data: profileData, error: profileError } = await supabase
                        .from("profiles")
                        .upsert({
                            id: data.user.id,
                            email: data.user.email,
                            avatar_url: null
                        });

                    console.debug("Profile upsert response:", { profileData, profileError });

                    if (profileError) {
                        console.error("Profile upsert failed:", profileError);
                        signupError.textContent = "Account created but saving profile failed.";
                    }
                } catch (err) {
                    console.error("Profile upsert threw:", err);
                    signupError.textContent = "Account created but saving profile failed.";
                }
            }

            signupSuccess.textContent = "✅ Account created successfully! Redirecting to login...";

            try {
                const { error: signOutError } = await supabase.auth.signOut();
                if (signOutError) console.error("Sign out after signup failed:", signOutError);
            } catch (err) {
                console.error("Sign out threw:", err);
            }

            try {
                form.reset();
            } catch (err) {
                console.warn("Form reset failed:", err);
            }

            setTimeout(() => {
                window.location.href = "login.html";
            }, 2000);
        } catch (error) {
            console.error("Signup error:", error);

            let message = (error && error.message) || String(error);
            if (message.toLowerCase().includes("already")) {
                message = "An account with this email already exists.";
            }

            signupError.textContent = message;
        } finally {
            setLoading(false);
        }
    });

}