const KEY =
"gonotb_streak";

export function getStudyStreak(){

const streak =

JSON.parse(

localStorage.getItem(KEY)

)

|| {

days: 1

};

return streak.days;

}

export function incrementStreak(){

const current =

getStudyStreak();

localStorage.setItem(

KEY,

JSON.stringify({

days:
current + 1

})

);

}