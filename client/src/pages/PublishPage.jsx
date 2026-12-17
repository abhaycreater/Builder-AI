
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { AlertCircleIcon } from "lucide-react";

import api from "../api/api";
import Loading from "../components/Loading";
import FullPagePreview from "../components/FullPagePreview";

const PublishPage = () => {
    const { id } = useParams();

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!id) {
            setError("Invalid website URL.");
            setLoading(false);
            return;
        }

        let isMounted = true;

        const fetchPublicProject = async () => {
            try {
                setLoading(true);
                setError("");

                // Do not add /api here.
                const { data } = await api.get(
                    `/projects/public/${id}`
                );

                const projectData = data?.data || data?.project || data;

                if (isMounted) {
                    setProject(projectData);
                }

            } catch (err) {
                console.error(
                    "Failed to load public project:",
                    err.response?.data || err.message
                );

                if (isMounted) {
                    setError(
                        err.response?.data?.error ||
                        err.response?.data?.message ||
                        "This website is not available or has not been published yet."
                    );
                }

            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchPublicProject();

        return () => {
            isMounted = false;
        };

    }, [id]);

    if (loading) {
        return <Loading />;
    }

    if (error || !project) {
        return (
            <div className="h-screen w-screen flex flex-col items-center justify-center bg-zinc-50 px-4 text-center">
                <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center text-red-600 mb-4">
                    <AlertCircleIcon size={26} />
                </div>

                <h1 className="text-xl font-semibold text-zinc-900 mb-2">
                    Website Unavailable
                </h1>

                <p className="text-sm text-zinc-500 max-w-sm leading-relaxed mb-6">
                    {error || "This website could not be found."}
                </p>

                <div className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                    BuilderAI
                </div>
            </div>
        );
    }

    if (!project.files || Object.keys(project.files).length === 0) {
        return (
            <div className="h-screen flex items-center justify-center text-zinc-500">
                No website files found.
            </div>
        );
    }

    return <FullPagePreview files={project.files} />;
};

export default PublishPage;
