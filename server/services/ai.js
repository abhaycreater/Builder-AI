// import {createOpenAI} from '@ai-sdk/openai'
// import { generateObject } from 'ai';
// import pMap from "p-map";
// import { FileCodeSchema, FilePlanSchema, RevisionResultSchema } from './aiSchemas.js';
// import { buildFileCodeSystem, FILE_PLAN_SYSTEM, REVISE_SYSTEM } from './prompts.js';
// import { el } from 'zod/v4/locales';
// import { normalizeContent } from './contentNormalizer.js';
// import { validateAndFixCode, validateRevisionContent } from './codeValidator.js';

// // --- OpenRouter Model Client Setup ---
// const MODEL = process.env.OPENROUTER_MODEL || "openrouter/free";
// const MAX_CONCURRENCY = parseInt(process.env.AI_MAX_CONCURRENCY || "6", 10)

// const openrouter = createOpenAI({
//     baseURL: "https://openrouter.ai/api/v1",
//     apiKey: process.env.OPENROUTER_API_KEY,
// })

// const model = openrouter(MODEL);

// // Generate a single file's code
// async function generateSingleFile(file, allFiles, prompt, alreadyGeneratedFiles){
//      const system = buildFileCodeSystem(allFiles, alreadyGeneratedFiles);

//      const userMsg = `Project: ${prompt}\n\nWrite the complete code for: ${file.path}\nPurpose: ${file.description}`;

//      console.log(`[AI] Creating file: ${file.path}...`);
//      const { object } = await generateObject({
//         model,
//         schema: FileCodeSchema,
//         system,
//         prompt: userMsg,
//         maxRetries: 2,
//      })

//      let code = normalizeContent(object.code);

//      if(code.trim().length === 0){
//         throw new Error("Generated code is empty after normalization");
//      }

//      // Apply post-generation validation and auto-fixing
//      const validation = validateAndFixCode(code, file.path, {allPlannedFiles: allFiles});

//      code = validation.code;

//      if(validation.warnings.length > 0){
//         console.log(`[Validator] Code adjustments for ${file.path}:\n  - ${validation.warnings.join("\n  - ")}`);
//      }

//      console.log(`[AI] Created file: ${file.path} (${code.length} chars)`);
//      return {path: file.path, code}
// }

// // Generate project files: plan first, then build files in order with fallback retries
// export async function generateProject(prompt, callbacks){
//     // Phase 1: Plan
//     console.log(`[AI] Phase 1: Planning file structure for: "${prompt.slice(0,80)}..."`);
//     const { object: plan } = await generateObject({
//         model,
//         schema: FilePlanSchema,
//         system: FILE_PLAN_SYSTEM,
//         prompt: `Plan a React website for: ${prompt}`,
//         maxRetries: 2,
//     });

//     if(!plan.files.find((f)=> f.path === "/App.js")){
//         plan.files.unshift({
//             path: "/App.js",
//             description: "Main application entry point",
//             exports: "default App",
//             imports: ["./styles.css"],
//         })
//     }

//     if(!plan.files.find((f)=> f.path === "/styles.css")){
//         plan.files.push({
//              path: "/styles.css",
//             description: "Global CSS: Google Font import, keyframe animations, utility classes",
//             exports: "none",
//             imports: [],
//         })
//     }

//     if(callbacks?.onPlan){
//         await callbacks.onPlan(plan)
//     }

//     console.log(`[AI] Phase 2: Generating ${plan.files.length} files in parallel (concurrency=${MAX_CONCURRENCY}): ${plan.files.map((f)=> f.path).join(", ")}`);


//     const files = {};
//     let pendingFiles = plan.files.map((f)=>({...f}));

//     const maxRetryRounds = 2;

//     for (let round = 0; round <= maxRetryRounds; round++) {
//         if(pendingFiles.length === 0) break;

//         if(round > 0){
//             console.log(
//                 `[AI] Retry round ${round}/${maxRetryRounds} for ${pendingFiles.length} failed files: ${pendingFiles.map((f) => f.path).join(", ")}`,
//             );
//         }

//         const results = await pMap(
//             pendingFiles,
//             async (file) => {
//                 try {
//                     if (callbacks?.onFileStart){
//                         await callbacks.onFileStart(file.path)
//                     }

//                     const singleResult = await generateSingleFile(file, plan.files, prompt, files)

//                     if(callbacks?.onFileComplete){
//                         await callbacks.onFileComplete(file.path, singleResult.code)
//                     }
//                     return {success: true, file, result: singleResult }
//                 } catch (err) {
//                     return { success: false, file, error: err };
//                 }
//             },
//             {concurrency: MAX_CONCURRENCY},
//         )

//          const failedFiles = [];
//          for (const entry of results) {
//             if (entry.success) {
//                 const { path, code } = entry.result;
//                 files[path.startsWith("/") ? path : "/" + path] = code;
//             }else{
//                 console.warn(`[AI] File ${entry.file.path} failed in round ${round}: ${entry.error?.message || entry.error}`);
//                 failedFiles.push(entry.file)
//             }
//          }
//          pendingFiles = failedFiles;
//     }

//     if(pendingFiles.length > 0){
//         const failedPaths = pendingFiles.map((f)=>f.path).join(", ");
//         console.error(`[AI] Failed to generate ${pendingFiles.length} files after all retry rounds: ${failedPaths}`);

//         if (pendingFiles.some((f) => f.path === "/App.js")){
//             const ext = file.path.split(".").pop()?.toLowerCase();

//             if(ext === "css"){
//                 files[file.path] = `/* ${file.description} — Generation failed, please retry */\n`
//             }else{
//                 files[file.path] = "import React from 'react';\n\n" + 
//                 `// ⚠️ This file could not be generated. Please retry.\n` +
//                 `// Purpose: ${file.description}\n\n` + 
//                 "export default function Placeholder() {\n" +
//                 "  return (\n" +
//                     "    <div className='p-8 text-center text-zinc-400'>\n" +
//                     "      <p>⚠️ Component failed to generate. Please try again.</p>\n" +
//                     "    </div>\n" +
//                     "  );\n" +
//                     "}\n";
//             }
//         }

//     }

//     if(!files["/App.js"]){
//         throw new Error("AI did not generate /App.js entry point");
//     }

//     return {files, description: plan.projectDescription}
// }

// export async function reviseProject(prompt, manifest, relevantFiles, recentMessages){
//     const contextParts = [];

//     contextParts.push("## Current Project Files (manifest)");
//     contextParts.push("```");
//     for (const f of manifest) {
//         contextParts.push(`${f.path} (${f.hash}, ${f.size}B)`)
//     }
//     contextParts.push("```");

//     if(Object.keys(relevantFiles).length > 0){
//         contextParts.push("\n## File Contents (for reference)");
//         for (const [path, content] of Object.entries(relevantFiles)) {
//         contextParts.push(`\n### ${path}\n\`\`\`\n${content}\n\`\`\``)
//     }
//     }

//     if(recentMessages.length > 0){
//         contextParts.push("\n## Recent Conversation");
//         for (const msg of recentMessages.slice(-3)) {
//         contextParts.push(`${msg.role}: ${msg.content}`)
//     }
//     }

//     contextParts.push(`\n## Revision Request\n${prompt}`);

//     console.log("[AI] Revising project...");

//     const { object: rawParsed } = await generateObject({
//         model,
//         schema: RevisionResultSchema,
//         system: REVISE_SYSTEM,
//         prompt: contextParts.join("\n"),
//         maxRetries: 2
//     })

//     if(rawParsed && Array.isArray(rawParsed.operations)){
//         rawParsed.operations = rawParsed.operations.map((op)=>{
//             if(!op || typeof op !== "object") return op;

//             let opStr = String(op.op || "").trim().toLowerCase();

//             if(["create", "add", "new"].includes(opStr)) op.op = "create";
//             else if (["update", "edit", "modify", "patch"].includes(opStr)) op.op = "update";
//             else if (["delete", "remove", "del", "rm"].includes(opStr)) op.op = "delete";

//             if(op.path && typeof op.path === "string" && !op.path.startsWith("/")){
//                 op.path = "/" + op.path;
//             }

//             if (op.content) op.content = normalizeContent(op.content);
//             if (op.search) op.search = normalizeContent(op.search);
//             if (op.replace) op.replace = normalizeContent(op.replace);

//             if (op.op === "create" && op.content){
//                 const validation = validateRevisionContent(op.content, op.path, "create");
//                 op.content = validation.content;
//                 if(validation.warnings.length > 0){
//                     console.log(`[Validator] Revision Create adjustments for ${op.path}:\n  - ${validation.warnings.join("\n  - ")}`);
//                 }
//             }else if(op.op === "update" && op.replace){
//                  const validation = validateRevisionContent(op.replace, op.path, "update");
//                  op.replace = validation.content;
//                  if(validation.warnings.length > 0){
//                     console.log(`[Validator] Revision Update adjustments for ${op.path}:\n  - ${validation.warnings.join("\n  - ")}`);
//                  }
//             }
//             return op;
//         })
//     }
//     return rawParsed;
// }


import { createOpenAI } from "@ai-sdk/openai";
import { generateObject } from "ai";
import pMap from "p-map";

import {
    FileCodeSchema,
    FilePlanSchema,
    RevisionResultSchema,
} from "./aiSchemas.js";

import {
    buildFileCodeSystem,
    FILE_PLAN_SYSTEM,
    REVISE_SYSTEM,
} from "./prompts.js";

import { normalizeContent } from "./contentNormalizer.js";

import {
    validateAndFixCode,
    validateRevisionContent,
} from "./codeValidator.js";

// --------------------------------------------------
// OpenRouter Model Client Setup
// --------------------------------------------------

const MODEL = process.env.OPENROUTER_MODEL || "openrouter/free";

// Keep concurrency at 1 temporarily while debugging.
const MAX_CONCURRENCY = Math.max(
    1,
    parseInt(process.env.AI_MAX_CONCURRENCY || "1", 10) || 1
);

if (!process.env.OPENROUTER_API_KEY) {
    throw new Error("OPENROUTER_API_KEY is missing from environment variables.");
}

const openrouter = createOpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY,
});

const model = openrouter(MODEL);

// --------------------------------------------------
// Helper Functions
// --------------------------------------------------

function normalizePath(path = "") {
    const normalized = String(path).trim();

    if (!normalized) {
        throw new Error("Invalid file path received from AI.");
    }

    return normalized.startsWith("/")
        ? normalized
        : `/${normalized}`;
}

function logAIError(label, error) {
    console.error(`\n[AI ERROR] ${label}`);

    console.error({
        name: error?.name,
        message: error?.message,
        statusCode: error?.statusCode,
        status: error?.status,
        cause: error?.cause,
        stack: error?.stack,
    });
}

// --------------------------------------------------
// Generate a Single File
// --------------------------------------------------

async function generateSingleFile(
    file,
    allFiles,
    prompt,
    alreadyGeneratedFiles
) {
    const system = buildFileCodeSystem(
        allFiles,
        alreadyGeneratedFiles
    );

    const userMsg = `
Project: ${prompt}

Write the complete code for: ${file.path}

Purpose: ${file.description}
`;

    console.log(`[AI] Creating file: ${file.path}...`);

    const { object } = await generateObject({
        model,
        schema: FileCodeSchema,
        system,
        prompt: userMsg,
        maxRetries: 2,
    });

    let code = normalizeContent(object.code);

    if (!code || code.trim().length === 0) {
        throw new Error(
            `Generated code is empty after normalization: ${file.path}`
        );
    }

    const validation = validateAndFixCode(
        code,
        file.path,
        {
            allPlannedFiles: allFiles,
        }
    );

    code = validation.code;

    if (validation.warnings?.length > 0) {
        console.log(
            `[Validator] Code adjustments for ${file.path}:\n` +
            validation.warnings.map((warning) => `  - ${warning}`).join("\n")
        );
    }

    console.log(
        `[AI] Created file: ${file.path} (${code.length} chars)`
    );

    return {
        path: file.path,
        code,
    };
}

// --------------------------------------------------
// Generate Project
// --------------------------------------------------

export async function generateProject(prompt, callbacks = {}) {
    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
        throw new Error("A valid project prompt is required.");
    }

    // ----------------------------------------------
    // Phase 1: Generate File Plan
    // ----------------------------------------------

    console.log(
        `[AI] Phase 1: Planning file structure for: "${prompt.slice(0, 80)}..."`
    );

    let plan;

    try {
        const { object } = await generateObject({
            model,
            schema: FilePlanSchema,
            system: FILE_PLAN_SYSTEM,
            prompt: `Plan a React website for: ${prompt}`,
            maxRetries: 2,
        });

        plan = object;

        if (!plan || !Array.isArray(plan.files)) {
            throw new Error("AI returned an invalid project file plan.");
        }

        console.log(
            `[AI] Planning successful. Received ${plan.files.length} files.`
        );

    } catch (error) {
        logAIError("Phase 1 - Project planning failed", error);
        throw new Error(
            `Project planning failed: ${error?.message || "Unknown AI error"}`
        );
    }

    // ----------------------------------------------
    // Normalize Planned File Paths
    // ----------------------------------------------

    plan.files = plan.files.map((file) => ({
        ...file,
        path: normalizePath(file.path),
    }));

    // ----------------------------------------------
    // Ensure App.js Exists
    // ----------------------------------------------

    if (!plan.files.some((file) => file.path === "/App.js")) {
        plan.files.unshift({
            path: "/App.js",
            description: "Main application entry point",
            exports: "default App",
            imports: ["./styles.css"],
        });
    }

    // ----------------------------------------------
    // Ensure styles.css Exists
    // ----------------------------------------------

    if (!plan.files.some((file) => file.path === "/styles.css")) {
        plan.files.push({
            path: "/styles.css",
            description: "Global CSS: Google Font import, keyframe animations, utility classes",
            exports: "none",
            imports: [],
        });
    }

    // ----------------------------------------------
    // Phase 1 Callback
    // ----------------------------------------------

    if (callbacks.onPlan) {
        await callbacks.onPlan(plan);
    }

    console.log(
        `[AI] Phase 2: Generating ${plan.files.length} files ` +
        `(concurrency=${MAX_CONCURRENCY}): ` +
        plan.files.map((file) => file.path).join(", ")
    );

    // ----------------------------------------------
    // Phase 2: Generate Files
    // ----------------------------------------------

    const files = {};

    let pendingFiles = plan.files.map((file) => ({
        ...file,
    }));

    const maxRetryRounds = 2;

    for (let round = 0; round <= maxRetryRounds; round++) {
        if (pendingFiles.length === 0) {
            break;
        }

        if (round > 0) {
            console.log(
                `[AI] Retry round ${round}/${maxRetryRounds} for ` +
                `${pendingFiles.length} failed files: ` +
                pendingFiles.map((file) => file.path).join(", ")
            );
        }

        const results = await pMap(
            pendingFiles,
            async (file) => {
                try {
                    if (callbacks.onFileStart) {
                        await callbacks.onFileStart(file.path);
                    }

                    const result = await generateSingleFile(
                        file,
                        plan.files,
                        prompt,
                        files
                    );

                    if (callbacks.onFileComplete) {
                        await callbacks.onFileComplete(
                            result.path,
                            result.code
                        );
                    }

                    return {
                        success: true,
                        file,
                        result,
                    };

                } catch (error) {
                    logAIError(
                        `File generation failed: ${file.path}`,
                        error
                    );

                    return {
                        success: false,
                        file,
                        error,
                    };
                }
            },
            {
                concurrency: MAX_CONCURRENCY,
            }
        );

        const failedFiles = [];

        for (const entry of results) {
            if (entry.success) {
                const { path, code } = entry.result;

                files[normalizePath(path)] = code;

            } else {
                console.warn(
                    `[AI] File ${entry.file.path} failed in round ${round}: ` +
                    `${entry.error?.message || entry.error}`
                );

                failedFiles.push(entry.file);
            }
        }

        pendingFiles = failedFiles;
    }

    // ----------------------------------------------
    // Phase 3: Fallback for Failed Files
    // ----------------------------------------------

    if (pendingFiles.length > 0) {
        console.error(
            `[AI] Failed to generate ${pendingFiles.length} files ` +
            `after all retry rounds: ` +
            pendingFiles.map((file) => file.path).join(", ")
        );

        for (const failedFile of pendingFiles) {
            const path = normalizePath(failedFile.path);

            const ext = path
                .split(".")
                .pop()
                ?.toLowerCase();

            if (ext === "css") {
                files[path] =
                    `/* ${failedFile.description || path} — ` +
                    `Generation failed, please retry */\n`;

            } else if (ext === "json") {
                files[path] = "{}";

            } else {
                files[path] = `
import React from "react";

// This file could not be generated. Please retry.
// Purpose: ${failedFile.description || path}

export default function Placeholder() {
    return (
        <div className="p-8 text-center text-zinc-400">
            <p>Component failed to generate. Please try again.</p>
        </div>
    );
}
`;
            }

            // Persist fallback file using the existing callback.
            if (callbacks.onFileComplete) {
                await callbacks.onFileComplete(path, files[path]);
            }

            console.log(`[AI] Created fallback file: ${path}`);
        }
    }

    // ----------------------------------------------
    // Final Validation
    // ----------------------------------------------

    if (!files["/App.js"]) {
        throw new Error(
            "AI did not generate /App.js entry point. Project generation failed."
        );
    }

    console.log(
        `[AI] Project generation finished. Total files: ${Object.keys(files).length}`
    );

    return {
        files,
        description: plan.projectDescription || "",
    };
}

// --------------------------------------------------
// Revise Existing Project
// --------------------------------------------------

export async function reviseProject(
    prompt,
    manifest,
    relevantFiles,
    recentMessages
) {
    const contextParts = [];

    contextParts.push("## Current Project Files (manifest)");
    contextParts.push("```");

    for (const file of manifest) {
        contextParts.push(
            `${file.path} (${file.hash}, ${file.size}B)`
        );
    }

    contextParts.push("```");

    if (Object.keys(relevantFiles).length > 0) {
        contextParts.push("\n## File Contents (for reference)");

        for (const [path, content] of Object.entries(relevantFiles)) {
            contextParts.push(
                `\n### ${path}\n\`\`\`\n${content}\n\`\`\``
            );
        }
    }

    if (recentMessages.length > 0) {
        contextParts.push("\n## Recent Conversation");

        for (const message of recentMessages.slice(-3)) {
            contextParts.push(
                `${message.role}: ${message.content}`
            );
        }
    }

    contextParts.push(`\n## Revision Request\n${prompt}`);

    console.log("[AI] Revising project...");

    let rawParsed;

    try {
        const { object } = await generateObject({
            model,
            schema: RevisionResultSchema,
            system: REVISE_SYSTEM,
            prompt: contextParts.join("\n"),
            maxRetries: 2,
        });

        rawParsed = object;

    } catch (error) {
        logAIError("Project revision failed", error);
        throw error;
    }

    if (rawParsed && Array.isArray(rawParsed.operations)) {
        rawParsed.operations = rawParsed.operations.map((op) => {
            if (!op || typeof op !== "object") {
                return op;
            }

            const opStr = String(op.op || "")
                .trim()
                .toLowerCase();

            if (["create", "add", "new"].includes(opStr)) {
                op.op = "create";
            } else if (["update", "edit", "modify", "patch"].includes(opStr)) {
                op.op = "update";
            } else if (["delete", "remove", "del", "rm"].includes(opStr)) {
                op.op = "delete";
            }

            if (op.path && typeof op.path === "string") {
                op.path = normalizePath(op.path);
            }

            if (op.content) {
                op.content = normalizeContent(op.content);
            }

            if (op.search) {
                op.search = normalizeContent(op.search);
            }

            if (op.replace) {
                op.replace = normalizeContent(op.replace);
            }

            if (op.op === "create" && op.content) {
                const validation = validateRevisionContent(
                    op.content,
                    op.path,
                    "create"
                );

                op.content = validation.content;

                if (validation.warnings?.length > 0) {
                    console.log(
                        `[Validator] Revision Create adjustments for ${op.path}:\n` +
                        validation.warnings.map((warning) => `  - ${warning}`).join("\n")
                    );
                }

            } else if (op.op === "update" && op.replace) {
                const validation = validateRevisionContent(
                    op.replace,
                    op.path,
                    "update"
                );

                op.replace = validation.content;

                if (validation.warnings?.length > 0) {
                    console.log(
                        `[Validator] Revision Update adjustments for ${op.path}:\n` +
                        validation.warnings.map((warning) => `  - ${warning}`).join("\n")
                    );
                }
            }

            return op;
        });
    }

    return rawParsed;
}
