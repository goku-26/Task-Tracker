import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Button, Alert, TouchableOpacity } from "react-native";
import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";

import { auth } from "../../firebaseConfig";
import { createTask } from "../../services/taskService";
import { registerForPushNotificationsAsync, scheduleLocalNotification } from "../../utils/notifications";
import { Task } from "../../types";

export default function AddTaskPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dateObj, setDateObj] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [durationStr, setDurationStr] = useState("60");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    registerForPushNotificationsAsync();
  }, []);

  const onChangeDate = (event: DateTimePickerEvent, selectedDate?: Date) => {
    setShowPicker(false);
    if (selectedDate) setDateObj(selectedDate);
  };

  const validate = () => {
    if (!title.trim()) {
      Alert.alert("Validation", "Please enter a title.");
      return false;
    }
    if (!durationStr || parseInt(durationStr) <= 0) {
      Alert.alert("Validation", "Enter a valid duration in minutes.");
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validate()) return;

    const user = auth.currentUser;
    if (!user) {
      router.replace("/login");
      return;
    }

    const parsedDuration = parseInt(durationStr, 10);
    const newTask: Task = {
      title: title.trim(),
      description: description.trim(),
      date: dateObj.toISOString().split("T")[0],
      time: dateObj.toTimeString().slice(0, 5),
      duration: parsedDuration,
      status: "pending",
      createdBy: user.uid,
    };

    try {
      setSaving(true);
      await createTask(newTask);

      const seconds = Math.max(2, Math.floor((dateObj.getTime() - Date.now()) / 1000));
      await scheduleLocalNotification("Task Reminder", newTask.title, seconds);

      router.back();
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Could not save task");
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={{ padding: 16, marginTop: 20 }}>
      <Text style={{ fontSize: 20, fontWeight: "700", marginBottom: 12 }}>Add Task</Text>

      <Text>Title</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Task title"
        style={{ borderWidth: 1, padding: 10, borderRadius: 8, marginTop: 6 }}
      />

      <Text style={{ marginTop: 8 }}>Description (optional)</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Short description"
        style={{ borderWidth: 1, padding: 10, borderRadius: 8, marginTop: 6 }}
      />

      <Text style={{ marginTop: 8 }}>Date & Time</Text>
      <TouchableOpacity
        onPress={() => setShowPicker(true)}
        style={{ borderWidth: 1, padding: 12, borderRadius: 8, marginTop: 6 }}
      >
        <Text>{dateObj.toLocaleString()}</Text>
      </TouchableOpacity>

      {showPicker && (
        <DateTimePicker
          value={dateObj}
          mode="datetime"
          display="default"
          is24Hour={false}
          onChange={onChangeDate}
        />
      )}

      <Text style={{ marginTop: 8 }}>Duration (minutes)</Text>
      <TextInput
        value={durationStr}
        onChangeText={(v) => setDurationStr(v.replace(/[^0-9]/g, ""))}
        keyboardType="numeric"
        style={{ borderWidth: 1, padding: 10, borderRadius: 8, marginTop: 6 }}
      />

      <View style={{ marginTop: 16 }}>
        <Button title={saving ? "Saving..." : "Save Task"} onPress={handleSave} disabled={saving} />
      </View>

      <View style={{ marginTop: 12 }}>
        <Button title="Cancel" color="grey" onPress={() => router.back()} />
      </View>
    </View>
  );
}
