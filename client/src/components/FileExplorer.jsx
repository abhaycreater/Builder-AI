
import React, { useMemo, useState } from "react";

import {
  FileCodeIcon,
  FileTextIcon,
  FolderIcon,
  FolderOpenIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  ImageIcon,
} from "lucide-react";

// Build recursive file tree
function buildTree(paths = []) {
  const root = [];

  const sortedPaths = [...paths].sort();

  for (const filePath of sortedPaths) {
    const parts = filePath.split("/").filter(Boolean);

    let current = root;

    for (let i = 0; i < parts.length; i++) {
      const name = parts[i];
      const isLast = i === parts.length - 1;

      const fullPath =
        "/" + parts.slice(0, i + 1).join("/");

      let existing = current.find(
        (node) => node.name === name
      );

      if (!existing) {
        existing = {
          name,
          path: fullPath,
          isDir: !isLast,
          children: [],
        };

        current.push(existing);
      }

      current = existing.children;
    }
  }

  return root;
}

// Get file icon based on extension
function getFileIcon(name) {
  const extension = name.split(".").pop()?.toLowerCase();

  if (["jsx", "js", "ts", "tsx"].includes(extension)) {
    return (
      <FileCodeIcon
        size={14}
        className="text-amber-500 shrink-0"
      />
    );
  }

  if (extension === "css" || extension === "scss") {
    return (
      <FileTextIcon
        size={14}
        className="text-sky-500 shrink-0"
      />
    );
  }

  if (["json", "html", "md"].includes(extension)) {
    return (
      <FileTextIcon
        size={14}
        className="text-emerald-500 shrink-0"
      />
    );
  }

  if (["png", "jpg", "jpeg", "svg", "webp"].includes(extension)) {
    return (
      <ImageIcon
        size={14}
        className="text-purple-500 shrink-0"
      />
    );
  }

  return (
    <FileTextIcon
      size={14}
      className="text-zinc-400 shrink-0"
    />
  );
}

// Recursive Tree Item
function TreeItem({
  node,
  activeFile,
  onFileSelect,
  depth = 0,
}) {
  const isActive = node.path === activeFile;

  const [isOpen, setIsOpen] = useState(true);

  // Folder UI
  if (node.isDir) {
    return (
      <div>

        <button
          onClick={() => setIsOpen((prev) => !prev)}
          className="w-full flex items-center gap-1.5 py-1.5 px-2 text-xs text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900 transition-colors"
          style={{
            paddingLeft: `${depth * 12 + 8}px`,
          }}
        >

          {isOpen ? (
            <ChevronDownIcon size={13} />
          ) : (
            <ChevronRightIcon size={13} />
          )}

          {isOpen ? (
            <FolderOpenIcon
              size={15}
              className="text-amber-500 shrink-0"
            />
          ) : (
            <FolderIcon
              size={15}
              className="text-amber-500 shrink-0"
            />
          )}

          <span className="truncate">
            {node.name}
          </span>

        </button>

        {isOpen && (
          <div>
            {node.children.map((child) => (
              <TreeItem
                key={child.path}
                node={child}
                activeFile={activeFile}
                onFileSelect={onFileSelect}
                depth={depth + 1}
              />
            ))}
          </div>
        )}

      </div>
    );
  }

  // File UI
  return (
    <button
      onClick={() => onFileSelect(node.path)}
      className={`w-full flex items-center gap-2 py-1.5 px-2 text-xs transition-colors rounded-md cursor-pointer ${
        isActive
          ? "bg-violet-50 text-violet-700 font-medium"
          : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900"
      }`}
      style={{
        paddingLeft: `${depth * 12 + 28}px`,
      }}
    >

      {getFileIcon(node.name)}

      <span className="truncate">
        {node.name}
      </span>

    </button>
  );
}

// Main File Explorer
const FileExplorer = ({
  files = {},
  activeFile,
  onFileSelect,
}) => {

  // Build file tree
  const tree = useMemo(() => {
    return buildTree(Object.keys(files || {}));
  }, [files]);

  return (
    <div className="h-full py-2 overflow-y-auto hide-scrollbar">

      {/* Heading */}
      <div className="flex items-center justify-between px-3 py-2">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
          Explorer
        </p>

        <span className="text-[10px] text-zinc-400">
          {Object.keys(files || {}).length} files
        </span>
      </div>

      {/* File Tree */}
      {tree.length > 0 ? (

        <div className="px-1">
          {tree.map((node) => (
            <TreeItem
              key={node.path}
              node={node}
              activeFile={activeFile}
              onFileSelect={onFileSelect}
            />
          ))}
        </div>

      ) : (

        <div className="flex flex-col items-center justify-center py-12 text-center">

          <FolderIcon
            size={28}
            className="text-zinc-300 mb-2"
          />

          <p className="text-xs text-zinc-400">
            No files found
          </p>

        </div>

      )}

    </div>
  );
};

export default FileExplorer;
