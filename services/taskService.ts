import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  doc,
  updateDoc,
  deleteDoc,
  Timestamp,
  onSnapshot,
} from "firebase/firestore";
import { db } from "../firebaseConfig";
import { Task, TaskWithId } from "../types";

export const createTask = async (task: Task) => {
  try {
    return await addDoc(collection(db, "tasks"), {
      ...task,
      createdAt: Timestamp.now(),
      status: task.status ?? "pending",
    });
  } catch (error) {
    console.error("❌ Error creating task:", error);
    throw error;
  }
};

export const getTasksByUser = async (userId: string): Promise<TaskWithId[]> => {
  try {
    const q = query(
      collection(db, "tasks"),
      where("createdBy", "==", userId),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Task),
    }));
  } catch (error: any) {
    console.error("❌ Error fetching tasks:", error);
    throw error;
  }
};

export const listenUserTasks = (
  userId: string,
  callback: (tasks: TaskWithId[]) => void
) => {
  const q = query(
    collection(db, "tasks"),
    where("createdBy", "==", userId),
    orderBy("createdAt", "desc")
  );

  return onSnapshot(q, (snapshot) => {
    const tasks: TaskWithId[] = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Task),
    }));
    callback(tasks);
  });
};


export const markTaskCompleted = async (taskId: string) => {
  try {
    const docRef = doc(db, "tasks", taskId);
    await updateDoc(docRef, { status: "completed" });
  } catch (error) {
    console.error("❌ Error updating task:", error);
    throw error;
  }
};

export const deleteTask = async (taskId: string) => {
  try {
    const docRef = doc(db, "tasks", taskId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("❌ Error deleting task:", error);
    throw error;
  }
};
