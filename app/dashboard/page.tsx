"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Briefcase, MessageSquare, Settings } from "lucide-react";

interface Job {
  _id: string;
  title: string;
  description: string;
  skills: string[];
  budget: number;
  createdAt: string;
}

interface Post {
  id: string;
  title: string;
  content: string;
  created_at: string;
}

export default function ClientDashboard() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [user, setUser] = useState<{ name?: string; email?: string; skills?: string[] }>({});
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const sessionRes = await fetch("/api/session");
        const sessionData = await sessionRes.json();
        setUser({ name: sessionData.name, email: sessionData.email, skills: sessionData.skills || [] });
        setToken(sessionData.token);

        const jobsRes = await fetch("http://localhost:5001/api/jobs");
        const jobsData = await jobsRes.json();
        setJobs(jobsData);

        // If you have post-fetching logic, include it here.
        const postsRes = await fetch("/api/posts"); // Optional route
        if (postsRes.ok) {
          const postsData = await postsRes.json();
          setPosts(postsData);
        }
      } catch (error) {
        console.error("Error loading dashboard:", error);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        {/* Greeting */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.name || "User"}!
          </h1>
          <p className="mt-2 text-gray-600">
            Manage your profile, jobs, and posts from your dashboard.
          </p>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Profile</CardTitle>
              <User className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{user.skills?.length || 0}</div>
              <p className="text-xs text-muted-foreground">Skills listed</p>
              <Link href="/profile">
                <Button variant="outline" size="sm" className="mt-2 bg-transparent">
                  Edit Profile
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Jobs Posted</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{jobs.length}</div>
              <p className="text-xs text-muted-foreground">Active job listings</p>
              <Link href="/jobs">
                <Button variant="outline" size="sm" className="mt-2 bg-transparent">
                  Post Job
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Posts</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{posts.length}</div>
              <p className="text-xs text-muted-foreground">Posts shared</p>
              <Link href="/feed">
                <Button variant="outline" size="sm" className="mt-2 bg-transparent">
                  View Feed
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Settings</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">•••</div>
              <p className="text-xs text-muted-foreground">Account settings</p>
              <Button variant="outline" size="sm" className="mt-2 bg-transparent">
                Settings
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recent Jobs & Posts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Jobs</CardTitle>
              <CardDescription>Your latest job postings</CardDescription>
            </CardHeader>
            <CardContent>
              {jobs.length > 0 ? (
                <div className="space-y-4">
                  {jobs.slice(0, 3).map((job) => (
                    <div key={job._id} className="border-l-4 border-blue-500 pl-4">
                      <h4 className="font-semibold">{job.title}</h4>
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {job.description}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(job.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No jobs posted yet.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Posts</CardTitle>
              <CardDescription>Your latest updates and advice</CardDescription>
            </CardHeader>
            <CardContent>
              {posts.length > 0 ? (
                <div className="space-y-4">
                  {posts.slice(0, 3).map((post) => (
                    <div key={post.id} className="border-l-4 border-green-500 pl-4">
                      <h4 className="font-semibold">{post.title || "Update"}</h4>
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {post.content}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(post.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No posts shared yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
