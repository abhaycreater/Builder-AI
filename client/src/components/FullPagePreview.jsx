
import React, { useMemo, useState } from "react";
import {
  SandpackLayout,
  SandpackPreview,
  SandpackProvider,
} from "@codesandbox/sandpack-react";

import { detectDependencies } from "../utils/sandpackUtils";
import SandpackErrorMonitor from "./SandpackErrorMonitor";

const FullPagePreview = ({ files }) => {
  const [showSandpackErrorOverlay, setShowSandpackErrorOverlay] =
    useState(true);

  // Convert backend files into Sandpack format
  const sandpackFiles = useMemo(() => {
    if (!files || typeof files !== "object") return {};

    const spFiles = {};

    Object.entries(files).forEach(([path, content]) => {
      spFiles[path] = {
        code:
          typeof content === "string"
            ? content
            : content?.code || "",
      };
    });

    return spFiles;
  }, [files]);

  // Detect dependencies
  const dependencies = useMemo(() => {
    if (!files) return {};

    return detectDependencies(files);
  }, [files]);

  return (
    <div className="h-screen w-screen overflow-hidden bg-white">

      <SandpackProvider
        template="react"
        files={sandpackFiles}
        customSetup={{
          dependencies,
        }}
        options={{
          externalResources: [
            "https://cdn.tailwindcss.com",
            "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css",
          ],
          logLevel: "error",
        }}
        className="h-full w-full"
      >
        <SandpackErrorMonitor
          onErrorChange={setShowSandpackErrorOverlay}
        />

        <SandpackLayout className="!h-full !w-full !border-none !bg-transparent">
          <SandpackPreview
            showNavigator={false}
            showRefreshButton={false}
            showOpenInCodeSandbox={false}
            showSandpackErrorOverlay={showSandpackErrorOverlay}
            className="!h-full !w-full"
          />
        </SandpackLayout>
      </SandpackProvider>

    </div>
  );
};

export default FullPagePreview;
