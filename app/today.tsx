import { useEffect, useState } from "react";
import {
    Alert,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { supabase } from "../lib/supabase";

function todayDate() {
  return new Date().toISOString().split("T")[0]; // "2026-05-06"
}

export default function Today() {
  const [workoutDone, setWorkoutDone] = useState<boolean | null>(null);
  const [reason, setReason] = useState("");
  const [sleepHours, setSleepHours] = useState("");
  const [bedtimeHit, setBedtimeHit] = useState<boolean | null>(null);
  const [last7, setLast7] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);

  async function loadLast7() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("daily_logs")
      .select("*")
      .eq("user_id", user.id)
      .order("log_date", { ascending: false })
      .limit(7);

    setLast7(data || []);
  }

  useEffect(() => {
    loadLast7();
  }, []);

  async function saveLog() {
    setSaving(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSaving(false);
      return;
    }

    const { error } = await supabase.from("daily_logs").upsert(
      {
        user_id: user.id,
        log_date: todayDate(),
        workout_done: workoutDone,
        workout_reason: workoutDone === false ? reason : null,
        sleep_hours: sleepHours ? parseFloat(sleepHours) : null,
        bedtime_hit: bedtimeHit,
      },
      { onConflict: "user_id,log_date" },
    );

    setSaving(false);
    if (error) Alert.alert("Error", error.message);
    else {
      Alert.alert("Logged!", "Check-in saved for today.");
      loadLast7();
    }
  }

  return (
    <ScrollView className="flex-1 bg-white">
      <View className="px-6 pt-16 pb-12">
        <Text className="text-2xl font-bold mb-1">Today's Check-in</Text>
        <Text className="text-gray-500 mb-6">{todayDate()}</Text>

        {/* Workout */}
        <Text className="text-lg font-semibold mb-2">
          Did you work out today?
        </Text>
        <View className="flex-row gap-3 mb-4">
          <TouchableOpacity
            className={`flex-1 rounded-lg p-4 items-center border-2 ${workoutDone === true ? "bg-green-600 border-green-600" : "border-gray-300"}`}
            onPress={() => setWorkoutDone(true)}
          >
            <Text
              className={`font-bold ${workoutDone === true ? "text-white" : "text-gray-700"}`}
            >
              ✓ Done
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className={`flex-1 rounded-lg p-4 items-center border-2 ${workoutDone === false ? "bg-red-500 border-red-500" : "border-gray-300"}`}
            onPress={() => setWorkoutDone(false)}
          >
            <Text
              className={`font-bold ${workoutDone === false ? "text-white" : "text-gray-700"}`}
            >
              ✗ Skipped
            </Text>
          </TouchableOpacity>
        </View>

        {workoutDone === false && (
          <View className="mb-4">
            <Text className="text-gray-600 mb-1">Why did you skip?</Text>
            <TextInput
              className="border border-gray-300 rounded-lg p-3"
              value={reason}
              onChangeText={setReason}
              placeholder="Slept in / no time / not feeling it..."
              multiline
            />
          </View>
        )}

        {/* Sleep */}
        <Text className="text-lg font-semibold mb-2 mt-4">Sleep</Text>
        <Text className="text-gray-600 mb-1">
          How many hours did you sleep last night?
        </Text>
        <TextInput
          className="border border-gray-300 rounded-lg p-3 mb-4"
          value={sleepHours}
          onChangeText={setSleepHours}
          placeholder="7.5"
          keyboardType="decimal-pad"
        />

        <Text className="text-gray-600 mb-2">Did you hit your bedtime?</Text>
        <View className="flex-row gap-3 mb-6">
          <TouchableOpacity
            className={`flex-1 rounded-lg p-3 items-center border-2 ${bedtimeHit === true ? "bg-green-600 border-green-600" : "border-gray-300"}`}
            onPress={() => setBedtimeHit(true)}
          >
            <Text
              className={`font-bold ${bedtimeHit === true ? "text-white" : "text-gray-700"}`}
            >
              ✓ Yes
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className={`flex-1 rounded-lg p-3 items-center border-2 ${bedtimeHit === false ? "bg-red-500 border-red-500" : "border-gray-300"}`}
            onPress={() => setBedtimeHit(false)}
          >
            <Text
              className={`font-bold ${bedtimeHit === false ? "text-white" : "text-gray-700"}`}
            >
              ✗ No
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          className="bg-blue-600 rounded-lg p-4 items-center mb-8"
          onPress={saveLog}
          disabled={saving}
        >
          <Text className="text-white font-bold text-lg">
            {saving ? "Saving..." : "Save Check-in"}
          </Text>
        </TouchableOpacity>

        {/* 7-day adherence strip */}
        <Text className="text-lg font-semibold mb-3">Last 7 days</Text>
        <View className="flex-row gap-2">
          {Array.from({ length: 7 }).map((_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - (6 - i));
            const dateStr = date.toISOString().split("T")[0];
            const log = last7.find((l) => l.log_date === dateStr);
            const color = !log
              ? "bg-gray-200"
              : log.workout_done
                ? "bg-green-500"
                : "bg-red-400";
            return (
              <View key={i} className="flex-1 items-center">
                <View className={`w-full h-12 rounded ${color}`} />
                <Text className="text-xs text-gray-500 mt-1">
                  {date.getDate()}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}
