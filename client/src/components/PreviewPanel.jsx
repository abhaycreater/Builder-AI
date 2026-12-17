
import React, {
    useMemo,
    useState,
    useEffect,
    useCallback,
    useRef
} from "react";

import {
    SandpackCodeEditor,
    SandpackLayout,
    SandpackPreview,
    SandpackProvider,
    useSandpack
} from "@codesandbox/sandpack-react";

import { detectDependencies } from "../utils/sandpackUtils";
import { useAppContext } from "../context/AppContext";
import SandpackErrorMonitor from "./SandpackErrorMonitor";


// Normalize files into simple string values
const normalizeFiles = (files = {}) => {
    const normalized = {};

    for (const [path, content] of Object.entries(files)) {
        normalized[path] =
            typeof content === "string"
                ? content
                : content?.code ?? content?.content ?? "";
    }

    return normalized;
};

 
// Compare two file objects
const areFilesEqual = (first = {}, second = {}) => {
    const firstPaths = Object.keys(first);
    const secondPaths = Object.keys(second);

    if (firstPaths.length !== secondPaths.length) {
        return false;
    }

    return firstPaths.every(
        (path) => first[path] === second[path]
    );
};


// Watch Sandpack file changes
function SandpackFileWatch({ onLiveFilesChange }) {

    const { sandpack } = useSandpack();

    const { activeProject, updateProjectFiles } = useAppContext();

    const projectRef = useRef(activeProject);
    const updateRef = useRef(null);
    const callbackRef = useRef(onLiveFilesChange);

    const timeoutRef = useRef(null);
    const initialSyncRef = useRef(true);

    // Keep latest project reference
    useEffect(() => {
        projectRef.current = activeProject;
    }, [activeProject]);

    // Keep latest update function
    useEffect(() => {
        updateRef.current = updateProjectFiles;
    }, [updateProjectFiles]);

    // Keep latest callback
    useEffect(() => {
        callbackRef.current = onLiveFilesChange;
    }, [onLiveFilesChange]);


    useEffect(() => {

        if (!sandpack.files) return;

        const updatedFiles = normalizeFiles(sandpack.files);

        const project = projectRef.current;

        if (!project) return;

        // Update local preview files
        if (typeof callbackRef.current === "function") {
            callbackRef.current(updatedFiles);
        }

        // Compare with original project files
        const originalFiles = normalizeFiles(project.files);

        const hasChanges = !areFilesEqual(
            originalFiles,
            updatedFiles
        );

        // Cancel previous synchronization
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }

        if (!hasChanges) return;

        // Debounce synchronization
        timeoutRef.current = setTimeout(async () => {

            try {

                if (typeof updateRef.current !== "function") {
                    console.error(
                        "updateProjectFiles is not a function:",
                        updateRef.current
                    );
                    return;
                }

                await updateRef.current(updatedFiles);

                console.log("Files synchronized successfully.");

            } catch (error) {

                console.error(
                    "File synchronization failed:",
                    error.response?.data || error.message
                );

            }

        }, 700);


        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
                timeoutRef.current = null;
            }
        };

    }, [sandpack.files]);


    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);


    return null;
}


// Main Preview Panel
const PreviewPanel = ({ project, activeFile, showCode }) => {

    const [showErrorOverlay, setShowErrorOverlay] = useState(true);

    const currentKey = `${project._id}-${project.version}`;

    const [liveFiles, setLiveFiles] = useState(
        () => normalizeFiles(project.files)
    );

    const [prevProjectKey, setPrevProjectKey] = useState(currentKey);


    // Reset files when project changes
    useEffect(() => {

        if (prevProjectKey !== currentKey) {

            setPrevProjectKey(currentKey);

            setLiveFiles(
                normalizeFiles(project.files)
            );
        }

    }, [currentKey, prevProjectKey, project.files]);


    // Handle live file changes
    const handleLiveFileChanges = useCallback((newFiles) => {

        setLiveFiles((previousFiles) => {

            if (areFilesEqual(previousFiles, newFiles)) {
                return previousFiles;
            }

            return newFiles;
        });

    }, []);


    // Convert files into Sandpack format
    const sandpackFiles = useMemo(() => {

        const spFiles = {};

        for (const [path, content] of Object.entries(liveFiles)) {

            spFiles[path] = {
                code: content,
                active: path === activeFile
            };

        }

        return spFiles;

    }, [liveFiles, activeFile]);


    // Detect dependencies
    const dependencies = useMemo(() => {

        return detectDependencies(liveFiles);

    }, [liveFiles]);


    return (

        <div className="h-full w-full">

            <SandpackProvider
                key={currentKey}
                template="react"
                files={sandpackFiles}
                customSetup={dependencies}

                options={{

                    externalResources: [
                        "https://cdn.tailwindcss.com",
                        "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
                    ],

                    classes: {
                        "sp-wrapper": "sp-wrapper",
                        "sp-layout": "sp-layout",
                        "sp-preview": "sp-preview"
                    },

                    logLevel: "error"

                }}

                theme={{

                    colors: {
                        surface1: "#ffffff",
                        surface2: "#f4f4f5",
                        surface3: "#e4e4e7",
                        clickable: "#71717a",
                        base: "#09090b",
                        disabled: "#a1a1aa",
                        hover: "#18181b",
                        accent: "#18181b",
                        error: "#ef4444",
                        errorSurface: "#fef2f2"
                    },

                    font: {
                        body: "'Urbanist', system-ui, -apple-system, sans-serif",
                        mono: "'Geist Mono', ui-monospace, monospace",
                        size: "13px",
                        lineHeight: "1.6"
                    }

                }}

            >

                {/* Watch Sandpack File Changes */}
                <SandpackFileWatch
                    onLiveFilesChange={handleLiveFileChanges}
                />

                {/* Monitor Preview Errors */}
                <SandpackErrorMonitor
                    onErrorChange={setShowErrorOverlay}
                />

                {/* Editor and Preview */}
                <SandpackLayout
                    style={{
                        height: "100%",
                        border: "none",
                        borderRadius: 0,
                        background: "transparent"
                    }}
                >

                    {showCode && (
                        <SandpackCodeEditor
                            showTabs
                            showLineNumbers
                            showInlineErrors
                            wrapContent
                            style={{
                                height: "100%",
                                flex: 1,
                                minWidth: 0
                            }}
                        />
                    )}

                    <SandpackPreview
                        showNavigator={false}
                        showRefreshButton
                        showOpenInCodeSandbox={false}
                        showSandpackErrorOverlay={showErrorOverlay}
                        style={{
                            height: "100%",
                            flex: showCode ? 1 : 2,
                            minWidth: 0
                        }}
                    />

                </SandpackLayout>

            </SandpackProvider>

        </div>
    );
};

export default PreviewPanel;
