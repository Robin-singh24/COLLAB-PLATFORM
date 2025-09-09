import express from "express";
import { PrismaClient } from "@prisma/client";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();
const prisma = new PrismaClient();

// Route to share a document with a user
router.post('/:docId/share', authMiddleware, async (req, res) => {
    const { docId } = req.params
    const { userId, role } = req.body;

    try {
        if(!["editor","viewer"].includes(role)){
            return res.status(400).json({message:"Invalid Role"});
        }

        const doc = await prisma.document.findUnique({
            where: { id: docId },
        });
        if (!doc || doc.ownerId !== req.user.id) {
            return res.status(403).json({ message: 'Only owner can share this document' });
        }
        const sharedDoc = await prisma.docShare.upsert({
            where: {
                docId_userId: {
                    docId,
                    userId,
                }
            },
            update: {
                role,
            },
            create: {
                docId,
                userId,
                role,
            }
        });
        res.json(sharedDoc);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to share document' });
    }
})

// remove a shared user
router.delete('/:docId/share/:userId', authMiddleware, async (req, res) => {
    const { docId, userId } = req.params;

    try {
        const doc = await prisma.document.findUnique({
            where: { id: docId },
        });
        if (!doc || doc.ownerId !== req.user.id) {
            return res.status(403).json({ message: 'only owner can remove a shared user' })
        }
        await prisma.docShare.delete({
            where: {
                docId_userId: {
                    docId,
                    userId,
                }
            },
        });
        res.json({ message: "Share removed successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to remove the shared user' })
    }
}); 

// Get all users with whom the document is shared
router.get('/:docId/shares', authMiddleware, async(req,res)=>{
    const { docId } = req.params;

    try {
        const shares = await prisma.docShare.findMany({
            where: { docId },
            include: {user:true},
        })
        res.json({shares});
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to fetch shares' })   
    }
})

//update role of a shared user
router.put('/:docId/share/:userId', authMiddleware, async(req,res)=>{
    try{
        const { docId, userId } = req.params;
        const { role } = req.body;
        if(!["editor","viewer"].includes(role)){
            return res.status(400).json({message:"Invalid Role"});
        }
        const doc = await prisma.document.findUnique({where:{id:docId}});
        if(!doc) return res.status(404).json({message:"Document not found"});
        if(doc.ownerId !== req.user.id){
            return res.status(403).json({message:"only owner can update role of a shared user"});
        }

        const updated = await prisma.docShare.update({
            where:{docId_userId:{docId,userId}},
            data:{role},
        });
        return res.json(updated);
    }catch(error){
        console.error(error);
        res.status(500).json({ message: 'Failed to update role' })   
    };
});

export default router;