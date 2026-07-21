"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { User, RealtimeChannel } from "@supabase/supabase-js";

type Student = {
  id: number;
  name: string;
  age: number;
  department: string;
};

export default function StudentsList({
  initialStudents,
  user,
}: {
  initialStudents: Student[];
  user: User | null;
}) {
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [onlineUsers, setOnlineUsers] = useState<any>({});

  const supabase = createClient();
  const channelRef = useRef<RealtimeChannel | null>(null);

  useEffect(() => {
    const channel = supabase
      .channel("online-users", {
          config: {
            broadcast: {
              self: true,
            },
          },
        })

      // Listen for Broadcast messages
      .on("broadcast", { event: "message" }, (payload) => {
        console.log("📢 Broadcast received:");
        console.log(payload);
      })

      // Listen for Presence updates
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState();
        console.log("🟢 Presence:", state);
        setOnlineUsers(state);
      })

      .subscribe(async (status) => {
        console.log("Status:", status);

        if (status === "SUBSCRIBED" && user) {
          await channel.track({
            id: user.id,
            name: user.email ?? "Unknown User",
          });

          console.log("✅ User tracked");
        }
      });

    // Save the channel so the button can use it
    channelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, user]);

  return (
    <div>
      <h2>Students</h2>

      {students.map((student) => (
        <div key={student.id}>
          <h3>{student.name}</h3>
          <p>Age: {student.age}</p>
          <p>Department: {student.department}</p>
          <hr />
        </div>
      ))}

      <h2>🟢 Online Users</h2>

      <ul>
        {Object.values(onlineUsers)
          .flat()
          .map((presence: any, index) => (
            <li key={presence.presence_ref ?? index}>
              {presence.name}
            </li>
          ))}
      </ul>

      <button
        onClick={async () => {
          await channelRef.current?.send({
            type: "broadcast",
            event: "message",
            payload: {
              text: "Hello everyone! 👋",
            },
          });
        }}
      >
        Send Broadcast
      </button>
    </div>
  );
}