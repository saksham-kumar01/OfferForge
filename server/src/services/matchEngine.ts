export interface UserProfile {
    skills: string[];
    yearsExperience: number;
}

export interface JobRequirement {
    id: string;
    title: string;
    requiredSkills: string[];
    minExperienceYears: number;
}

export const calculateJobMatch = (user: UserProfile, job: JobRequirement) => {
    const normalizedUserSkills = new Set(
        user.skills.map((s) => s.trim().toLowerCase())
    );

    const matchedSkills: string[] = [];
    const missingSkills: string[] = [];

    job.requiredSkills.forEach((skill) => {
        if (normalizedUserSkills.has(skill.trim().toLowerCase())) {
            matchedSkills.push(skill);
        } else {
            missingSkills.push(skill);
        }
    });

    const skillRatio =
        job.requiredSkills.length > 0
            ? matchedSkills.length / job.requiredSkills.length
            : 1;
    const skillScore = skillRatio * 80;

    let expScore = 20;
    if (job.minExperienceYears > 0 && user.yearsExperience < job.minExperienceYears) {
        expScore = (user.yearsExperience / job.minExperienceYears) * 20;
    }

    return {
        jobId: job.id,
        matchScore: Math.min(100, Math.max(0, Math.round(skillScore + expScore))),
        matchedSkills,
        missingSkills,
    };
};