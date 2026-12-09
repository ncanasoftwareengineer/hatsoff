export function getAchievements({

notes,

flashcards,

completedTasks

}){

const achievements = [];

/*
NOTES
*/

if(notes >= 1){

achievements.push(
"🏆 First Note"
);

}

if(notes >= 10){

achievements.push(
"📚 Note Collector"
);

}

if(notes >= 50){

achievements.push(
"👑 Note Master"
);

}

/*
FLASHCARDS
*/

if(flashcards >= 1){

achievements.push(
"🎴 Flashcard Beginner"
);

}

if(flashcards >= 25){

achievements.push(
"🎴 Flashcard Expert"
);

}

if(flashcards >= 100){

achievements.push(
"🎴 Flashcard Master"
);

}

/*
TASKS
*/

if(completedTasks >= 1){

achievements.push(
"✅ First Task Complete"
);

}

if(completedTasks >= 20){

achievements.push(
"⚡ Productivity Expert"
);

}

if(completedTasks >= 100){

achievements.push(
"🚀 Productivity Legend"
);

}

return achievements;

}