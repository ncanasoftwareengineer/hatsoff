/*
===========================================
GoNotB Validators
===========================================
*/

export function validateEmail(email){

    const pattern =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return pattern.test(
        email.trim()
    );

}

export function validatePassword(password){

    const errors = [];

    if(password.length < 8){

        errors.push(
            "Password must be at least 8 characters."
        );

    }

    if(!/[A-Z]/.test(password)){

        errors.push(
            "Add an uppercase letter."
        );

    }

    if(!/[a-z]/.test(password)){

        errors.push(
            "Add a lowercase letter."
        );

    }

    if(!/[0-9]/.test(password)){

        errors.push(
            "Add a number."
        );

    }

    return{

        valid:
        errors.length===0,

        errors

    };

}

export function passwordsMatch(
password,
confirmPassword
){

    return password===confirmPassword;

}