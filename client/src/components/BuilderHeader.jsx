
import {
  ArrowLeftIcon,
  Code2Icon,
  DownloadIcon,
  ExternalLinkIcon,
  EyeIcon,
  GlobeIcon,
  Loader2Icon,
  LogOutIcon,
} from "lucide-react";

import React from "react";

const BuilderHeader = ({
  projectName,
  version,
  showCode,
  publishing,
  onToggleShowCode,
  onOpenPreview,
  onDownload,
  onBack,
  onLogout,
  onPublish,
}) => {
  return (
    <header className="h-14 shrink-0 flex items-center justify-between gap-3 px-3 md:px-5 border-b border-zinc-200 bg-white">

      {/* Left Section */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          onClick={onBack}
          title="Go back"
          className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-950 hover:bg-zinc-100 cursor-pointer"
        >
          <ArrowLeftIcon size={17} />
        </button>

        <img
          src="/logo.svg"
          alt="Logo"
          className="invert size-5 shrink-0"
        />

        <span className="text-sm font-semibold text-zinc-800 truncate max-w-28 sm:max-w-40 md:max-w-50">
          {projectName || "Untitled Project"}
        </span>

        <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-500 font-medium shrink-0">
          v{version || 1}
        </span>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-1.5 shrink-0">

        {/* Toggle Code / Preview */}
        <button
          onClick={onToggleShowCode}
          title={showCode ? "Show Preview" : "Show Code"}
          className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 md:px-3 border border-zinc-200 text-xs font-medium rounded-lg cursor-pointer transition-colors ${
            showCode
              ? "bg-zinc-100 text-zinc-900"
              : "bg-white text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
          }`}
        >
          {showCode ? (
            <>
              <EyeIcon size={13} />
              <span className="hidden sm:inline">Preview</span>
            </>
          ) : (
            <>
              <Code2Icon size={13} />
              <span className="hidden sm:inline">Code</span>
            </>
          )}
        </button>

        {/* Open Preview */}
        <button
          onClick={onOpenPreview}
          title="Open Preview"
          className="inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 md:px-3 border border-zinc-200 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 text-xs font-medium rounded-lg cursor-pointer transition-colors"
        >
          <ExternalLinkIcon size={13} />
          <span className="hidden md:inline">Open Preview</span>
        </button>

        {/* Publish */}
        <button
          onClick={onPublish}
          disabled={publishing}
          title="Publish Project"
          className="inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 md:px-3 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-medium rounded-lg cursor-pointer transition-colors"
        >
          {publishing ? (
            <Loader2Icon size={13} className="animate-spin" />
          ) : (
            <GlobeIcon size={13} />
          )}

          <span className="hidden sm:inline">
            {publishing ? "Publishing..." : "Publish"}
          </span>
        </button>

        {/* Export */}
        <button
          onClick={onDownload}
          title="Export Project"
          className="inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 md:px-3 border border-zinc-200 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 text-xs font-medium rounded-lg cursor-pointer transition-colors"
        >
          <DownloadIcon size={13} />
          <span className="hidden sm:inline">Export</span>
        </button>

        {/* Logout */}
        <button
          onClick={onLogout}
          title="Sign Out"
          className="inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 md:px-3 border border-zinc-200 text-zinc-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-xs font-medium rounded-lg cursor-pointer transition-colors"
        >
          <LogOutIcon size={13} />
          <span className="hidden md:inline">Sign Out</span>
        </button>

      </div>
    </header>
  );
};

export default BuilderHeader;
