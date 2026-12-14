
import React, { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

import { useAppContext } from "../context/AppContext";
import Loading from "../components/Loading";
import BuilderHeader from "../components/BuilderHeader";
import { FolderTreeIcon, MessageSquareIcon } from "lucide-react";

const BuilderPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [leftTab, setLeftTab] = useState("chat");
  const [publishing, setPublishing] = useState(false);
  const [publishUrl, setPublishUrl] = useState(null);

  const {
    activeProject,
    loadingActiveProject,
    activeFile,
    showCode,
    setActiveFile,
    setShowCode,
    loadProject,
    logout,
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

    
    if (publishUrl) {
      window.open(publishUrl, "_blank", "noopener,noreferrer");
      return;
    }

    toast("Preview is not available yet.");
  }, [publishUrl]);

  // Download project
  const handleDownload = useCallback(() => {
    if (!activeProject?.files) {
      toast.error("No project files available to export.");
      return;
    }

    toast("Export functionality will be implemented next.");
  }, [activeProject]);

  // Publish project
  const handlePublish = useCallback(async () => {
    if (!activeProject?._id) return;

    try {
      setPublishing(true);

      // We'll connect this to your mock API.
      toast("Publish functionality will be implemented next.");

    } catch (error) {
      console.error("Publish error:", error);
      toast.error("Unable to publish project.");
    } finally {
      setPublishing(false);
    }
  }, [activeProject]);

  // Loading
  if (loadingActiveProject || !activeProject) {
    return <Loading />;
  }

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden text-zinc-900 relative">

      <BuilderHeader
        projectName={activeProject.name}
        version={activeProject.version}
        showCode={showCode}
        publishing={publishing}
        onToggleShowCode={() => setShowCode(!showCode)}
        onOpenPreview={handleOpenPreview}
        onDownload={handleDownload}
        onBack={() => navigate("/")}
        onLogout={logout}
        onPublish={handlePublish}
      />

      {/* Builder content will go here */}

      <div className="flex-1 flex overflow-hidden">
        {/* left sidebar */}
        <div className="w-[320px] shrink-0 flex flex-col border-r border-zinc-200 bg-white">
          {/* sidebar tab */}
          <div className="flex border-b border-zinc-100">
            <button onClick={()=> setLeftTab("chat")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium cursor-pointer ${leftTab === "chat" ? "text-zinc-900 border-b-2 boredr-zinc-900" : "text-zinc-400 hover:text-zinc-700"}`}
              >
                <MessageSquareIcon size={13}/> Chat
              </button>

              <button onClick={()=> setLeftTab("files")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium cursor-pointer ${leftTab === "files" ? "text-zinc-900 border-b-2 boredr-zinc-900" : "text-zinc-400 hover:text-zinc-700"}`}
              >
                <FolderTreeIcon size={13}/> Chat
              </button>
          </div>


          {/* sidebar content */}
          <div className="flex-1 overflow-hidden">
            {
              leftTab === 'chat' ? (
                <div></div>
              ):(
                <div></div>
              )
            }
          </div>

          
        </div>
        {/* preview / code area */}
      </div>

    </div>
  );
};

export default BuilderPage;
