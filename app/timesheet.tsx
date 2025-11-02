import React, { useEffect, useState } from "react";
import { View, Text, FlatList } from "react-native";
import { auth } from "../firebaseConfig";
import { listenUserTasks } from "../services/taskService";
import { TaskWithId } from "../types";
import { useRouter } from "expo-router";

function groupByDate(tasks: TaskWithId[]) {
  const map: Record<string, TaskWithId[]> = {};
  tasks.forEach((t) => {
    const d = t.date;
    if (!map[d]) map[d] = [];
    map[d].push(t);
  });
  return map;
}

export default function Timesheet() {
  const [tasks, setTasks] = useState<TaskWithId[]>([]);
  const router = useRouter();

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) {
      router.replace("/login");
      return;
    }
    const unsub = listenUserTasks(user.uid, (ts) => setTasks(ts));
    return unsub;
  }, []);

  const grouped = groupByDate(tasks);
  const dates = Object.keys(grouped).sort((a, b) => (a < b ? 1 : -1));

  return (
    <View style={{ flex: 1, backgroundColor: "#f4f6fb", paddingTop: 10 }}>
      <View style={{ padding: 16 }}>
        <Text style={{ fontSize: 20, fontWeight: "700" }}>Timesheet</Text>
      </View>

      <FlatList
        data={dates}
        keyExtractor={(d) => d}
        renderItem={({ item }) => {
          const list = grouped[item];
          const totalMinutes = list.reduce((s, t) => s + (t.duration || 0), 0);
          return (
            <View style={{ padding: 16 }}>
              <Text style={{ fontWeight: "700", fontSize: 16 }}>{item}</Text>
              <Text style={{ color: "#666", marginTop: 6 }}>
                Total: {Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m
              </Text>

              {list.map((t) => (
                <View
                  key={t.id}
                  style={{ backgroundColor: "#fff", padding: 10, borderRadius: 8, marginTop: 10 }}
                >
                  <Text style={{ fontWeight: "600" }}>{t.title}</Text>
                  <Text style={{ color: "#444", marginTop: 4 }}>
                    {t.time} • {t.duration}m
                  </Text>
                  <Text style={{ color: "#888", marginTop: 6 }}>{t.status}</Text>
                </View>
              ))}
            </View>
          );
        }}
      />
    </View>
  );
}
