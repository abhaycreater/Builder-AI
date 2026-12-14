
import React, { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

import { useAppContext } from "../context/AppContext";
import Loading from "../components/Loading";
import BuilderHeader from "../components/BuilderHeader";

import {
    FolderTreeIcon,
    MessageSquareIcon
} from "lucide-react";

import ChatPanel from "../components/ChatPanel";
import FileExplorer from "../components/FileExplorer";
import PreviewPanel from "../components/PreviewPanel";
import AgentProgressDashboard from "../components/AgentProgressDashboard";
import PublishModel from "../components/PublishModel";
import api from "../api/api";
import { exportProjectZip } from "../utils/exportProject";


const BuilderPage = () => {

    const { id } = useParams();
    const navigate = useNavigate();

    // Sidebar state
    const [leftTab, setLeftTab] = useState("chat");

    // Publishing state
    const [publishing, setPublishing] = useState(false);
    const [publishUrl, setPublishUrl] = useState(null);

    // App context
    const {
        activeProject,
        loadingActiveProject,
        activeFile,
        showCode,
        setActiveFile,
        setShowCode,
        loadProject,
        logout,
        chatLoading,
        handleChat
    } = useAppContext();


    // Load project
    useEffect(() => {

        if (!id) return;

        loadProject(id);

    }, [id, loadProject]);


    // Poll project while generating
    useEffect(() => {

        if (!id || !activeProject) return;

        if (
            activeProject.status !== "pending" &&
            activeProject.status !== "generating"
        ) {
            return;
        }

        const interval = setInterval(() => {
            loadProject(id, true);
        }, 1500);

        return () => clearInterval(interval);

    }, [id, activeProject?.status, loadProject]);


    // Open preview
    
const handleOpenPreview = useCallback(() => {
    if (!activeProject?._id) {
        toast.error("Project not found.");
        return;
    }

    // Open the preview page in a new browser tab
    const previewUrl = `${window.location.origin}/preview/${activeProject._id}`;

    window.open(
        previewUrl,
        "_blank",
        "noopener,noreferrer"
    );

}, [activeProject]);



    // Download project
    const handleDownload = useCallback(() => {

        if (!activeProject) return;
        exportProjectZip(activeProject)

    }, [activeProject]);


    // Publish project
    const handlePublish = useCallback(async () => {

        if (!activeProject?._id) return;

        try {

            setPublishing(true);

            // Connect this to your publish API
            await api.post(`/api/projects/${id}/publish`);
            const url = `${window.location.origin}/publish/${id}`;
            setPublishUrl(url)
            toast.success("Website published successfully.");

        } catch (error) {

            console.error("Publish error:", error);

            toast.error("Unable to publish project.");

        } finally {

            setPublishing(false);

        }

    }, [activeProject]);


    // Loading state
    if (loadingActiveProject || !activeProject) {
        return <Loading />;
    }


    // Ensure chat receives an array
    const projectMessages = Array.isArray(activeProject.messages)
        ? activeProject.messages
        : Array.isArray(activeProject.message)
            ? activeProject.message
            : [];


    return (

        <div className="h-screen flex flex-col bg-white overflow-hidden text-zinc-900 relative">

            {/* Builder Header */}
            <BuilderHeader
                projectName={activeProject.name}
                version={activeProject.version}
                showCode={showCode}
                publishing={publishing}
                onToggleShowCode={() => setShowCode(prev => !prev)}
                onOpenPreview={handleOpenPreview}
                onDownload={handleDownload}
                onBack={() => navigate("/")}
                onLogout={logout}
                onPublish={handlePublish}
            />


            {/* Builder Content */}
            <div className="flex-1 flex overflow-hidden">

                {/* Left Sidebar */}
                <aside className="w-[320px] shrink-0 flex flex-col border-r border-zinc-200 bg-white">

                    {/* Sidebar Tabs */}
                    <div className="flex border-b border-zinc-100">

                        {/* Chat Tab */}
                        <button
                            onClick={() => setLeftTab("chat")}
                            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium cursor-pointer transition-colors ${
                                leftTab === "chat"
                                    ? "text-zinc-900 border-b-2 border-zinc-900"
                                    : "text-zinc-400 hover:text-zinc-700"
                            }`}
                        >
                            <MessageSquareIcon size={13} />
                            Chat
                        </button>


                        {/* Files Tab */}
                        <button
                            onClick={() => setLeftTab("files")}
                            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium cursor-pointer transition-colors ${
                                leftTab === "files"
                                    ? "text-zinc-900 border-b-2 border-zinc-900"
                                    : "text-zinc-400 hover:text-zinc-700"
                            }`}
                        >
                            <FolderTreeIcon size={13} />
                            Files
                        </button>

                    </div>


                    {/* Sidebar Content */}
                    <div className="flex-1 overflow-hidden">

                        {leftTab === "chat" ? (

                            <ChatPanel
                                messages={projectMessages}
                                onSend={handleChat}
                                loading={chatLoading}
                            />

                        ) : (

                            <FileExplorer
                                files={activeProject.files || {}}
                                activeFile={activeFile}
                                onFileSelect={(path) => {

                                    setActiveFile(path);

                                    setShowCode(true);

                                }}
                            />

                        )}

                    </div>

                </aside>


                {/* Preview / Code Area */}
                <main className="flex-1 min-w-0 overflow-hidden">

                    {activeProject.status === "pending" ||
                    activeProject.status === "generating" ? (

                        <AgentProgressDashboard project={activeProject} />

                    ) : (

                        <PreviewPanel
                            project={activeProject}
                            activeFile={activeFile}
                            showCode={showCode}
                        />

                    )}

                </main>

            </div>

            {publishUrl && <PublishModel publishUrl={publishUrl} onClose={()=> setPublishUrl(null)}/>}

        </div>

    );
};

export default BuilderPage;
