"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export default function JobFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    router.push(`/jobs?${params.toString()}`)
  }

  const clearFilters = () => {
    router.push("/jobs")
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <Input
              placeholder="Search by skill..."
              defaultValue={searchParams.get("skill") || ""}
              onChange={(e) => handleFilterChange("skill", e.target.value)}
            />
          </div>
          <div>
            <Input
              placeholder="Location..."
              defaultValue={searchParams.get("location") || ""}
              onChange={(e) => handleFilterChange("location", e.target.value)}
            />
          </div>
          <div>
            <Select
              value={searchParams.get("job_type") || "all"}
              onValueChange={(value) => handleFilterChange("job_type", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Job Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="full-time">Full Time</SelectItem>
                <SelectItem value="part-time">Part Time</SelectItem>
                <SelectItem value="contract">Contract</SelectItem>
                <SelectItem value="freelance">Freelance</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Button variant="outline" onClick={clearFilters} className="w-full bg-transparent">
              Clear Filters
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
