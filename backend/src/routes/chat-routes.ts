
import {Router} from "express";
import { verifyToken } from "../utils/token-manager.js";
import { chatCompletionValidator,validate } from "../utils/validators.js";
import { deleteChat, generateChatCompletion, sendChatsToUser } from "../controllers/chat-controller.js";
//Protected API
const chatRoutes = Router();
chatRoutes.post("/new",validate(chatCompletionValidator),verifyToken,generateChatCompletion)
chatRoutes.get("/all-chats",verifyToken,sendChatsToUser)
chatRoutes.delete("/delete-chats",verifyToken,deleteChat)
export default chatRoutes;