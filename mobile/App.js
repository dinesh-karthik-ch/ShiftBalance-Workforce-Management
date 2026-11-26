import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, Pressable, RefreshControl, ScrollView, StatusBar, Text, useColorScheme, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as SecureStore from "expo-secure-store";
import { Ionicons } from "@expo/vector-icons";
import Welcome from "./src/Welcome";
import { request } from "./src/api";
import { palettes, TABS, weekMonday } from "./src/theme";
import { Action, Field, Link, ThemeToggle } from "./src/ui";
import { TodayScreen, RosterScreen, HoursScreen, LeaveScreen, MoreScreen, DetailScreen } from "./src/Screens";

const TOKEN_KEY = "shiftbalance-token";
const THEME_KEY = "shiftbalance-mobile-theme";
const emptyData = { shifts: [], availability: [], leave: [], notifications: [], attendance: [], templates: [], conflicts: [], employees: [], reports: null };

export default function App() {
  const systemTheme = useColorScheme();
  const [themePreference, setThemePreference] = useState("system");
  const theme = themePreference === "system" ? (systemTheme === "dark" ? "dark" : "light") : themePreference;
  const colors = palettes[theme];
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState("Today");
  const [authMode, setAuthMode] = useState("welcome");
  const [registerMode, setRegisterMode] = useState("business");
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [week, setWeek] = useState(weekMonday);
  const [data, setData] = useState(emptyData);

  const signOut = useCallback(async () => {
    await SecureStore.deleteItemAsync(TOKEN_KEY).catch(() => {});
    setToken(null); setUser(null); setData(emptyData); setPage("Today"); setAuthMode("welcome"); setError("");
  }, []);

  const loadData = useCallback(async (accessToken = token, currentUser = user, weekStart = week) => {
    if (!accessToken || !currentUser) return;
    setLoading(true); setError("");
    try {
      const manager = currentUser.role === "manager";
      const paths = {
        shifts: `/shifts?weekStart=${weekStart}`, availability: "/availability", leave: "/leave", notifications: "/notifications",
        attendance: `/attendance?weekStart=${weekStart}`,
        ...(manager ? { templates: "/shifts/templates", conflicts: `/conflicts?weekStart=${weekStart}`, employees: "/employees", reports: `/reports?weekStart=${weekStart}` } : {}),
      };
      const entries = await Promise.all(Object.entries(paths).map(async ([key, path]) => [key, await request(path, accessToken)]));
      setData({ ...emptyData, ...Object.fromEntries(entries), conflicts: Object.fromEntries(entries).conflicts?.conflicts || [] });
    } catch (failure) {
      if (failure.status === 401 || failure.status === 403) await signOut();
      setError(failure.message);
    } finally { setLoading(false); }
  }, [token, user, week, signOut]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [savedToken, savedTheme] = await Promise.all([SecureStore.getItemAsync(TOKEN_KEY), SecureStore.getItemAsync(THEME_KEY)]);
        if (savedTheme && active) setThemePreference(["light", "dark", "system"].includes(savedTheme) ? savedTheme : "system");
        if (savedToken) {
          const current = await request("/auth/me", savedToken);
          if (active) { setToken(savedToken); setUser(current); }
        }
      } catch { await SecureStore.deleteItemAsync(TOKEN_KEY).catch(() => {}); }
      finally { if (active) setChecking(false); }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => { if (user && token) loadData(token, user, week); }, [loadData, token, user, week]);

  async function chooseTheme(next) {
    setThemePreference(next);
    await SecureStore.setItemAsync(THEME_KEY, next).catch(() => {});
  }

  async function authenticate() {
    if (!email.trim() || !password || (authMode === "register" && (!name.trim() || !(registerMode === "business" ? businessName.trim() : inviteCode.trim())))) { setError("Complete all fields to continue."); return; }
    setBusy(true); setError("");
    try {
      const result = await request(authMode === "login" ? "/auth/login" : "/auth/register", null, {
        method: "POST", body: JSON.stringify(authMode === "login" ? { email, password } : { name, email, password, ...(registerMode === "business" ? { businessName } : { inviteCode }) }),
      });
      await SecureStore.setItemAsync(TOKEN_KEY, result.token);
      setToken(result.token); setUser(result.user); setPassword("");
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }

  async function perform(endpoint, options, success) {
    setBusy(true); setError("");
    try {
      await request(endpoint, token, options);
      success?.();
      await loadData();
    } catch (failure) {
      if (failure.status === 401 || failure.status === 403) await signOut();
      setError(failure.message);
    } finally { setBusy(false); }
  }
  async function inviteEmployee(employeeId) {
    setBusy(true); setError("");
    try {
      return await request(`/employees/${employeeId}/invite`, token, { method: "POST" });
    } catch (failure) {
      setError(failure.message);
      return null;
    } finally { setBusy(false); }
  }

  const tabIcons = { Today: ["home-outline", "home"], Roster: ["calendar-outline", "calendar"], Hours: ["time-outline", "time"], Leave: ["paper-plane-outline", "paper-plane"], More: ["grid-outline", "grid"] };
  const outer = { flex: 1, backgroundColor: colors.background };
  if (checking) return <SafeAreaView style={[outer, { justifyContent: "center", alignItems: "center" }]}><StatusBar barStyle={colors.statusBar} backgroundColor={colors.background} /><ActivityIndicator color={colors.accent} /><Text style={{ color: colors.muted, marginTop: 14 }}>Opening ShiftBalance…</Text></SafeAreaView>;

  if (!user && authMode === "welcome") return <Welcome colors={colors} theme={theme} chooseTheme={chooseTheme} setAuthMode={setAuthMode} />;

  if (!user) return <SafeAreaView style={outer}><StatusBar barStyle={colors.statusBar} backgroundColor={colors.background} /><KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingHorizontal: 28, paddingVertical: 38 }}>
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}><Link colors={colors} icon="arrow-back" label="Welcome" onPress={() => { setAuthMode("welcome"); setError(""); }} /><ThemeToggle colors={colors} theme={theme} chooseTheme={chooseTheme} /></View>
    <Image source={require("./assets/icon.png")} style={{ width: 47, height: 47, borderRadius: 11 }} />
    <Text style={{ color: colors.text, fontSize: 21, fontWeight: "800", letterSpacing: -.8, marginTop: 12 }}>ShiftBalance</Text>
    <Text style={{ color: colors.text, fontSize: 39, fontWeight: "800", letterSpacing: -1.8, marginTop: 45, lineHeight: 44 }}>{authMode === "login" ? "Welcome back." : registerMode === "business" ? "Start your business." : "Join your team."}</Text>
    <Text style={{ color: colors.muted, fontSize: 16, marginTop: 8, marginBottom: 24 }}>{authMode === "login" ? "Your work week, all in one place." : registerMode === "business" ? "Create a workspace for your team." : "Use the invitation from your manager."}</Text>
    {authMode === "register" && <View style={{ flexDirection: "row", gap: 9, marginBottom: 20 }}>{[["business", "Create a business"], ["invite", "Join a team"]].map(([value, label]) => <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: registerMode === value }} onPress={() => { setRegisterMode(value); setError(""); }} style={{ flex: 1, minHeight: 48, justifyContent: "center", alignItems: "center", borderRadius: 10, borderWidth: 1, borderColor: registerMode === value ? colors.accent : colors.border, backgroundColor: registerMode === value ? colors.subdued : colors.surface }}><Text style={{ color: registerMode === value ? colors.accent : colors.text, fontSize: 12, fontWeight: "800" }}>{label}</Text></Pressable>)}</View>}
    {authMode === "register" && <Field colors={colors} label="Full name" value={name} onChangeText={setName} placeholder="Your name" />}
    {authMode === "register" && (registerMode === "business" ? <Field colors={colors} label="Business name" value={businessName} onChangeText={setBusinessName} placeholder="Your business name" /> : <Field colors={colors} label="Invitation code" value={inviteCode} onChangeText={setInviteCode} placeholder="Code from your manager" autoCapitalize="none" />)}
    <Field colors={colors} label="Email address" value={email} onChangeText={setEmail} placeholder="you@company.com" autoCapitalize="none" keyboardType="email-address" />
    <Field colors={colors} label="Password" value={password} onChangeText={setPassword} placeholder={authMode === "register" ? "At least 8 characters" : "Your password"} secureTextEntry />
    {!!error && <Text accessibilityRole="alert" style={{ color: colors.danger, backgroundColor: colors.dangerSurface, padding: 14, borderRadius: 11, marginBottom: 15 }}>{error}</Text>}
    <Action colors={colors} label={busy ? "Please wait…" : authMode === "login" ? "Sign in" : "Create account"} onPress={authenticate} disabled={busy} style={{ marginTop: 8 }} />
    <Link colors={colors} label={authMode === "login" ? "New here? Create an account" : "Already have an account? Sign in"} onPress={() => { setAuthMode(authMode === "login" ? "register" : "login"); setError(""); }} style={{ alignSelf: "center", marginTop: 15 }} />
    {authMode === "register" && <Text style={{ color: colors.muted, textAlign: "center", fontSize: 13, lineHeight: 20 }}>{registerMode === "business" ? "You'll be the first manager in your business." : "Use the email address your manager added to the team."}</Text>}
  </ScrollView></KeyboardAvoidingView></SafeAreaView>;

  const ctx = { colors, user, token, data, week, setWeek, page, setPage, theme, themePreference, chooseTheme, signOut, perform, inviteEmployee, busy };
  const detail = !TABS.includes(page);
  const currentTab = detail ? "More" : page;
  return <SafeAreaView style={outer}><StatusBar barStyle={colors.statusBar} backgroundColor={colors.background} />
    <View style={{ minHeight: 72, borderBottomWidth: 1, backgroundColor: colors.surface, borderColor: colors.border, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingVertical: 9 }}><View style={{ flex: 1, minWidth: 0 }}>{detail ? <Link colors={colors} icon="arrow-back" label="More" onPress={() => setPage("More")} style={{ minHeight: 30, paddingVertical: 2 }} /> : <Text numberOfLines={1} style={{ color: colors.accent, fontSize: 11, fontWeight: "800", letterSpacing: 1.1 }}>{user.business?.name || "SHIFTBALANCE"}</Text>}<Text numberOfLines={1} style={{ color: colors.text, fontSize: 24, fontWeight: "800", letterSpacing: -.7, marginTop: 3 }}>{page}</Text></View><View style={{ flexDirection: "row", alignItems: "center", gap: 9, marginLeft: 10 }}><ThemeToggle colors={colors} theme={theme} chooseTheme={chooseTheme} /><View style={{ width: 39, height: 39, backgroundColor: colors.subdued, borderRadius: 12, borderWidth: 1, borderColor: colors.border, justifyContent: "center", alignItems: "center" }}><Text style={{ color: colors.accent, fontWeight: "800", fontSize: 18 }}>{user.name.slice(0, 1).toUpperCase()}</Text></View></View></View>
    <ScrollView key={page} style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 38 }} keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={loading} onRefresh={() => loadData()} tintColor={colors.accent} colors={[colors.button]} />}>
      {!!error && <Text accessibilityRole="alert" style={{ backgroundColor: colors.dangerSurface, color: colors.danger, padding: 13, marginTop: 16, borderRadius: 7 }}>{error}</Text>}
      {page === "Today" && <TodayScreen ctx={ctx} />}
      {page === "Roster" && <RosterScreen ctx={ctx} />}
      {page === "Hours" && <HoursScreen ctx={ctx} />}
      {page === "Leave" && <LeaveScreen ctx={ctx} />}
      {page === "More" && <MoreScreen ctx={ctx} />}
      {detail && <DetailScreen ctx={ctx} />}
    </ScrollView>
    <View style={{ flexDirection: "row", borderTopWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, paddingHorizontal: 7, paddingTop: 6, paddingBottom: Platform.OS === "ios" ? 10 : 5, elevation: 8 }}>{TABS.map((item) => <Pressable key={item} accessibilityRole="tab" accessibilityLabel={item} accessibilityState={{ selected: currentTab === item }} onPress={() => { setPage(item); setError(""); }} style={({ pressed }) => ({ flex: 1, minHeight: 58, justifyContent: "center", alignItems: "center", borderRadius: 12, backgroundColor: currentTab === item ? colors.subdued : pressed ? colors.subdued : "transparent" })}><Ionicons name={tabIcons[item][currentTab === item ? 1 : 0]} size={22} color={currentTab === item ? colors.accent : colors.muted} /><Text style={{ color: currentTab === item ? colors.accent : colors.muted, fontWeight: currentTab === item ? "800" : "600", fontSize: 10, marginTop: 4 }}>{item}</Text></Pressable>)}</View>
  </SafeAreaView>;
}
