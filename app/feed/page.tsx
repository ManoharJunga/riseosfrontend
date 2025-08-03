"use client";

import { useEffect, useState } from "react";
import { ethers } from "ethers";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { User, Clock, Briefcase } from "lucide-react";

export default function ClientDashboard() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [userName, setUserName] = useState("");
  const [walletConnected, setWalletConnected] = useState(false);
  const [userAddress, setUserAddress] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    skills: "",
    budget: "",
  });

  const PLATFORM_FEE = "0.001"; // e.g. ETH or MATIC
  const ADMIN_WALLET = "0x136A9063712068D4B752a235b96cedf0705720B3"; // replace with real address

  useEffect(() => {
    const init = async () => {
      try {
        const sessionRes = await fetch("/api/session");
        if (!sessionRes.ok) throw new Error("Failed to fetch session");
        const sessionData = await sessionRes.json();
        setToken(sessionData.token);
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
    } catch (err) {
      console.error("Failed to load jobs:", err);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("Please install MetaMask to continue.");
      return;
    }
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      setUserAddress(accounts[0]);
      setWalletConnected(true);
    } catch (err) {
      console.error("Wallet connection failed:", err);
    }
  };

  const payPlatformFee = async (): Promise<string | null> => {
  try {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const tx = await signer.sendTransaction({
      to: ADMIN_WALLET,
      value: ethers.parseEther(PLATFORM_FEE),
    });
    await tx.wait();
    return tx.hash;
  } catch (err: any) {
    console.error("Payment failed:", err);

    if (err.code === "INSUFFICIENT_FUNDS") {
      alert("🚫 You have insufficient funds to cover the platform fee and gas.");
    } else {
      alert("⚠️ Payment failed. Please try again or check your wallet.");
    }

    return null;
  }
};


  const logPayment = async (txHash: string) => {
    try {
      const res = await fetch("http://localhost:5001/api/payments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          wallet: userAddress,
          amount: PLATFORM_FEE,
          jobTitle: formData.title,
          txHash,
        }),
      });
      if (!res.ok) throw new Error("Failed to log payment");
    } catch (err) {
      console.error("Error logging payment:", err);
    }
  };

  const handleSubmit = async () => {
    if (!walletConnected || !userAddress) {
      alert("Please connect your wallet before posting.");
      return;
    }
    const txHash = await payPlatformFee();
    if (!txHash) return;
    await logPayment(txHash);

    if (!token) {
      console.error("No token available for job creation.");
      return;
    }

    try {
      const res = await fetch("http://localhost:5001/api/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          skills: formData.skills.split(",").map((s) => s.trim()),
        }),
      });
      if (res.ok) {
        const newJob = await res.json();
        setJobs((prev) => [newJob, ...prev]);
        setFormData({ title: "", description: "", skills: "", budget: "" });
      } else {
        console.error("Failed to post job");
      }
    } catch (err) {
      console.error("Job post error:", err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="max-w-4xl mx-auto px-4 space-y-8">
        <div className="flex items-center justify-between">
          
          <div className="space-x-4">
            {walletConnected ? (
              <span className="text-sm text-gray-700">
                Wallet: {userAddress?.slice(0, 6)}…{userAddress?.slice(-4)}
              </span>
            ) : (
              <Button variant="outline" onClick={connectWallet}>
                Connect Wallet
              </Button>
            )}
          </div>
        </div>

        {/* Job Posting Form */}
        <Card>
          <CardHeader>
            <CardTitle>Post a New Job</CardTitle>
            <CardDescription>Fill in details, pay a small fee, and post.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Job Title"
              name="title"
              value={formData.title}
              onChange={handleChange}
            />
            <Textarea
              placeholder="Job Description"
              name="description"
              value={formData.description}
              onChange={handleChange}
            />
            <Input
              placeholder="Required Skills (comma-separated)"
              name="skills"
              value={formData.skills}
              onChange={handleChange}
            />
            <Input
              placeholder="Budget in ₹"
              name="budget"
              type="number"
              value={formData.budget}
              onChange={handleChange}
            />
            <Button onClick={handleSubmit}>Pay &amp; Post Job</Button>
          </CardContent>
        </Card>

        {/* Jobs Listing */}
        <div className="space-y-6">
          {jobs.length > 0 ? (
            jobs.map((job: any) => (
              <Card key={job._id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-gray-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold">{userName}</h4>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <Clock className="w-4 h-4" />
                          {new Date(job.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <Badge variant="outline">₹ {job.budget}</Badge>
                  </div>
                  <CardTitle className="text-xl mt-4">{job.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 whitespace-pre-wrap mb-4">
                    {job.description}
                  </p>
                  {job.skills?.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {job.skills.map((skill: string) => (
                        <Badge key={skill} variant="secondary" className="text-xs">
                          #{skill}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No jobs posted yet. Start by creating one above.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
