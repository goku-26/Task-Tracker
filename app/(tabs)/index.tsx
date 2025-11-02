import React, { useEffect, useState, useCallback } from "react";
import { View, Text, Button, FlatList, Alert, TouchableOpacity } from "react-native";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { useRouter, useFocusEffect } from "expo-router";
import { auth } from "../../firebaseConfig";
import { getTasksByUser, markTaskCompleted, deleteTask } from "../../services/taskService";
import { TaskWithId } from "../../types";

function TaskCard({
  task,
  onComplete,
  onDelete,
}: {
  task: TaskWithId;
  onComplete: () => void;
  onDelete: () => void;
}) {
  return (
    <View
      style={{
        backgroundColor: "#fff",
        padding: 12,
        borderRadius: 8,
        marginVertical: 8,
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowOffset: { width: 0, height: 1 },
        elevation: 1,
      }}
    >
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ fontSize: 16, fontWeight: "600" }}>{task.title}</Text>
        <Text
          style={{
            color: task.status === "completed" ? "green" : "#e0a800",
            fontWeight: "600",
          }}
        >
          {task.status}
        </Text>
      </View>

      {task.description ? (
        <Text style={{ marginTop: 6, color: "#444" }}>{task.description}</Text>
      ) : null}

      <Text style={{ marginTop: 8, color: "#666", fontSize: 13 }}>
        {task.date} • {task.time} • {Math.floor(task.duration / 60)}h{" "}
        {task.duration % 60}m
      </Text>

      <View style={{ flexDirection: "row", marginTop: 10, gap: 8 }}>
        {task.status !== "completed" && (
          <TouchableOpacity onPress={onComplete} style={{ padding: 8 }}>
            <Text style={{ color: "#2f80ed" }}>Mark Complete</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          onPress={() =>
            Alert.alert("Delete task", "Are you sure?", [
              { text: "Cancel", style: "cancel" },
              { text: "Delete", style: "destructive", onPress: onDelete },
            ])
          }
          style={{ padding: 8 }}
        >
          <Text style={{ color: "#ff3b30" }}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function Home() {
  const router = useRouter();
  const [tasks, setTasks] = useState<TaskWithId[]>([]);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.replace("/login");
      } else {
        setUserId(user.uid);
      }
    });
    return unsubAuth;
  }, []);

  const loadTasks = useCallback(async () => {
    if (!userId) return;
    const data = await getTasksByUser(userId);
    setTasks(data);
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, [loadTasks])
  );

  const handleLogout = async () => {
    await signOut(auth);
    router.replace("/login");
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#f4f6fb" }}>
      <View
        style={{
          padding: 16,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Text style={{ fontSize: 20, fontWeight: "700" }}>TaskFlow</Text>

        <View style={{ flexDirection: "row", gap: 8 }}>
          <Button title="Add" onPress={() => router.push("/add-task/page")} />
          <Button title="Timesheet" onPress={() => router.push("/timesheet")} />
          <Button title="Logout" onPress={handleLogout} />
        </View>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onComplete={async () => {
              await markTaskCompleted(item.id);
              loadTasks();
            }}
            onDelete={async () => {
              await deleteTask(item.id);
              loadTasks();
            }}
          />
        )}
        ListEmptyComponent={() => (
          <Text style={{ textAlign: "center", marginTop: 20, color: "#666" }}>
            No tasks yet.
          </Text>
        )}
      />
    </View>
  );
}
