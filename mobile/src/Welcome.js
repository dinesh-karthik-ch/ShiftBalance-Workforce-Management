import { useState } from "react";
import { Image, Pressable, ScrollView, StatusBar, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Action, ThemeToggle } from "./ui";

const stories = [
  { image: require("../assets/story-roster.png"), backdrop: "#DDEAFF", eyebrow: "SCHEDULE", title: "A week that makes sense.", body: "See shifts and staffing in one clear view." },
  { image: require("../assets/story-hours.png"), backdrop: "#DFF4F7", eyebrow: "AVAILABILITY", title: "Make space for life.", body: "Share your working hours without the back and forth." },
  { image: require("../assets/story-team.png"), backdrop: "#E5E9FC", eyebrow: "YOUR TEAM", title: "Stay in the loop.", body: "Leave, attendance and updates travel with you." },
];

export default function Welcome({ colors, theme, chooseTheme, setAuthMode }) {
  const { width, height } = useWindowDimensions();
  const [story, setStory] = useState(0);
  const compact = height < 700;
  const artHeight = compact ? Math.max(150, Math.min(190, height * .29)) : Math.min((width - 44) * 1.125, height * .43);

  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}><StatusBar barStyle={colors.statusBar} backgroundColor={colors.background} />
    <View style={{ flex: 1 }}>
      <View style={{ minHeight: 60, paddingHorizontal: 22, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}><Image source={require("../assets/icon.png")} style={{ width: 34, height: 34, borderRadius: 9 }} /><Text style={{ color: colors.text, fontSize: 19, fontWeight: "800", letterSpacing: -.7 }}>ShiftBalance</Text></View>
        <ThemeToggle colors={colors} theme={theme} chooseTheme={chooseTheme} />
      </View>
      <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={(event) => setStory(Math.min(stories.length - 1, Math.max(0, Math.round(event.nativeEvent.contentOffset.x / width))))} style={{ flex: 1 }}>
        {stories.map((item, index) => <View key={item.eyebrow} style={{ width, paddingHorizontal: 22, paddingVertical: compact ? 4 : 10, justifyContent: "center" }}>
          <Text style={{ color: colors.accent, fontSize: 11, fontWeight: "800", letterSpacing: 1.8 }}>{item.eyebrow}  /  0{index + 1}</Text>
          <Text style={{ color: colors.text, fontSize: compact ? 27 : width < 360 ? 30 : 34, lineHeight: compact ? 32 : width < 360 ? 35 : 39, letterSpacing: -1.25, fontWeight: "800", marginTop: 9, marginBottom: compact ? 10 : 18 }}>{item.title}</Text>
          <View style={{ height: artHeight, borderRadius: 22, overflow: "hidden", backgroundColor: item.backdrop }}><Image source={item.image} resizeMode="contain" style={{ width: "100%", height: "100%" }} accessibilityLabel={`Illustration of ${item.eyebrow.toLowerCase()}`} /></View>
          <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 21, marginTop: compact ? 10 : 16 }}>{item.body}</Text>
        </View>)}
      </ScrollView>
      <View style={{ paddingHorizontal: 22, paddingTop: 6, paddingBottom: 10 }}><View style={{ flexDirection: "row", justifyContent: "center", gap: 7, marginBottom: 16 }}>{stories.map((item, index) => <View key={item.eyebrow} style={{ width: index === story ? 22 : 7, height: 7, borderRadius: 4, backgroundColor: index === story ? colors.accent : colors.border }} />)}</View><Action colors={colors} label="Get started" onPress={() => setAuthMode("register")} /><Pressable accessibilityRole="button" onPress={() => setAuthMode("login")} style={{ minHeight: 48, alignItems: "center", justifyContent: "center" }}><Text style={{ color: colors.accent, fontWeight: "700", fontSize: 14 }}>I already have an account</Text></Pressable></View>
    </View>
  </SafeAreaView>;
}
