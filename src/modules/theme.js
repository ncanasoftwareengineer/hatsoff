export function Theme() {

/*
APPLY SAVED THEME
*/

const savedTheme =
localStorage.getItem(
"theme"
);

if(savedTheme === "dark"){

document.documentElement
.classList.add("dark");

}else{

document.documentElement
.classList.remove("dark");

}

/*
THEME TOGGLE BUTTON
*/

const button =
document.getElementById(
"themeToggle"
);

if(!button) return;

const updateThemeButton = () => {
const isDark =
document.documentElement
.classList.contains(
"dark"
);

const icon =
button.querySelector(
"#themeIcon"
);

if(icon){
icon.className = isDark
? "fa-solid fa-sun text-lg text-white"
: "fa-solid fa-moon text-lg text-slate-800";
}

button.title = isDark
? "Switch to light mode"
: "Switch to dark mode";
};

updateThemeButton();

button.onclick = () => {

document.documentElement
.classList.toggle(
"dark"
);

localStorage.setItem(

"theme",

document.documentElement
.classList.contains(
"dark"
)

? "dark"

: "light"

);

updateThemeButton();

};

}