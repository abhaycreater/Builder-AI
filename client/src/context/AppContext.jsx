
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import { useNavigate } from "react-router-dom";
import api from "../api/api.js";
import toast from "react-hot-toast";
import debounce from 'lodash.debounce'

const AppContext = createContext(undefined);

export function AppContextProvider({ children }) {
  // Authentication states
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  // Project states
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [activeProject, setActiveProject] = useState(null);
  const [loadingActiveProject, setLoadingActiveProject] = useState(true);

  // Builder states
  const [chatLoading, setChatLoading] = useState(false);
  const [generatingProject, setGeneratingProject] = useState(false);
  const [activeFile, setActiveFile] = useState("/App.js");
  const [showCode, setShowCode] = useState(false);

  const navigate = useNavigate();

  // Check authentication session
  const checkSession = useCallback(async () => {
    try {
      const { data } = await api.get("/api/auth/me");
      setUser(data.user);
    } catch (error) {
      console.log("Session check failed:", error);
      setUser(null);
    } finally {
      setLoadingUser(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, []);

  // Login
  const login = async (email, password) => {
    try {
      const { data } = await api.post("/api/auth/login", {
        email,
        password,
      });

      setUser(data.user);
      toast.success("Welcome back!");
      navigate("/");
    } catch (error) {
      console.error("Login failed:", error);

      const errMsg =
        error?.response?.data?.error ||
        "Invalid email or password";

      toast.error(errMsg);
      throw error;
    }
  };

  // Register
  const register = async (name, email, password) => {
    try {
      const { data } = await api.post("/api/auth/signup", {
        name,
        email,
        password,
      });

      setUser(data.user);
      toast.success("Account created successfully!");
      navigate("/");
    } catch (error) {
      console.error("Registration failed:", error);

      const errMsg =
        error?.response?.data?.error ||
        "Registration failed";

      toast.error(errMsg);
      throw error;
    }
  };

  // Logout
  const logout = async () => {
    try {
      await api.post("/api/auth/logout");

      setUser(null);
      setProjects([]);
      setActiveProject(null);
      setChatLoading(false);

      toast.success("Logged out successfully");
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
      toast.error("Logout failed");
    }
  };

  // Load all projects
  const loadProjects = useCallback(async () => {
  if (!user) {
    setProjects([]);
    setLoadingProjects(false);
    return;
  }

  try {
    setLoadingProjects(true);

    const { data } = await api.get("/api/projects");

    console.log("Projects response:", data);

    // Support different backend response formats
    const projectList =
      Array.isArray(data)
        ? data
        : Array.isArray(data.projects)
        ? data.projects
        : Array.isArray(data.data)
        ? data.data
        : [];

    setProjects(projectList);
  } catch (error) {
    console.error(
      "Load projects error:",
      error.response?.data || error.message
    );

    setProjects([]);
    toast.error("Failed to load project list");
  } finally {
    setLoadingProjects(false);
  }
}, [user]);

  // Automatically load projects after authentication
  useEffect(() => {
  if (!loadingUser) {
    loadProjects();
  }
}, [loadingUser, loadProjects]);

  // Load individual project
  const loadProject = useCallback(
    async (id, silent = false) => {
      if (!user) return;

      if (!silent) {
        setLoadingActiveProject(true);
      }

      try {
        const { data } = await api.get(`/api/projects/${id}`);

        setActiveProject(data);

        // Default file selection
        const files = Object.keys(data.files || {});

        if (files.length > 0) {
          setActiveFile((prev) => {
            if (files.includes(prev)) return prev;
            if (files.includes("/App.js")) return "/App.js";

            return files[0];
          });
        }
      } catch (error) {
        console.error("Failed to load project:", error);

        if (!silent) {
          toast.error("Failed to load project details");
          navigate("/");
        }
      } finally {
        if (!silent) {
          setLoadingActiveProject(false);
        }
      }
    },
    [user, navigate]
  );

  // Automatically poll active project
  useEffect(() => {
    if (!user || !activeProject?._id) {
      setChatLoading(false);
      return;
    }

    const isOngoing = [
      "generating",
      "pending",
      "revising",
    ].includes(activeProject.status);

    if (!isOngoing) {
      setChatLoading(false);
      return;
    }

    setChatLoading(true);

    const interval = setInterval(() => {
      loadProject(activeProject._id, true);
    }, 2000);

    return () => clearInterval(interval);
  }, [
    activeProject?._id,
    activeProject?.status,
    user,
    loadProject,
  ]);

  // Generate new project
  const handleGenerate = useCallback(
    async (prompt) => {
      if (!user || !prompt.trim()) return;

      setGeneratingProject(true);

      try {
        const { data } = await api.post("/api/projects", {
          prompt,
        });

        toast.success("AI Agent is planning structure...");

        navigate(`/builder/${data._id}`);
      } catch (error) {
        console.error("Failed to generate project:", error);

        toast.error(
          error?.response?.data?.error ||
          "Failed to generate project"
        );
      } finally {
        setGeneratingProject(false);
      }
    },
    [navigate, user]
  );

  // Delete project
  const handleDelete = useCallback(
    async (id) => {
      if (!user) return;

      try {
        await api.delete(`/api/projects/${id}`);

        setProjects((prev) =>
          prev.filter((project) => project._id !== id)
        );

        toast.success("Project deleted successfully");
      } catch (error) {
        console.error("Failed to delete project:", error);
        toast.error("Failed to delete project");
      }
    },
    [user]
  );

  const handleChat = useCallback(
    async (prompt)=>{
      if(!activeProject || !user) return;
      setChatLoading(true);
      try {
        const {data} = await api.post(`/api/projects/${activeProject._id}/chat`, {prompt});
        setActiveProject(data)
        if(data.errors && data.errors.length > 0){
          toast.error(`${data.errors.length} revision patch(es) failed`);
        }else{
          toast.success(`Updated to version ${data.version}`);
        }
      } catch (error) {
        console.error("revision request failed: ", err);
        toast.error(err?.response?.data?.error || "Revision request failed");
      }finally{
        setChatLoading(false)
      }
    },[activeProject , user]
  )

  const debouncedSave = React.useMemo(
    ()=>debounce(async (files , id)=> {
      try {
        await api.put(`/api/projects/${id}/files`,{files})
      } catch (error) {
        console.error("Filede to auto-save files:",error);
        toast.error("Failed to save code modifications");
      }
    },1000 ),[]
  )

  useEffect(()=>{
    debouncedSave.flush()
  },[debouncedSave])

  const updateProjectFile = useCallback(
    async (files)=>{
      if(!activeProject || !user) return;
      debouncedSave(files , activeProject._id)
    },[activeProject , user ,debouncedSave]
  )
  return (
    <AppContext.Provider
      value={{
        // Authentication
        user,
        setUser,
        loadingUser,
        checkSession,
        login,
        register,
        logout,

        // Projects 
        projects,
        loadingProjects,
        activeProject,
        loadingActiveProject,
        loadProjects,
        loadProject,
        handleGenerate,
        handleDelete,
        handleChat,
        updateProjectFile,

        // Builder
        chatLoading,
        generatingProject,
        activeFile,
        setActiveFile,
        showCode,
        setShowCode,
        
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);

  if (context === undefined) {
    throw new Error(
      "useAppContext must be used within an AppContextProvider"
    );
  }

  return context;
}