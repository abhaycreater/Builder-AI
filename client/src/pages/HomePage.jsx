import React, { useEffect } from "react";
import {
  SparklesIcon,
  LogOutIcon,
  ClockIcon,
  Trash2Icon,
  ArrowRightIcon,
  FolderOpenIcon,
  RefreshCwIcon,
} from "lucide-react";

import { useAppContext } from "../context/AppContext";
import PromptInput from "../components/PromptInput";
import { homeTags } from "../assets/assets.js";
import { useNavigate } from "react-router-dom";
import moment from "moment";

const HomePage = () => {
  const {
    user,
    loadingUser,
    generatingProject,
    handleGenerate,
    logout,
    projects,
    loadingProjects,
    loadProjects,
    handleDelete,
  } = useAppContext();

  const navigate = useNavigate();

  const safeProjects = Array.isArray(projects) ? projects : [];

  const suggestions = ["Portfolio Website", "E-commerce Store", "Landing Page"];

  // Load projects when HomePage opens and authentication is ready
  useEffect(() => {
    if (!loadingUser && user) {
      loadProjects();
    }
  }, [loadingUser, user, loadProjects]);

  // Delete project
  const onDeleteProject = async (e, id) => {
    e.stopPropagation();

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this project?",
    );

    if (confirmDelete) {
      await handleDelete(id);
    }
  };

  // Open project
  const openProject = (id) => {
    if (!id) return;
    navigate(`/builder/${id}`);
  };

  return (
    <div className="relative min-h-screen overflow-hidden text-white font-sans bg-[url('/bg-img.png')] bg-cover bg-center bg-no-repeat">
      {/* Background */}
      <div className="fixed inset-0 bg-black/40 pointer-events-none" />

      <div className="fixed -top-40 -left-40 w-96 h-96 bg-purple-600/20 blur-[120px] rounded-full animate-pulse pointer-events-none" />

      <div className="fixed bottom-0 right-0 w-96 h-96 bg-red-600/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Navbar */}
      <nav className="relative z-20 flex items-center justify-between px-6 md:px-10 py-5 border-b border-white/10 backdrop-blur-md">
        <div
          onClick={() => navigate("/")}
          className="flex items-center gap-2 cursor-pointer"
        >
          <img src="/logo.svg" alt="BuilderAI Logo" className="size-7" />

          <span className="text-xl font-bold tracking-tight">BuilderAI</span>
        </div>

        <div className="flex items-center gap-4 text-sm">
          <span className="hidden sm:block text-zinc-300 max-w-40 truncate">
            {user?.name || user?.email}
          </span>

          <button
            onClick={logout}
            type="button"
            className="flex items-center gap-2 py-2 px-4 border border-white/20 text-white hover:bg-white/10 rounded-lg transition-all duration-300"
          >
            <LogOutIcon size={15} />
            Sign Out
          </button>
        </div>
      </nav>

      {/* Main */}
      <main className="relative z-10 min-h-[calc(100vh-73px)] flex flex-col items-center px-5 py-12 md:py-16">
        <div className="w-full max-w-3xl flex flex-col items-center">
          {/* Promo */}
          <div className="flex items-center gap-2 p-1.5 pr-4 bg-white/10 backdrop-blur-xl rounded-full border border-white/20 text-xs sm:text-sm text-white/90 shadow-lg shadow-purple-500/10">
            <span className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-red-600 to-purple-600 rounded-full text-[10px] font-bold tracking-wider">
              <SparklesIcon size={12} />
              PROMO
            </span>
            Create your first project for free.
          </div>

          {/* Heading */}
          <h1 className="text-center text-4xl sm:text-5xl md:text-7xl font-semibold tracking-tight mt-8 leading-tight">
            Let's build your app
            <span className="block mt-2 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-red-400">
              together with AI.
            </span>
          </h1>

          {/* Description */}
          <p className="text-center text-sm sm:text-base md:text-lg max-w-xl mt-6 text-white/60 leading-relaxed">
            Describe your idea and watch AI design, structure, and build your
            website instantly. No coding required.
          </p>

          {/* Prompt Input */}
          <div className="w-full flex justify-center mt-8">
            <PromptInput
              onSubmit={handleGenerate}
              loading={generatingProject}
              placeholder="Create a modern portfolio website..."
              variant="glass"
              autoFocus
            />
          </div>

          {/* Suggestions */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
            <span className="text-xs text-white/40">Try:</span>

            {suggestions.map((item) => (
              <button
                key={item}
                type="button"
                disabled={generatingProject}
                onClick={() => handleGenerate(item)}
                className="text-xs px-3 py-2 rounded-full border border-white/10 bg-white/5 text-white/60 hover:text-white hover:bg-white/10 hover:border-white/30 disabled:opacity-40 transition-all duration-300"
              >
                {item}
              </button>
            ))}
          </div>

          {/* Marquee */}
          <div className="masked-marquee w-full mt-6 max-w-2xl overflow-hidden py-2">
            <div className="animate-marquee flex gap-3 w-max">
              {[...homeTags, ...homeTags].map((tag, i) => (
                <button
                  key={`${tag}-${i}`}
                  type="button"
                  onClick={() => handleGenerate(tag)}
                  disabled={generatingProject}
                  className="px-4 py-1.5 border rounded-full text-sm text-white bg-white/10 border-white/25 hover:bg-white/20 transition cursor-pointer shrink-0 disabled:opacity-40"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Projects Section */}
          <div className="mt-14 w-full">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <FolderOpenIcon size={16} className="text-purple-300" />

                <p className="text-xs font-semibold uppercase text-zinc-100 tracking-widest">
                  All Projects
                </p>

                <span className="text-xs text-zinc-400">
                  ({safeProjects.length})
                </span>
              </div>

              {/* Refresh */}
              <button
                type="button"
                onClick={loadProjects}
                disabled={loadingProjects}
                className="flex items-center gap-2 text-xs text-zinc-300 hover:text-white transition disabled:opacity-40"
              >
                <RefreshCwIcon
                  size={13}
                  className={loadingProjects ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>

            {/* Loading */}
            {loadingProjects ? (
              <div className="flex items-center justify-center py-12 text-white/60 gap-3">
                <div className="size-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />

                <span className="text-sm">Loading your projects...</span>
              </div>
            ) : safeProjects.length === 0 ? (
              /* Empty State */
              <div className="text-center py-12 rounded-xl border border-white/10 bg-white/5 backdrop-blur-md">
                <div className="size-12 mx-auto rounded-xl bg-purple-500/10 flex items-center justify-center mb-4">
                  <FolderOpenIcon size={24} className="text-purple-300" />
                </div>

                <p className="text-sm font-medium text-white">
                  No projects yet
                </p>

                <p className="text-xs text-white/50 mt-2">
                  Create your first project using the AI prompt above.
                </p>

                <button
                  type="button"
                  onClick={loadProjects}
                  className="mt-5 text-xs text-purple-300 hover:text-purple-200"
                >
                  Load projects again
                </button>
              </div>
            ) : (
              /* Projects List */
              <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
                {safeProjects.map((project) => {
                  const projectDate = project.updatedAt || project.createdAt;

                  return (
                    <div
                      key={project._id}
                      onClick={() => openProject(project._id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          openProject(project._id);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 flex items-center justify-between group hover:border-purple-400/30 hover:bg-white/10 backdrop-blur-md transition-all cursor-pointer"
                    >
                      {/* Project Information */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {project.name || project.prompt || "Untitled Project"}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 mt-1">
                          <span className="text-xs text-zinc-300 flex items-center gap-1">
                            <ClockIcon size={11} />

                            {projectDate && moment(projectDate).isValid()
                              ? moment(projectDate).fromNow()
                              : "Recently created"}
                          </span>

                          <span className="text-xs text-white/60">
                            v{project.version ?? 1}
                          </span>

                          {project.status && (
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full border ${
                                project.status === "completed"
                                  ? "text-emerald-300 border-emerald-400/20 bg-emerald-400/10"
                                  : project.status === "failed"
                                    ? "text-red-300 border-red-400/20 bg-red-400/10"
                                    : "text-yellow-300 border-yellow-400/20 bg-yellow-400/10"
                              }`}
                            >
                              {project.status}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 ml-3">
                        <button
                          type="button"
                          onClick={(e) => onDeleteProject(e, project._id)}
                          aria-label="Delete project"
                          className="p-2 rounded-md text-zinc-300 hover:text-red-400 hover:bg-red-500/10 sm:opacity-0 sm:group-hover:opacity-100 transition-all"
                        >
                          <Trash2Icon size={15} />
                        </button>

                        <ArrowRightIcon
                          size={15}
                          className="text-zinc-400 group-hover:text-white transition-colors"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default HomePage;
