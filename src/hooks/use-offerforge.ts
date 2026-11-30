import { useEffect, useState, useCallback } from "react";
import { apiFetch } from "@/lib/api";
import { supabase } from "@/lib/supabase";
import {
    Job,
    Application,
    ApplicationStage,
    ActivityItem,
    jobs as mockJobs,
    applications as mockApps,
    activityFeed as mockActivity,
    profile as mockProfile,
} from "@/lib/mock-data";

const logoColors = [
    "from-violet-500 to-indigo-600",
    "from-slate-700 to-black",
    "from-indigo-500 to-purple-600",
    "from-emerald-500 to-green-600",
    "from-amber-600 to-orange-700",
];

function normalizeStage(raw: string): ApplicationStage {
    const s = (raw || "saved").toLowerCase().replace(/\s+/g, "-");
    if (["saved", "applied", "phone-screen", "interview", "offer", "rejected"].includes(s)) {
        return s as ApplicationStage;
    }
    return "applied";
}

function parseNotes(raw: string | null) {
    if (!raw) return [];
    try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
    } catch {
        // Plain-text fallback
    }
    return [{ id: "n1", text: raw, timestamp: new Date().toISOString().split("T")[0], author: "You" }];
}

export function useOfferForgeData() {
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [profile, setProfile] = useState({
        ...mockProfile,
        name: "Candidate",
        title: "Full Stack Software Engineer",
        githubUrl: "",
    });
    const [jobs, setJobs] = useState<Job[]>([]);
    const [applications, setApplications] = useState<Application[]>([]);
    const [activityFeed, setActivityFeed] = useState<ActivityItem[]>([]);

    const refresh = useCallback(async () => {
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                setIsAuthenticated(false);
                setProfile({ ...mockProfile, githubUrl: "" });
                setJobs(mockJobs);
                setApplications(mockApps);
                setActivityFeed(mockActivity);
                setLoading(false);
                return;
            }

            setIsAuthenticated(true);
            const data = await apiFetch("/bootstrap");

            const userSkills: string[] = data.profile?.skills || [];
            if (data.profile) {
                setProfile({
                    name: data.profile.full_name || session.user.email?.split("@")[0] || "Candidate",
                    title: data.profile.target_role || "Full Stack Software Engineer",
                    location: "Remote / Hybrid",
                    skills: userSkills,
                    experience: Number(data.profile.years_experience || 0),
                    targetSalary: 150000,
                    preferredWorkMode: ["remote", "hybrid"],
                    githubUrl: data.profile.github_url || "",
                });
            }

            const mappedJobs: Job[] = (data.jobs || []).map((j: any, idx: number) => {
                const reqSkills: string[] = j.required_skills || [];
                const matchedCount = reqSkills.filter((s) =>
                    userSkills.some((u) => u.toLowerCase() === s.toLowerCase())
                ).length;
                const skillPct = reqSkills.length ? Math.round((matchedCount / reqSkills.length) * 100) : 80;

                return {
                    id: j.id,
                    title: j.title,
                    company: j.company,
                    logo: j.company_logo_char || j.company?.[0]?.toUpperCase() || "O",
                    logoColor: logoColors[idx % logoColors.length],
                    location: j.location || "Remote",
                    workMode: j.location?.toLowerCase().includes("hybrid") ? "hybrid" : "remote",
                    type: "full-time",
                    level: Number(j.min_experience_years) === 0 ? "entry" : "mid",
                    salaryMin: 120000,
                    salaryMax: 160000,
                    postedDaysAgo: 1,
                    matchScore: j.matchScore ?? 80,
                    matchReasons: [
                        { label: "Skills overlap", weight: Math.max(skillPct, 20) },
                        { label: "Experience fit", weight: Number(data.profile?.years_experience || 0) >= Number(j.min_experience_years || 0) ? 95 : 65 },
                        { label: "Role alignment", weight: 85 },
                    ],
                    skills: reqSkills,
                    description: `${j.title} position at ${j.company} (${j.salary_range || "Competitive package"}).`,
                    responsibilities: [
                        "Architect and ship reliable, user-facing features",
                        "Collaborate across engineering and product teams",
                        "Write clean, well-tested production code",
                    ],
                    requirements: reqSkills.map((s: string) => `Hands-on experience with ${s}`),
                    benefits: ["Flexible remote/hybrid work", "Health coverage", "Learning & hardware stipend"],
                    deadline: j.deadline ? j.deadline.split("T")[0] : "2026-12-30",
                    applicants: 38 + idx * 7,
                    featured: idx < 2,
                };
            });
            setJobs(mappedJobs);

            const mappedApps: Application[] = (data.applications || []).map((a: any) => ({
                id: a.id,
                jobId: a.job_id,
                stage: normalizeStage(a.status),
                appliedDate: a.applied_at ? a.applied_at.split("T")[0] : new Date().toISOString().split("T")[0],
                updatedDate: a.updated_at ? a.updated_at.split("T")[0] : new Date().toISOString().split("T")[0],
                deadline: a.deadline ? a.deadline.split("T")[0] : null,
                notes: parseNotes(a.notes),
                contacts: [],
                nextStep: null,
            }));
            setApplications(mappedApps);

            setActivityFeed(
                (data.activityFeed || []).map((item: any) => ({
                    id: item.id,
                    type: item.action_type || "application",
                    title: item.metadata?.title || "Pipeline Activity",
                    description: item.metadata?.description || "Updated application status",
                    timestamp: new Date(item.created_at).toLocaleDateString(),
                }))
            );
        } catch (err) {
            console.error("Bootstrap fetch error:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refresh();
    }, [refresh]);

    const saveOrApplyJob = async (job: Job, stage: ApplicationStage = "applied", coverNote?: string) => {
        const existing = applications.find((a) => a.jobId === job.id);
        if (existing) {
            await updateStage(existing.id, stage);
            if (coverNote?.trim()) {
                await saveApplicationNote(existing.id, coverNote.trim());
            }
            return;
        }
        const today = new Date().toISOString().split("T")[0];
        const initialNotes = coverNote?.trim()
            ? JSON.stringify([{ id: `n${Date.now()}`, text: coverNote.trim(), timestamp: today, author: "You" }])
            : null;

        await apiFetch("/applications", {
            method: "POST",
            body: JSON.stringify({
                jobId: job.id,
                stage,
                matchScore: job.matchScore,
                deadline: job.deadline ? new Date(job.deadline).toISOString() : null,
                notes: initialNotes,
            }),
        });
        await refresh();
    };

    const updateStage = async (applicationId: string, stage: ApplicationStage) => {
        const today = new Date().toISOString().split("T")[0];
        setApplications((prev) =>
            prev.map((a) => (a.id === applicationId ? { ...a, stage, updatedDate: today } : a))
        );
        await apiFetch(`/applications/${applicationId}`, {
            method: "PATCH",
            body: JSON.stringify({ stage }),
        });
        await refresh();
    };

    const saveApplicationNote = async (applicationId: string, noteText: string) => {
        const target = applications.find((a) => a.id === applicationId);
        if (!target) return;
        const today = new Date().toISOString().split("T")[0];
        const updatedNotes = [
            ...target.notes,
            { id: `n${Date.now()}`, text: noteText, timestamp: today, author: "You" },
        ];
        setApplications((prev) =>
            prev.map((a) => (a.id === applicationId ? { ...a, notes: updatedNotes, updatedDate: today } : a))
        );
        await apiFetch(`/applications/${applicationId}`, {
            method: "PATCH",
            body: JSON.stringify({ notes: JSON.stringify(updatedNotes) }),
        });
    };

    const deleteApplication = async (applicationId: string) => {
        setApplications((prev) => prev.filter((a) => a.id !== applicationId));
        await apiFetch(`/applications/${applicationId}`, {
            method: "DELETE",
        });
        await refresh();
    };

    const updateProfile = async (payload: {
        full_name: string;
        target_role: string;
        years_experience: number;
        skills: string[];
        github_url?: string;
    }) => {
        await apiFetch("/profile", {
            method: "PATCH",
            body: JSON.stringify(payload),
        });
        await refresh();
    };

    const getJobById = (id: string) => jobs.find((j) => j.id === id);

    return {
        loading,
        isAuthenticated,
        profile,
        jobs,
        applications,
        activityFeed,
        getJobById,
        saveOrApplyJob,
        updateStage,
        saveApplicationNote,
        deleteApplication,
        updateProfile,
        refresh,
    };
}