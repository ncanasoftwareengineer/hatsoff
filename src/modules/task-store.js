/*
===========================================
GoNotB Task Store
Cloud + Local Hybrid Version

File:
src/modules/task-store.js
===========================================
*/


import {
  supabase
}
from "../services/supabase.js";
import { getCurrentUser } from "../auth/auth.js";



const STORAGE_KEY =
"gonotb_tasks";



let tasks = JSON.parse(

  localStorage.getItem(

    STORAGE_KEY

  )

) || [];

let taskSyncPromise = null;
let taskSyncedAt = 0;




function saveLocal(){

  localStorage.setItem(

    STORAGE_KEY,

    JSON.stringify(tasks)

  );

}




function mapCloudTask(task){


  return {

    id:

    task.local_id
    ||

    Date.now(),


    cloudId:

    task.id,


    title:

    task.title,


    subject:

    task.subject
    || "General",


    priority:

    task.priority
    || "Medium",


    dueDate:

    task.due_date
    || "",


    completed:

    task.completed,


    createdAt:

    task.created_at,


    updatedAt:

    task.updated_at

  };


}



async function getUser(){
    return await getCurrentUser();
}




export async function syncTasks(force = false){
    if (!force && taskSyncPromise) {
        return taskSyncPromise;
    }
    if (!force && taskSyncedAt && Date.now() - taskSyncedAt < 15000) {
        return tasks;
    }

    taskSyncPromise = (async () => {
    const user = await getUser();

    if(!user){

        return tasks;

    }

    const {

        data,

        error

    } = await supabase

        .from("tasks")

        .select("*")

        .eq(

            "user_id",

            user.id

        )

        .order(

            "created_at",

            {

                ascending: false

            }

        );

    if(error){

        console.error(

            "Task sync failed:",

            error

        );

        return tasks;

    }

    tasks = data.map(

        mapCloudTask

    );

    saveLocal();
    taskSyncedAt = Date.now();

    return tasks;
    })();

    try {
        return await taskSyncPromise;
    } finally {
        taskSyncPromise = null;
    }
}



export function getTasks(){

  return [...tasks]

  .sort(

    (a,b)=>{


      if(

        !a.completed &&

        b.completed

      ){

        return -1;

      }



      if(

        a.completed &&

        !b.completed

      ){

        return 1;

      }



      return b.id-a.id;


    }

  );


}

export function getTaskById(id){


  return tasks.find(

    task =>

    task.id === id

  );


}





export async function createTask(data){
  const user =
  await getUser();



  const now =
  new Date()
  .toLocaleString();



  const localTask = {


    id:

    Date.now(),


    cloudId:

    null,


    title:

    data.title,


    subject:

    data.subject
    || "General",


    priority:

    data.priority
    || "Medium",


    dueDate:

    data.dueDate
    || "",


    completed:

    false,


    createdAt:

    now,


    updatedAt:

    now


  };



  /*
  =========================================
  SAVE LOCAL FIRST
  =========================================
  */


  tasks.unshift(

    localTask

  );


  saveLocal();




  /*
  =========================================
  SAVE TO SUPABASE
  =========================================
  */


  if(user){



const {

    data: cloudTask,

    error

} = await supabase

    .from("tasks")

    .insert({

        user_id: user.id,

        local_id: localTask.id,

        title: localTask.title,

        subject: localTask.subject,

        priority: localTask.priority,

        due_date: localTask.dueDate,

        completed: false

    })

    .select()

    .single();


    if(error){


      console.error(

        "Cloud task creation failed:",

        error

      );


      return { ...localTask, cloudSyncError: error };


    }




    localTask.cloudId =

    cloudTask.id;



    tasks = tasks.map(task=>{


      if(

        task.id === localTask.id

      ){

        return {

          ...task,

          cloudId:

          cloudTask.id

        };

      }


      return task;


    });



    saveLocal();


  }



  return localTask;


}






export async function updateTask(

id,

data

){


  const task =

  getTaskById(id);



  if(!task){

    return;

  }




  const updated = {


    ...task,


    title:

    data.title,


    subject:

    data.subject,


    priority:

    data.priority,


    dueDate:

    data.dueDate,


    updatedAt:

    new Date()
    .toLocaleString()


  };




  tasks = tasks.map(item=>{


    return item.id === id

    ? updated

    : item;


  });



  saveLocal();




  /*
  CLOUD UPDATE
  */


  if(task.cloudId){


    const {

      error

    } = await supabase

    .from("tasks")

    .update({


      title:

      updated.title,


      subject:

      updated.subject,


      priority:

      updated.priority,


      due_date:

      updated.dueDate,


      updated_at:

      new Date()


    })


    .eq(

      "id",

      task.cloudId

    );




    if(error){

      console.error(

        "Cloud update failed:",

        error

      );

      return { ...updated, cloudSyncError: error };

    }

  }

  return updated;

}

export async function toggleComplete(id){


  const task =

  getTaskById(id);



  if(!task){

    return;

  }




  const updated = {


    ...task,


    completed:

    !task.completed,


    updatedAt:

    new Date()
    .toLocaleString()


  };




  tasks = tasks.map(item=>{


    return item.id === id

    ? updated

    : item;


  });



  saveLocal();




  /*
  =========================================
  CLOUD SYNC
  =========================================
  */


  if(task.cloudId){


    const {

      error

    } = await supabase

    .from("tasks")

    .update({


      completed:

      updated.completed,


      updated_at:

      new Date()


    })

    .eq(

      "id",

      task.cloudId

    );




    if(error){

      console.error(

        "Complete sync failed:",

        error

      );

      return { ...updated, cloudSyncError: error };

    }

  }

  return updated;

}






export async function deleteTask(id){


  const task =

  getTaskById(id);



  if(!task){

    return;

  }




  tasks = tasks.filter(

    item =>

    item.id !== id

  );



  saveLocal();




  /*
  =========================================
  DELETE CLOUD RECORD
  =========================================
  */


  if(task.cloudId){


    const {

      error

    } = await supabase

    .from("tasks")

    .delete()

    .eq(

      "id",

      task.cloudId

    );




    if(error){

      console.error(

        "Cloud delete failed:",

        error

      );

      return { cloudSyncError: error };

    }

  }


}






export function getTaskStats(){


  return {


    totalTasks:

    tasks.length,



    completedTasks:

    tasks.filter(

      task =>

      task.completed

    ).length,



    pendingTasks:

    tasks.filter(

      task =>

      !task.completed

    ).length,



    highPriority:

    tasks.filter(

      task =>

      task.priority === "High"

    ).length


  };


}






export function getUpcomingTasks(limit=10){


  return [...tasks]


  .filter(task =>


    !task.completed &&


    task.dueDate


  )


  .sort(

    (a,b)=>


    new Date(a.dueDate)


    -

    new Date(b.dueDate)


  )


  .slice(

    0,

    limit

  );


}





/*
===========================================
INITIAL CLOUD LOAD
===========================================
*/


/*
===========================================
REALTIME TASK SYNC
===========================================
*/

let taskChannel = null;

export async function subscribeToTasks(onChange){
    const user = await getUser();
    if (!user) {
        return null;
    }

    if(taskChannel){

        supabase.removeChannel(taskChannel);

    }

    taskChannel = supabase

        .channel("gonotb-tasks")

        .on(

            "postgres_changes",

            {

                event: "*",

                schema: "public",

                table: "tasks",
                filter: `user_id=eq.${user.id}`

            },

            async(payload)=>{
                await syncTasks(true);

                onChange();

            }

        )

        .subscribe();

}