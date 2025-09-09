import express from 'express';
import { PrismaClient } from '@prisma/client';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// Save a new version of the document
router.post('/:docId', authMiddleware, async (req, res) => {
    const { docId } = req.params;
    const { snapShot } = req.body;
    try {
        const document = await prisma.document.findUnique({
            where: { id: parseInt(docId) },
            include: { shares: { where: { userId: req.user.id } } },
        });

        if (!document) {
            return res.status(404).json({ error: "Document not found" });
        }

        const isOwner = document.ownerId === req.user.id;
        const isEditor = document.shares.some(share => share.role === 'editor');

        if (!isOwner && !isEditor) {
            return res.status(403).json({ message: "You do not have permission to save version" });
        }

        const version = await prisma.version.create({
            data: {
                docId: parseInt(docId),
                snapShot: Buffer.from(snapShot)
            }
        });

        res.json({
            ...version,
            snapShot: version.snapShot.toString()
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to save version" });
    }
});

// Get all versions of a document
router.get("/:docId", authMiddleware, async (req, res) => {
    const { docId } = req.params;
    try {
        const versions = await prisma.version.findMany({
            where: { docId: parseInt(docId) },
            orderBy: { createdAt: 'desc' }
        });

        const formattedVersions = versions.map(version => ({
            ...version,
            snapShot: version.snapShot.toString()
        }));

        res.json(formattedVersions);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to fetch versions" });
    }
});

// Get a specific version
router.get("/:docId/:versionId", authMiddleware, async (req, res) => {
    const { docId, versionId } = req.params;
    try {
        const version = await prisma.version.findUnique({
            where: { id: parseInt(versionId) },
        });

        if (!version || version.docId !== parseInt(docId)) {
            return res.status(404).json({ error: "Version not found" });
        }

        res.json({
            ...version,
            snapShot: version.snapShot.toString()
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to fetch version" });
    }
});

// Restore a document to a previous version
router.post("/:docId/:versionId/restore", authMiddleware, async (req, res) => {
    const { docId, versionId } = req.params;
    try {
        const version = await prisma.version.findUnique({
            where: { id: parseInt(versionId) },
        });

        if (!version || version.docId !== parseInt(docId)) {
            return res.status(404).json({ error: "Version not found" });
        }

        // Check permissions
        const document = await prisma.document.findUnique({
            where: { id: parseInt(docId) },
            include: { shares: { where: { userId: req.user.id } } },
        });

        if (!document) {
            return res.status(404).json({ error: "Document not found" });
        }

        const isOwner = document.ownerId === req.user.id;
        const isEditor = document.shares.some(share => share.role === 'editor');

        if (!isOwner && !isEditor) {
            return res.status(403).json({ message: "You do not have permission to restore version" });
        }

        const versionCount = await prisma.version.count({
            where: { docId: parseInt(docId) }
        });

        const newVersion = await prisma.version.create({
            data: {
                docId: parseInt(docId),
                snapShot: version.snapShot,
                versionNumber: versionCount + 1,
            },
        });

        await prisma.document.update({
            where: { id: parseInt(docId) },
            data: { content: version.snapShot.toString() }
        });

        return res.json({
            message: "Document restored successfully",
            newVersion: {
                ...newVersion,
                snapShot: newVersion.snapShot.toString()
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to restore version" });
    }
});

export default router;