
import { Project } from "../models/Project.js";
import { reviseProject } from "../services/ai.js";
import { applyOperations } from "../services/diff.js";

export function buildManifest(files) {
    const manifest = [];

    for (const [path, entry] of Object.entries(files)) {
        manifest.push({
            path,
            hash: entry.hash,
            size: entry.content.length
        });
    }

    return manifest;
}

// POST /api/projects/:id/chat
// Send a revision prompt and update the project.

export async function chat(req, res) {
    try {
        const { prompt } = req.body;

        // Validate prompt
        if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
            return res.status(400).json({
                error: "Prompt is required"
            });
        }

        // Check authentication
        if (!req.user) {
            return res.status(401).json({
                error: "Unauthorized"
            });
        }

        // Find project belonging to logged-in user
        const project = await Project.findOne({
            _id: req.params.id,
            owner: req.user.userId
        });

        if (!project) {
            return res.status(404).json({
                error: "Project not found"
            });
        }

        // Set revision status
        project.status = "revising";

        project.messages.push({
            role: "user",
            content: prompt,
            timestamp: new Date()
        });

        await project.save();

        try {
            // Build manifest
            const manifest = buildManifest(project.files);

            // Extract file contents
            const relevantFiles = {};

            for (const [path, entry] of Object.entries(project.files)) {
                relevantFiles[path] = entry.content;
            }

            // Get recent conversation history
            const recentMessages = project.messages.slice(-4).map((m) => ({
                role: m.role,
                content: m.content
            }));

            console.log(
                `[AI] Revising project ${project._id}: "${prompt.slice(0, 80)}..." (${manifest.length} files)`
            );

            // Call AI service
            const result = await reviseProject(
                prompt,
                manifest,
                relevantFiles,
                recentMessages
            );

            console.log(
                `[AI] GOT ${result.operations.length} operations: ${result.description}`
            );

            // Apply AI-generated operations
            const {
                files: updatedFiles,
                applied,
                errors
            } = applyOperations(project.files, result.operations);

            if (errors.length > 0) {
                console.warn("[Diff] Operation errors:", errors);
            }

            // Update project
            project.files = updatedFiles;
            project.markModified("files");

            project.version += 1;
            project.status = "completed";

            project.messages.push({
                role: "assistant",
                content: result.description +
                    (errors.length > 0
                        ? `\n\nSome operations failed: ${errors.join(", ")}`
                        : ""),
                timestamp: new Date()
            });

            await project.save();

            // Convert files into simple object
            const filesObj = {};

            for (const [path, entry] of Object.entries(project.files)) {
                filesObj[path] = entry.content;
            }

            // Return updated project
            return res.json({
                _id: project._id,
                name: project.name,
                description: project.description,
                files: filesObj,
                messages: project.messages,
                version: project.version,
                status: project.status,
                applied,
                errors,
                aiDescription: result.description
            });

        } catch (error) {
            console.error("[AI Revision Error]", error.message);

            project.status = "failed";
            await project.save();

            return res.status(500).json({
                error: error.message || "Failed to process revision request"
            });
        }

    } catch (error) {
        console.error("[Chat Controller Error]", error.message);

        return res.status(500).json({
            error: "Internal server error"
        });
    }
}