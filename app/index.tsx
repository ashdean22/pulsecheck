import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../lib/supabase";
import SignIn from "./sign-in";

export default function Home() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) =>
      setSession(s),
    );
    return () => sub.subscription.unsubscribe();
  }, []);

  if (loading)
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator />
      </View>
    );
  if (!session) return <SignIn />;
  return <ProfileSetup />;
}

function ProfileSetup() {
  const router = useRouter();
  const [workoutTime, setWorkoutTime] = useState("07:00");
  const [bedtime, setBedtime] = useState("22:30");
  const [wakeTime, setWakeTime] = useState("06:30");
  const [goal, setGoal] = useState("");
  const [phone, setPhone] = useState("");

  async function saveProfile() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      workout_days: ["Mon", "Wed", "Fri"],
      workout_time: workoutTime,
      bedtime,
      wake_time: wakeTime,
      goal,
      phone_number: phone,
    });
    if (error) Alert.alert("Error", error.message);
    else Alert.alert("Saved!", "Your plan is set.");
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  return (
    <ScrollView className="flex-1 bg-white">
      <View className="px-6 pt-16 pb-12">
        <View className="flex-row justify-between items-center mb-6">
          <Text className="text-2xl font-bold">Set Your Plan</Text>
          <TouchableOpacity onPress={signOut}>
            <Text className="text-blue-600">Sign out</Text>
          </TouchableOpacity>
        </View>

        <Text className="text-gray-600 mb-1">Workout Time (HH:MM)</Text>
        <TextInput
          className="border border-gray-300 rounded-lg p-3 mb-4"
          value={workoutTime}
          onChangeText={setWorkoutTime}
          placeholder="07:00"
        />

        <Text className="text-gray-600 mb-1">Bedtime (HH:MM)</Text>
        <TextInput
          className="border border-gray-300 rounded-lg p-3 mb-4"
          value={bedtime}
          onChangeText={setBedtime}
          placeholder="22:30"
        />

        <Text className="text-gray-600 mb-1">Wake Time (HH:MM)</Text>
        <TextInput
          className="border border-gray-300 rounded-lg p-3 mb-4"
          value={wakeTime}
          onChangeText={setWakeTime}
          placeholder="06:30"
        />

        <Text className="text-gray-600 mb-1">Your Goal</Text>
        <TextInput
          className="border border-gray-300 rounded-lg p-3 mb-4"
          value={goal}
          onChangeText={setGoal}
          placeholder="e.g. Build consistency"
        />

        <Text className="text-gray-600 mb-1">Phone Number (for SMS)</Text>
        <TextInput
          className="border border-gray-300 rounded-lg p-3 mb-6"
          value={phone}
          onChangeText={setPhone}
          placeholder="+1234567890"
          keyboardType="phone-pad"
        />

        <TouchableOpacity
          className="bg-blue-600 rounded-lg p-4 items-center mb-3"
          onPress={saveProfile}
        >
          <Text className="text-white font-bold text-lg">Save My Plan</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-gray-800 rounded-lg p-4 items-center"
          onPress={() => router.push("/today")}
        >
          <Text className="text-white font-bold text-lg">
            Go to Today's Check-in →
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
