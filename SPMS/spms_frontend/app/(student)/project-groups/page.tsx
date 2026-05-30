"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Spinner from "../../components/ui/Spinner";

export default function ProjectGroupsRouter() {
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return router.replace("/login");

        // Check the student's profile to see if they are assigned a group
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/students/profile`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (res.data.project_group_id) {
          // They have a group! Send to the dashboard
          router.replace("/project-groups/my-group");
        } else {
          // No group. Send to registration flow.
          router.replace("/project-groups/register");
        }
      } catch (err) {
        console.error("Failed to route project groups:", err);
        router.replace("/dashboard");
      }
    })();
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Spinner size="lg" className="text-indigo-400" />
    </div>
  );
}
