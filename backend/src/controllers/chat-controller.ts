import { NextFunction, Response,Request } from "express";
import User from "../models/User.js"
import { configureOpenAI } from "../config/openai-config.js";
// import {OpenAIApi,ChatCompletionRequestMessage} from "openai"
import { ChatCompletionMessageParam } from "openai/resources/chat/completions"; // new SDK type

// import { configureOpenAI } from "../config/openai-config.js";

export const generateChatCompletion=async(
  req: Request,res: Response,next: NextFunction
)=>
{
  const {message} =req.body;
  try{
    console.log("Incoming body:", req.body);
    const user=await User.findById(res.locals.jwtData.id);
  if(!user){
    return res.status(401).json({message:"User not registered or token malfunctioned"})};
    //grab chats of user
    // const chats=user.chats.map(({role,content})=>({role,content})) as ChatCompletionRequestMessage[];
    const chats: ChatCompletionMessageParam[] = user.chats.map(({ role, content }) => {
      if (role === "user" || role === "assistant" ) {
        return { role, content };
      }
      throw new Error(`Unsupported role: ${role}`);
    });
    chats.push({content:message,role:"user"});
    user.chats.push({content:message,role:"user"})
    //send all chats with new one to openAI API

// const config=configureOpenAI();
// const openai=new OpenAIApi(config);
const openai=configureOpenAI();
// const chatResponse=await openai.createChatCompletion({
//   model:"gpt-3.5-turbo",
//   messages: chats,
// })

  try {
    // const chatResponse = await openai.createChatCompletion({
    //   model: "gpt-3.5-turbo",
    //   messages: chats,
    const chatResponse = await openai.chat.completions.create({
      model: "deepseek/deepseek-r1-0528:free", // ✅ default model
      messages: chats,

    });
    // user.chats.push(chatResponse.data.choices[0].message);
    const reply = chatResponse.choices[0].message;

      // Save assistant reply
      user.chats.push(reply);

  } catch (error: any) {
    console.error("OpenAI API error:", error.response?.data || error.message);
  }


    //get latest response
  // user.chats.push(chatResponse.data.choices[0].message);
  await user.save();
  return res.status(200).json({chats:user.chats})

  }catch(err){

return res.status(500).json({message:"Something went wrong"})
  }
  
}

export async function sendChatsToUser(req: Request,res: Response,next: NextFunction){
  try{
    
    const user=await User.findById(res.locals.jwtData.id);
    if (!user){
      return res.status(401).send("User not registered or token malfunctioned")
    }
    if(user._id.toString()!==res.locals.jwtData.id){
      return res.status(401).send("Permission didn't match")
    }
   
    
    return res.status(200).json({message: "OK",chats:user.chats});


  }catch(error){
    console.log(error);
    return res.status(500).json({message: "Error",cause: error.message})

  }
  
}

export async function deleteChat(req: Request,res: Response,next: NextFunction){
  try{
    
    const user=await User.findById(res.locals.jwtData.id);
    if (!user){
      return res.status(401).send("User not registered or token malfunctioned")
    }
    if(user._id.toString()!==res.locals.jwtData.id){
      return res.status(401).send("Permission didn't match")
    }
   //@ts-ignore
    user.chats=[]
    await user.save();
    return res.status(200).json({message: "OK"});


  }catch(error){
    console.log(error);
    return res.status(500).json({message: "Error",cause: error.message})

  }
  
}