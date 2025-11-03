import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useMutation } from "@tanstack/react-query";
import { Bell, Plus, Check, Trash2 } from "lucide-react-native";
import { format } from "date-fns";
import { useApp } from "@/contexts/AppContext";
import { parseReminderFromText } from "@/services/movieService";
import { scheduleReminderNotification, cancelNotification } from "@/services/notificationService";
import type { Reminder } from "@/types/movie";

export default function RemindersScreen() {
  const { reminders, addReminder, updateReminder, deleteReminder, getActiveReminders } = useApp();
  const insets = useSafeAreaInsets();
  const [reminderText, setReminderText] = useState("");
  const [isAddingReminder, setIsAddingReminder] = useState(false);

  const parseMutation = useMutation({
    mutationFn: parseReminderFromText,
    onSuccess: async (data) => {
      if (data) {
        const reminderId = Date.now().toString();
        
        const notificationId = await scheduleReminderNotification(
          reminderId,
          data.title,
          data.description || "Reminder",
          new Date(data.dateTime)
        );

        const newReminder: Reminder = {
          id: reminderId,
          ...data,
          isCompleted: false,
          createdAt: new Date().toISOString(),
          notificationId: notificationId || undefined,
        };
        await addReminder(newReminder);
        setReminderText("");
        setIsAddingReminder(false);
      }
    },
    onError: () => {
      Alert.alert("Error", "Failed to parse reminder. Please try again.");
    },
  });

  const handleAddReminder = () => {
    if (reminderText.trim()) {
      parseMutation.mutate(reminderText);
    }
  };

  const handleToggleComplete = async (reminder: Reminder) => {
    await updateReminder(reminder.id, { isCompleted: !reminder.isCompleted });
  };

  const handleDelete = async (reminder: Reminder) => {
    Alert.alert("Delete Reminder", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      { 
        text: "Delete", 
        style: "destructive", 
        onPress: async () => {
          if (reminder.notificationId) {
            await cancelNotification(reminder.notificationId);
          }
          await deleteReminder(reminder.id);
        }
      },
    ]);
  };

  const activeReminders = getActiveReminders();
  const completedReminders = reminders.filter((r) => r.isCompleted);

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <Text style={styles.title}>Reminders</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setIsAddingReminder(!isAddingReminder)}
        >
          <Plus size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {isAddingReminder && (
        <View style={styles.addContainer}>
          <TextInput
            style={styles.input}
            placeholder="e.g., Remind me tomorrow at 3pm to watch Inception"
            placeholderTextColor="#666"
            value={reminderText}
            onChangeText={setReminderText}
            multiline
          />
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleAddReminder}
            disabled={parseMutation.isPending}
          >
            {parseMutation.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>Add Reminder</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={[...activeReminders, ...completedReminders]}
        keyExtractor={(item) => item.id}
        renderItem={({ item }: { item: Reminder }) => (
          <View style={[styles.reminderCard, item.isCompleted && styles.completedCard]}>
            <TouchableOpacity
              style={styles.checkButton}
              onPress={() => handleToggleComplete(item)}
            >
              <View
                style={[styles.checkbox, item.isCompleted && styles.checkboxChecked]}
              >
                {item.isCompleted && <Check size={16} color="#fff" />}
              </View>
            </TouchableOpacity>

            <View style={styles.reminderContent}>
              <Text
                style={[styles.reminderTitle, item.isCompleted && styles.completedText]}
              >
                {item.title}
              </Text>
              {item.description && (
                <Text
                  style={[
                    styles.reminderDescription,
                    item.isCompleted && styles.completedText,
                  ]}
                >
                  {item.description}
                </Text>
              )}
              <Text style={styles.reminderTime}>
                {format(new Date(item.dateTime), "MMM d, yyyy 'at' h:mm a")}
              </Text>
              {item.isUrgent && (
                <View style={styles.urgentBadge}>
                  <Text style={styles.urgentText}>Urgent</Text>
                </View>
              )}
            </View>

            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => handleDelete(item)}
            >
              <Trash2 size={20} color="#666" />
            </TouchableOpacity>
          </View>
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Bell size={48} color="#333" />
            <Text style={styles.emptyText}>No reminders yet</Text>
            <Text style={styles.emptySubtext}>
              Add reminders using natural language like &quot;Remind me tomorrow at 3pm&quot;
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0a0a",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold" as const,
    color: "#fff",
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#e50914",
    justifyContent: "center",
    alignItems: "center",
  },
  addContainer: {
    backgroundColor: "#1a1a1a",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  input: {
    color: "#fff",
    fontSize: 16,
    minHeight: 60,
  },
  submitButton: {
    backgroundColor: "#e50914",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600" as const,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  reminderCard: {
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  completedCard: {
    opacity: 0.6,
  },
  checkButton: {
    paddingTop: 2,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#666",
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxChecked: {
    backgroundColor: "#e50914",
    borderColor: "#e50914",
  },
  reminderContent: {
    flex: 1,
    gap: 4,
  },
  reminderTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#fff",
  },
  completedText: {
    textDecorationLine: "line-through",
    color: "#666",
  },
  reminderDescription: {
    fontSize: 14,
    color: "#ccc",
  },
  reminderTime: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  urgentBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#e50914",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 4,
  },
  urgentText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "600" as const,
    textTransform: "uppercase",
  },
  deleteButton: {
    padding: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
    gap: 12,
  },
  emptyText: {
    color: "#666",
    fontSize: 18,
    fontWeight: "600" as const,
  },
  emptySubtext: {
    color: "#666",
    fontSize: 14,
    textAlign: "center",
    paddingHorizontal: 40,
  },
});
