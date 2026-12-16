import  express from 'express'
import { createProject, deleteProject, getProject, getPublicProject, listProjects, publishProject, updateProjectFile } from '../controllers/project.controller.js'
import { authMiddleware } from '../middleware/auth.middleware.js';
import { chat } from '../controllers/chat.controller.js';

const projectRouter = express.Router();

// public route
projectRouter.get("/public/:id" , getPublicProject);

// protect all following route
projectRouter.use(authMiddleware)

projectRouter.post('/' , createProject)
projectRouter.get('/' , listProjects)
projectRouter.get('/:id' , getProject)
projectRouter.delete('/:id' , deleteProject)
projectRouter.put('/:id/files' , updateProjectFile)
projectRouter.post('/:id/publish' , publishProject)

// chat
projectRouter.post("/:id/chat" , chat)

export default projectRouter;