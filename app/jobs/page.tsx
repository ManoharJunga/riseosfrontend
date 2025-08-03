"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

const allSkills = ["React", "Node", "Express", "MongoDB", "UI/UX", "DevOps"];

export default function JobsList() {
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const init = async () => {
      try {
        const sessionRes = await fetch("/api/session");
        const sessionData = await sessionRes.json();
        setUserName(sessionData.name || "User");
        fetchJobs();
      } catch (err) {
        console.error("Error loading session:", err);
      }
    };
    init();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await fetch("http://localhost:5001/api/jobs");
      const data = await res.json();
      setJobs(data);
      setFilteredJobs(data); // set default
    } catch (err) {
      console.error("Failed to load jobs:", err);
    }
  };

  useEffect(() => {
    if (selectedSkills.length === 0) {
      setFilteredJobs(jobs);
    } else {
      const filtered = jobs.filter((job: any) =>
        selectedSkills.every(skill => job.skills.includes(skill))
      );
      setFilteredJobs(filtered);
    }
  }, [selectedSkills, jobs]);

  const handleSkillToggle = (skill: string) => {
    setSelectedSkills(prev =>
      prev.includes(skill)
        ? prev.filter(s => s !== skill)
        : [...prev, skill]
    );
  };

  return (
    <div className="flex p-6 space-x-6">
      {/* Sidebar */}
      <aside className="w-64 border rounded-lg p-4 h-fit">
        <h3 className="text-lg font-semibold mb-3">Filter by Skills</h3>
        <div className="space-y-3">
          {allSkills.map(skill => (
            <div key={skill} className="flex items-center space-x-2">
              <Checkbox
                id={skill}
                checked={selectedSkills.includes(skill)}
                onCheckedChange={() => handleSkillToggle(skill)}
              />
              <Label htmlFor={skill}>{skill}</Label>
            </div>
          ))}
        </div>
      </aside>

      {/* Job List */}
      <main className="flex-1">
        <div className="mb-4">
          <h2 className="text-2xl font-bold">Welcome, {userName.split("@")[0]}</h2>
        </div>

        <ScrollArea className="h-[calc(100vh-180px)] pr-4">
          {filteredJobs.length === 0 ? (
            <p className="text-muted-foreground">No jobs match your filter.</p>
          ) : (
            filteredJobs.map((job: any) => (
              <Card key={job._id} className="mb-4">
                <CardHeader>
                  <CardTitle className="text-lg">{job.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-2">
                    Budget: ₹{job.budget}
                  </p>
                  <p className="mb-1">{job.description}</p>
                  <p className="text-xs text-muted-foreground">
                    Skills: {job.skills.join(", ")}
                  </p>
                </CardContent>
              </Card>
            ))
          )}
        </ScrollArea>
      </main>
    </div>
  );
}
