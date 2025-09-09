import express from 'express';
import { PrismaClient } from '@prisma/client';
import authMiddleware from '../middleware/auth.js';
import { io } from '../index.js';

const router = express.Router();
const prisma = new PrismaClient();

// Create a new document
router.post('/', authMiddleware, async (req, res) => {
    const { title } = req.body;
    try {
        const doc = await prisma.document.create({
            data: {
                title,
                versionCount: 1,
                owner: {
                    connect: { id: req.user.id }
                }
            },
            include: { owner: true, shares: true, versions: true }
        })
        res.json(doc);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Internal Server Error" });
    }
})

// Get all documents for the logged in user
router.get('/', authMiddleware, async (req, res) => {
    try {
        const docs = await prisma.document.findMany({
            where: { ownerId: req.user.id },
            include: { shares: true, versions: true }
        });
        res.json(docs);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Internal Server Error" });
    }
})

// Get a specific document
router.get("/:id", authMiddleware, async (req, res) => {
    const { id } = req.params;

    try {
        const doc = await prisma.document.findUnique({
            where: { id },
            include: {
                shares: {
                    where: { userId: req.user.id },
                },
            },
        });

        if (!doc) {
            return res.status(404).json({ message: "Document not found" });
        }

        const isOwner = doc.ownerId === req.user.id;
        const isShared = doc.shares.length > 0; // user has a share entry

        if (!isOwner && !isShared) {
            return res.status(403).json({ message: "You do not have access to this document" });
        }

        res.json(doc);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch document" });
    }
});

// Update a document
router.put('/:id', authMiddleware, async (req, res) => {
    const { id } = req.params;
    const { title, content, versionCount } = req.body;
    try {
        // Try updating only if version matches
        const updatedDoc = await prisma.document.updateMany({
            where: { id, versionCount },
            data: { title, content, versionCount: { increment: 1 } },
        });
        if (updatedDoc.count === 0) {
            return res.status(409).json({ error: 'Conflict: Document has been updated by someone else' });
        }

        await prisma.version.create({
            data: {
                docId: id,
                content,
                createdBy: req.user.id
            }
        });

        const freshDoc = await prisma.document.findUnique({
            where: { id }
        });

        //broadcast change to all clients in this doc's room
        if (content) {
            io.to(id).emit("doc Updated", content);
        }

        res.json(freshDoc);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Failed to update document" });
    }
})

// Delete a document
router.delete('/:id', authMiddleware, async (req, res) => {
    const { id } = req.params;
    try {
        const deletedDoc = await prisma.document.deleteMany({
            where: { id, ownerId: req.user.id },
        });
        if (deletedDoc.count === 0) {
            return res.status(403).json({ error: "Access denied or Doc not found" });
        }
        res.json({ message: "Document deleted successfully" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Failed to delete document" });
    }
})

export default router;