"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [useAISkills, setUseAISkills] = useState(false);
  const [extractedSkills, setExtractedSkills] = useState<string[]>([]);
  const [extractionText, setExtractionText] = useState("");
  const [formData, setFormData] = useState({
    bio: "",
    linkedInURL: "",
    skills: "",
    walletAddress: "",
    phoneNumber: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const sessionRes = await fetch("/api/session");
        if (!sessionRes.ok) throw new Error("Not authenticated");
        const { token } = await sessionRes.json();

        const res = await fetch("http://localhost:5001/api/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch profile");

        const user = await res.json();
        setProfile(user);
        setFormData({
          bio: user.bio || "",
          linkedInURL: user.linkedInURL || "",
          skills: user.skills || "",
          walletAddress: user.walletAddress || "",
          phoneNumber: user.phoneNumber || "",
        });
      } catch (err: any) {
        setError(err.message || "Error loading profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const extractSkills = async () => {
    if (!extractionText.trim()) return alert("Enter resume or job experience");
    try {
      const res = await fetch("/api/ai/extract-skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: extractionText }),
      });

      if (!res.ok) throw new Error("Skill extraction API failed");

      const { skills } = await res.json();
      setExtractedSkills(skills || []);
    } catch (err) {
      console.error("Skill extraction failed", err);
    }
  };

  const connectWallet = async () => {
    if (!window.ethereum) return alert("MetaMask not found");
    try {
      const [account] = await window.ethereum.request({ method: "eth_requestAccounts" });
      setFormData((prev) => ({ ...prev, walletAddress: account }));
    } catch (err) {
      console.error("Wallet error", err);
    }
  };

  const updateProfile = async () => {
    try {
      const sessionRes = await fetch("/api/session");
      const { token } = await sessionRes.json();

      const res = await fetch("http://localhost:5001/api/profile", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const updated = await res.json();
      setProfile(updated);
    } catch (err) {
      console.error("Update failed", err);
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-500">{error}</p>;
  if (!profile) return <p>No profile found.</p>;

  return (
    <div className="max-w-xl mx-auto py-10">
      <Card>
        <CardHeader>
          <CardTitle>My Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Name */}
          <div className="space-y-2">
            <Label>Name</Label>
            <Input value={profile.name} disabled />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label>Email</Label>
            <Input value={profile.email} disabled />
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <Label>Phone</Label>
            <Input name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} />
          </div>

          {/* Bio */}
          <div className="space-y-2">
            <Label>Bio</Label>
            <Textarea name="bio" value={formData.bio} onChange={handleChange} />
          </div>

          {/* LinkedIn */}
          <div className="space-y-2">
            <Label>LinkedIn</Label>
            <Input name="linkedInURL" value={formData.linkedInURL} onChange={handleChange} />
          </div>

          {/* Skills */}
          <div className="space-y-2">
            <Label>Skills</Label>
            <div className="flex gap-4 items-center">
              <Button
                variant={!useAISkills ? "default" : "outline"}
                type="button"
                onClick={() => setUseAISkills(false)}
              >
                Manual
              </Button>
              <Button
                variant={useAISkills ? "default" : "outline"}
                type="button"
                onClick={() => setUseAISkills(true)}
              >
                AI Assist
              </Button>
            </div>

            {useAISkills ? (
              <div className="space-y-2">
                <Textarea
                  value={extractionText}
                  onChange={(e) => setExtractionText(e.target.value)}
                  placeholder="Paste resume or experience..."
                />
                <div className="flex gap-2 items-center">
                  <Button type="button" onClick={extractSkills}>
                    Extract Skills
                  </Button>

                  {extractedSkills.length > 0 && (
                    <>
                      <span className="text-sm text-gray-600 truncate max-w-xs">
                        {extractedSkills.join(", ")}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            skills: extractedSkills.join(", "),
                          }))
                        }
                      >
                        Use Skills
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <Input
                name="skills"
                placeholder="e.g., JavaScript, React"
                value={formData.skills}
                onChange={handleChange}
              />
            )}
          </div>

          {/* Wallet */}
          <div className="space-y-2">
            <Label>Wallet Address</Label>
            <div className="flex gap-2">
              <Input
                name="walletAddress"
                value={formData.walletAddress}
                onChange={handleChange}
              />
              <Button type="button" onClick={connectWallet}>
                Connect
              </Button>
            </div>
          </div>

          {/* Save Profile */}
          <div className="pt-4">
            <Button onClick={updateProfile} className="w-full">
              Save Profile
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
