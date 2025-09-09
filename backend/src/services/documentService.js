import { PrismaClient } from "@prisma/client";
import { io } from "../index.js";

const prisma = new PrismaClient();

/**
 * Update a document's content, create a version,
 * and notify all connected clients.
*/
export async function updateDocWithVersion(req, res) {
    const { id } = req.params;
    const { content, userId } = req.body;

    try {
        const updatedDoc = await prisma.document.update({
            where: { id: docId },
            data: {
                content,
                versionCount: { increment: 1 }, // 🔑 bump count every update
            },
        });
        //create a new version
        await prisma.version.create({
            data: {
                docId,
                content,
                createdBy: userId,
            }
        });
        io.to(docId).emit("document-updated", updatedDoc);

        res.json(updatedDoc);
    } catch (error) {
        console.error(err);
        res.status(500).json({ error: "Error updating document" });
    }
}