import mongoose from "mongoose";
export async function connectToDatabase(){

  try{
    await mongoose.connect(process.env.MONGODB_URL);

  }catch(error){
    console.log(error);
    throw new Error("Cannot Connect to mongodb")

  }
}

export async function disconnectFromDatabase(){
  try{
    await mongoose.disconnect();
  }catch(error){
    console.log(error);
    throw new Error("Could not disconnect from MongoDB")
  }

}