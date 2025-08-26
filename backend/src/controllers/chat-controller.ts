import { NextFunction, Response,Request } from "express";
import User from "../models/User.js"
import { configureOpenAI } from "../config/openai-config.js";
import { ChatCompletionMessageParam } from "openai/resources/chat/completions"; // new SDK type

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
    const chats: ChatCompletionMessageParam[] = user.chats.map(({ role, content }) => {
      if (role === "user" || role === "assistant" ) {
        return { role, content };
      }
      throw new Error(`Unsupported role: ${role}`);
    });
    chats.push({content:message,role:"user"});
    user.chats.push({content:message,role:"user"})
    const openai=configureOpenAI();
    try {
    const chatResponse = await openai.chat.completions.create({
      model: "deepseek/deepseek-r1-0528:free", 
      messages: chats,

    });
    
    const reply = chatResponse.choices[0].message;
    user.chats.push(reply);

  } catch (error: any) {
    console.error("OpenAI API error:", error.response?.data || error.message);
  }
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