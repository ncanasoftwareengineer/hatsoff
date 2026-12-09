import {
  supabase
}
from "./services/supabase.js";


async function testConnection(){

const {

data,

error

}= await supabase
.from("tasks")
.select("*");


if(error){

console.error(
"Supabase Error:",
error
);

return;

}


console.log(
"Supabase Connected:",
data
);


}


testConnection();