import { NextFunction, Response,Request } from "express";
import User from "../models/User.js"
import {hash,compare} from "bcrypt";
import { createToken } from "../utils/token-manager.js";
import { COOKIE_NAME } from "../utils/constants.js";
export async function getAllUsers(req: Request,res: Response,next: NextFunction){
  try{
    const users=await User.find();
    return res.status(200).json({message: "OK",users});

  }catch(error){
    console.log(error);
    return res.status(500).json({message: "Error",cause: error.message})

  }
  
}
export async function userSignup(req: Request,res: Response,next: NextFunction){
  try{
    const {name,email,password}=req.body;
    const existing_user=await User.findOne({email})
    if(existing_user) return res.status(401).send("User already registered")
    const hashedPassword=await hash(password,10)
    const user=new User({name,email,password:hashedPassword})
    await user.save();
    //create token and save it as cookie
    res.clearCookie(COOKIE_NAME,{
      domain:"localhost",
      path: "/",
      httpOnly:true,
      signed: true,
    });
    const token =createToken(user._id.toString(),user.email,"7d")
    const expires=new Date();
    expires.setDate(expires.getDate()+7)
    //backend have to send token to the client in the form of cooky that cooky will store in the client's local system or browser for 7 days
    res.cookie(COOKIE_NAME,token,{
      path:"/",
      domain:"localhost",
      expires,
      httpOnly:true,
      signed: true,
    })
    return res.status(201).json({message: "OK",name:user.name,email:user.email});

  }catch(error){
    console.log(error);
    return res.status(500).json({message: "Error",cause: error.message})

  }
  
}

export async function userLogin(req: Request,res: Response,next: NextFunction){
  try{
    const {email,password}=req.body;
    const user=await User.findOne({email});
    if (!user){
      return res.status(401).send("User not registered")
    }
    const isPasswordCorrect=await compare(password,user.password)
    if(!isPasswordCorrect) return res.status(403).send("Incorrect Password");
    res.clearCookie(COOKIE_NAME,{
      domain:"localhost",
      path: "/",
      httpOnly:true,
      signed: true,
    });
    const token =createToken(user._id.toString(),user.email,"7d")
    const expires=new Date();
    expires.setDate(expires.getDate()+7)
    //backend have to send token to the client in the form of cooky that cooky will store in the client's local system or browser for 7 days
    res.cookie(COOKIE_NAME,token,{
      path:"/",
      domain:"localhost",
      expires,
      httpOnly:true,
      signed: true,
    })
    return res.status(201).json({message: "OK",name:user.name,email:user.email});


  }catch(error){
    console.log(error);
    return res.status(500).json({message: "Error",cause: error.message})

  }
  
}

export async function verifyUser(req: Request,res: Response,next: NextFunction){
  try{
    
    const user=await User.findById(res.locals.jwtData.id);
    if (!user){
      return res.status(401).send("User not registered or token malfunctioned")
    }
    if(user._id.toString()!==res.locals.jwtData.id){
      return res.status(401).send("Permission didn't match")
    }
   
    
    return res.status(201).json({message: "OK",name:user.name,email:user.email});


  }catch(error){
    console.log(error);
    return res.status(500).json({message: "Error",cause: error.message})

  }
  
}



export async function userLogout(req: Request,res: Response,next: NextFunction){
  try{
    
    const user=await User.findById(res.locals.jwtData.id);
    if (!user){
      return res.status(401).send("User not registered or token malfunctioned")
    }
    if(user._id.toString()!==res.locals.jwtData.id){
      return res.status(401).send("Permission didn't match")
    }
    res.clearCookie(COOKIE_NAME,{
      domain:"localhost",
      path: "/",
      httpOnly:true,
      signed: true,
    });
   
    
    return res.status(201).json({message: "OK",name:user.name,email:user.email});


  }catch(error){
    console.log(error);
    return res.status(500).json({message: "Error",cause: error.message})

  }
  
}