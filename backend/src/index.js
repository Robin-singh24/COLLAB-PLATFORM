import express from 'express';
import cors from "cors";
import dotenv from "dotenv";
import { PrismaClient } from '@prisma/client';
import http from 'http';
import { Server } from 'socket.io';


//route imports
import authRoutes from './routes/auth.js';
import documentRoutes from './routes/documents.js';
import shareRoutes from './routes/shares.js';
import versionRoutes from './routes/versions.js';
import userRoutes from "./routes/users.js";


dotenv.config();


const app = express();
const prisma = new PrismaClient();

app.use(express.json());
app.use(cors());


//Routes
app.use('/auth', authRoutes);
app.use('/documents', documentRoutes);
app.use('/shares', shareRoutes)
app.use('/versions', versionRoutes);
app.use("/users", userRoutes);


//Socket.io setup
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", // later change to frontend domain
        methods: ["GET", "POST"]
    }
});

const activeUsers = {};

// websocket connection
io.on("connection", (socket) => {
    console.log(`user connected ${socket.id}`);

    //join a doc room with user info
    socket.on("joinDoc", ({docId,user}) => {
        socket.join(docId);
        console.log(`user ${user?.name} with id ${socket.id} joined the doc ${docId}`);

        if(!activeUsers[docId]) activeUsers[docId] = [];
        if(!activeUsers[docId].some(u=>u.userId===user.userId)){
            activeUsers[docId].push(user);
        };
        io.to(docId).emit("presenceUpdate", activeUsers[docId]);
    })

    //handle changes
    socket.on("editDoc", async ({ docId, content, userId }) => {
        
        try {
            // 🔑 increment versionCount along with update
            const updatedDoc = await prisma.document.update({
                where: { id: docId },
                data: {
                    content,
                    versionCount: { increment: 1}
                }
            });
            // also add to version history
            await prisma.version.create({
                data:{
                    docId,
                    content,
                }
            });
            //show changes to other users in the room
            socket.to(docId).emit("docUpdate", {
                content,
                versionCount: updatedDoc.versionCount
            });
            
        } catch (error) {
            console.error("Error while editing doc", error.message);
        }
        
    })

    //leaving a doc room
    socket.on("leaveDoc", ({docId,user})=>{
        socket.leave(docId);
        if(activeUsers[docId]){
            activeUsers[docId] = activeUsers[docId].filter(u=>u.userId!==user.userId);
            io.to(docId).emit("presenceUpdate", activeUsers[docId]);
        }

        console.log(`user ${userId} left doc ${docId}`);
    })

    socket.on("disconnect", () => {
        console.log("A user disconnected", socket.id);
    })
})


//Basic route
app.get('/', (req, res) => {
    res.json({ message: "welcome to the API" });
})


//Health check route
app.get('/test', async (req, res) => {
    const users = await prisma.user.findMany();
    res.json(users);
});

export { io };

const PORT = process.env.PORT || 8000;
server.listen(PORT, () => { console.log(`Backend server is runnning on port ${PORT}`) });
