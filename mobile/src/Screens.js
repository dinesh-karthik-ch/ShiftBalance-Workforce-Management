import { useState } from "react";
import { Alert, Pressable, ScrollView, Share, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Action, Badge, Empty, Field, Heading, Link, Row, Surface } from "./ui";
import PickerField from "./PickerField";
import { addWeek, dateLabel, DAYS } from "./theme";

const copy = (colors) => ({ color: colors.muted, fontSize: 14, lineHeight: 21 });
const title = (colors) => ({ color: colors.text, fontSize: 17, fontWeight: "750" });

function ShiftRow({ shift, colors, manager }) {
  const count = shift.assignedEmployees?.length || 0;
  return <Row colors={colors} label={shift.shiftName} detail={`${dateLabel(shift.date)}  /  ${shift.startTime}–${shift.endTime}${manager ? `  /  ${count} of ${shift.requiredStaff} staffed` : ""}`} right={manager ? <Badge colors={colors} text={shift.published ? "Published" : "Draft"} tone={count < shift.requiredStaff ? "warning" : "neutral"} /> : null} />;
}

export function TodayScreen({ ctx }) {
  const { colors, user, data, week, setPage } = ctx;
  const manager = user.role === "manager";
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const upcoming = data.shifts.filter((shift) => shift.date >= today);
  const pending = data.leave.filter((item) => item.status === "pending").length;
  const unread = data.notifications.filter((item) => !item.readAt).length;
  return <>
    <View style={{ paddingTop: 22, paddingBottom: 10 }}><Text style={{ color: colors.accent, fontSize: 11, fontWeight: "800", letterSpacing: 1.4 }}>WEEK OF {dateLabel(week).toUpperCase()}</Text><Text style={{ color: colors.text, fontSize: 30, fontWeight: "800", letterSpacing: -1.2, lineHeight: 35, marginTop: 9 }}>{manager ? "Your team at a glance" : `Hello, ${user.name.split(" ")[0]}`}</Text><Text style={[copy(colors), { marginTop: 6 }]}>{manager ? "The essentials for this week." : "Here’s what’s happening this week."}</Text></View>
    <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: colors.button, borderRadius: 17, paddingVertical: 18, paddingHorizontal: 19, marginTop: 12 }}><View style={{ flex: 1, minWidth: 0 }}><Text style={{ color: colors.onButton, fontSize: 28, fontWeight: "800" }}>{data.shifts.length}</Text><Text style={{ color: colors.onButton, opacity: .86, fontSize: 12, marginTop: 2 }}>Shifts this week</Text></View><View style={{ width: 1, height: 44, backgroundColor: colors.onButton, opacity: .28, marginHorizontal: 16 }} /><View style={{ flex: 1, minWidth: 0 }}><Text style={{ color: colors.onButton, fontSize: 28, fontWeight: "800" }}>{manager ? pending : unread}</Text><Text style={{ color: colors.onButton, opacity: .86, fontSize: 12, marginTop: 2 }}>{manager ? "Leave requests" : "New updates"}</Text></View></View>
    <Heading colors={colors} title="Next on the roster" action={<Link colors={colors} label="View all" onPress={() => setPage("Roster")} />} />
    {upcoming.length ? upcoming.slice(0, 3).map((shift) => <ShiftRow key={shift._id} shift={shift} colors={colors} manager={manager} />) : <Empty colors={colors} text="No upcoming shifts this week. Open the roster to plan or check another week." />}
    <Heading colors={colors} title="Quick actions" /><Row colors={colors} icon="time-outline" label="Availability" detail="Set the hours that work for you" onPress={() => setPage("Hours")} /><Row colors={colors} icon="paper-plane-outline" label="Time off" detail={manager ? `${pending} requests awaiting review` : "Request or track leave"} onPress={() => setPage("Leave")} />
  </>;
}

export function RosterScreen({ ctx }) {
  const { colors, user, data, week, setWeek, perform, busy } = ctx;
  const manager = user.role === "manager";
  const [showTemplate, setShowTemplate] = useState(false);
  const [template, setTemplate] = useState({ name: "", startTime: "09:00", endTime: "17:00", requiredStaff: "1", daysOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] });
  const drafts = data.shifts.some((shift) => !shift.published);
  function confirmAction(message, endpoint) { Alert.alert("Confirm schedule action", message, [{ text: "Cancel" }, { text: "Continue", onPress: () => perform(endpoint, { method: "POST", body: JSON.stringify({ weekStart: week }) }) }]); }
  function saveTemplate() {
    if (template.name.trim().length < 2 || template.startTime >= template.endTime || template.daysOfWeek.length === 0 || Number(template.requiredStaff) < 1) { Alert.alert("Check shift pattern", "Enter a name, valid hours, at least one day, and a staffing target."); return; }
    perform("/shifts/templates", { method: "POST", body: JSON.stringify({ ...template, requiredStaff: Number(template.requiredStaff) }) }, () => { setShowTemplate(false); setTemplate({ name: "", startTime: "09:00", endTime: "17:00", requiredStaff: "1", daysOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] }); });
  }
  return <>
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 20, borderBottomWidth: 1, borderColor: colors.border }}><Link colors={colors} label="Previous" onPress={() => setWeek(addWeek(week, -1))} /><View><Text style={{ color: colors.muted, fontSize: 11, fontWeight: "800", textAlign: "center", letterSpacing: 1 }}>WEEK OF</Text><Text style={{ color: colors.text, fontSize: 19, fontWeight: "800" }}>{dateLabel(week)}</Text></View><Link colors={colors} label="Next" onPress={() => setWeek(addWeek(week, 1))} /></View>
    {manager && <><Heading colors={colors} title="Planning" detail="Generate a draft, review staffing, then publish it." /><View style={{ gap: 9 }}><Action colors={colors} label="Generate draft" disabled={busy || !data.templates.some((item) => item.active)} onPress={() => confirmAction("This replaces the generated shifts for this week. Continue?", "/shifts/generate")} style={{ flex: 1 }} /><Action colors={colors} label="Publish" secondary disabled={busy || !drafts} onPress={() => confirmAction("Assigned employees will be notified. Publish this week?", "/shifts/publish")} style={{ flex: 1 }} /></View>{data.templates.length === 0 && <Text style={[copy(colors), { marginTop: 9 }]}>Create a shift pattern before generating a roster.</Text>}{data.conflicts.length > 0 && <Text style={{ color: colors.warning, marginTop: 12, fontSize: 14, fontWeight: "700" }}>{data.conflicts.length} scheduling issue{data.conflicts.length === 1 ? "" : "s"} to review below.</Text>}</>}
    <Heading colors={colors} title={manager ? "Team roster" : "Your published shifts"} detail={manager ? `${data.shifts.length} shifts this week` : "Only shifts assigned to you appear here."} />
    {data.shifts.length ? data.shifts.map((shift) => <ShiftRow key={shift._id} shift={shift} colors={colors} manager={manager} />) : <Empty colors={colors} text={manager ? "No shifts generated for this week." : "No published shifts assigned this week."} />}
    {manager && <><Heading colors={colors} title="Shift patterns" action={<Link colors={colors} label={showTemplate ? "Close" : "New pattern"} onPress={() => setShowTemplate(!showTemplate)} />} />{showTemplate && <Surface colors={colors} style={{ marginBottom: 12 }}><Field colors={colors} label="Pattern name" value={template.name} onChangeText={(name) => setTemplate({ ...template, name })} placeholder="Opening shift" /><View style={{ gap: 0 }}><View><PickerField colors={colors} label="Start time" mode="time" value={template.startTime} onChange={(startTime) => setTemplate({ ...template, startTime })} /></View><View><PickerField colors={colors} label="End time" mode="time" value={template.endTime} onChange={(endTime) => setTemplate({ ...template, endTime })} /></View></View><Field colors={colors} label="Staff needed" value={template.requiredStaff} onChangeText={(requiredStaff) => setTemplate({ ...template, requiredStaff })} keyboardType="number-pad" /><Text style={[title(colors), { marginBottom: 9 }]}>Days</Text><View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginBottom: 18 }}>{DAYS.map((day) => <Pressable key={day} onPress={() => setTemplate((previous) => ({ ...previous, daysOfWeek: previous.daysOfWeek.includes(day) ? previous.daysOfWeek.filter((value) => value !== day) : [...previous.daysOfWeek, day] }))} style={{ padding: 9, borderRadius: 9, backgroundColor: template.daysOfWeek.includes(day) ? colors.button : colors.subdued }}><Text style={{ color: template.daysOfWeek.includes(day) ? colors.onButton : colors.text, fontWeight: "700" }}>{day.slice(0, 3)}</Text></Pressable>)}</View><Action colors={colors} label="Save pattern" disabled={busy} onPress={saveTemplate} /></Surface>}{data.templates.map((item) => <Row key={item._id} colors={colors} label={item.name} detail={`${item.startTime}–${item.endTime} / ${item.requiredStaff} needed / ${item.daysOfWeek.map((day) => day.slice(0, 3)).join(", ")}`} right={<Badge colors={colors} text={item.active ? "Active" : "Inactive"} tone={item.active ? "neutral" : "warning"} />} />)}{data.conflicts.length > 0 && <><Heading colors={colors} title="Scheduling issues" />{data.conflicts.map((item) => <Row key={item.id} colors={colors} label={item.message} detail={`${item.date || "This week"} / ${item.type.replace(/-/g, " ")}`} />)}</>}</>}
  </>;
}

export function HoursScreen({ ctx }) {
  const { colors, user, data, perform, busy } = ctx;
  const [day, setDay] = useState("Monday");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:00");
  const mine = data.availability.filter((item) => (item.employee?._id || item.employee) === user._id);
  const existing = mine.find((item) => item.day === day);
  function save() {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(endTime) || startTime >= endTime) { Alert.alert("Check hours", "Choose an end time after the start time."); return; }
    perform(existing ? `/availability/${existing._id}` : "/availability", { method: existing ? "PUT" : "POST", body: JSON.stringify({ employeeId: user._id, day, startTime, endTime }) });
  }
  return <><Heading colors={colors} title="Your availability" detail="Choose a day, then save the hours you can work. A saved day can be updated." /><ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 18 }}><View style={{ flexDirection: "row", gap: 7 }}>{DAYS.map((item) => <Pressable key={item} onPress={() => { setDay(item); const record = mine.find((entry) => entry.day === item); setStartTime(record?.startTime || "09:00"); setEndTime(record?.endTime || "17:00"); }} style={{ paddingHorizontal: 14, paddingVertical: 12, borderRadius: 10, backgroundColor: day === item ? colors.button : colors.subdued }}><Text style={{ color: day === item ? colors.onButton : colors.text, fontWeight: "700" }}>{item.slice(0, 3)}</Text></Pressable>)}</View></ScrollView><Surface colors={colors}><View style={{ gap: 0 }}><View><PickerField colors={colors} label="Available from" mode="time" value={startTime} onChange={setStartTime} /></View><View><PickerField colors={colors} label="Available until" mode="time" value={endTime} onChange={setEndTime} /></View></View><Action colors={colors} label={existing ? "Update hours" : "Save hours"} disabled={busy} onPress={save} /></Surface><Heading colors={colors} title="Saved days" />{mine.length ? DAYS.map((day) => mine.find((item) => item.day === day)).filter(Boolean).map((item) => <Row key={item._id} colors={colors} label={item.day} detail={`${item.startTime}–${item.endTime}${item.needsReview ? " / Needs review" : ""}`} right={<Link colors={colors} label="Remove" danger onPress={() => Alert.alert("Remove hours", `Remove ${item.day}'s availability?`, [{ text: "Keep" }, { text: "Remove", style: "destructive", onPress: () => perform(`/availability/${item._id}`, { method: "DELETE" }) }])} />} />) : <Empty colors={colors} text="No availability saved. Add the hours that work for you." />}{user.role === "manager" && <><Heading colors={colors} title="Team availability" detail="All submitted hours across the team." />{data.availability.filter((item) => (item.employee?._id || item.employee) !== user._id).slice(0, 30).map((item) => <Row key={item._id} colors={colors} label={item.employee?.name || "Employee"} detail={`${item.day} / ${item.startTime}–${item.endTime}${item.needsReview ? " / Needs review" : ""}`} />)}</>}</>;
}

export function LeaveScreen({ ctx }) {
  const { colors, user, data, perform, busy } = ctx;
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  function submit() {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate) || endDate < startDate || reason.trim().length < 5) { Alert.alert("Check request", "Choose the first and last day, then add a reason of at least five characters."); return; }
    perform("/leave", { method: "POST", body: JSON.stringify({ startDate, endDate, reason }) }, () => { setStartDate(""); setEndDate(""); setReason(""); });
  }
  return <><Heading colors={colors} title="Request time off" detail="Send a request and follow its decision here." /><Surface colors={colors}><View style={{ gap: 0 }}><View><PickerField colors={colors} label="First day" mode="date" value={startDate} onChange={setStartDate} /></View><View><PickerField colors={colors} label="Last day" mode="date" value={endDate} minimumDate={startDate} onChange={setEndDate} /></View></View><Field colors={colors} label="Reason" value={reason} onChangeText={setReason} placeholder="Add a short explanation" multiline /><Action colors={colors} label="Send request" disabled={busy} onPress={submit} /></Surface><Heading colors={colors} title={user.role === "manager" ? "Team requests" : "My requests"} />{data.leave.length ? data.leave.map((item) => <Surface key={item._id} colors={colors} style={{ marginBottom: 10 }}><View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8, alignItems: "center" }}><Text style={[title(colors), { flex: 1 }]}>{user.role === "manager" ? item.employee?.name || "Employee" : `${dateLabel(item.startDate)} – ${dateLabel(item.endDate)}`}</Text><Badge colors={colors} text={item.status} tone={item.status === "rejected" ? "danger" : item.status === "pending" ? "warning" : "neutral"} /></View>{user.role === "manager" && <Text style={[copy(colors), { marginTop: 5 }]}>{dateLabel(item.startDate)} – {dateLabel(item.endDate)}</Text>}<Text style={[copy(colors), { marginTop: 9 }]}>{item.reason}</Text>{item.managerNote ? <Text style={[copy(colors), { marginTop: 7 }]}>Manager note: {item.managerNote}</Text> : null}{item.status === "pending" && (user.role === "manager" ? <View style={{ flexDirection: "row", gap: 9, marginTop: 16 }}><Action colors={colors} label="Approve" disabled={busy} style={{ flex: 1 }} onPress={() => Alert.alert("Approve leave", `Approve ${item.employee?.name || "this employee"}'s request?`, [{ text: "Cancel" }, { text: "Approve", onPress: () => perform(`/leave/${item._id}/decision`, { method: "PATCH", body: JSON.stringify({ status: "approved" }) }) }])} /><Action colors={colors} label="Reject" secondary disabled={busy} style={{ flex: 1 }} onPress={() => Alert.alert("Reject leave", `Reject ${item.employee?.name || "this employee"}'s request?`, [{ text: "Cancel" }, { text: "Reject", onPress: () => perform(`/leave/${item._id}/decision`, { method: "PATCH", body: JSON.stringify({ status: "rejected" }) }) }])} /></View> : <Link colors={colors} label="Cancel request" danger style={{ marginTop: 10 }} onPress={() => Alert.alert("Cancel request", "Remove your pending leave request?", [{ text: "Keep" }, { text: "Remove", style: "destructive", onPress: () => perform(`/leave/${item._id}`, { method: "DELETE" }) }])} />)}</Surface>) : <Empty colors={colors} text="No leave requests yet." />}</>;
}

export function MoreScreen({ ctx }) {
  const { colors, user, data, setPage, signOut } = ctx;
  const unread = data.notifications.filter((item) => !item.readAt).length;
  const confirmSignOut = () => Alert.alert("Sign out", "Sign out of ShiftBalance on this phone?", [{ text: "Stay", style: "cancel" }, { text: "Sign out", style: "destructive", onPress: signOut }]);
  return <>
    <View style={{ backgroundColor: colors.subdued, borderRadius: 16, padding: 18, marginTop: 22 }}><Text style={{ color: colors.accent, fontSize: 11, fontWeight: "800", letterSpacing: 1.1 }}>YOUR WORKSPACE</Text><Text style={{ color: colors.text, fontSize: 21, fontWeight: "800", marginTop: 6 }}>{user.business?.name || "Your business"}</Text><Text style={{ color: colors.muted, fontSize: 13, marginTop: 4 }}>{user.name}  ·  {user.email}</Text></View>
    <Heading colors={colors} title="Your tools" />
    <Row colors={colors} icon="notifications-outline" label="Inbox" detail={`${unread} unread update${unread === 1 ? "" : "s"}`} onPress={() => setPage("Inbox")} />
    <Row colors={colors} icon="checkmark-circle-outline" label="Attendance" detail="Weekly attendance history" onPress={() => setPage("Attendance")} />
    {user.role === "manager" && <><Row colors={colors} icon="people-outline" label="Team" detail="People in your business" onPress={() => setPage("Team")} /><Row colors={colors} icon="bar-chart-outline" label="Reports" detail="Staffing and attendance totals" onPress={() => setPage("Reports")} /></>}
    <Heading colors={colors} title="Account" />
    <Pressable accessibilityRole="button" accessibilityLabel="Sign out" onPress={confirmSignOut} style={({ pressed }) => ({ minHeight: 55, borderRadius: 13, borderWidth: 1, borderColor: colors.danger, backgroundColor: pressed ? colors.subdued : colors.dangerSurface, flexDirection: "row", alignItems: "center", paddingHorizontal: 16, gap: 11 })}><Ionicons name="log-out-outline" size={21} color={colors.danger} /><Text style={{ color: colors.danger, fontSize: 15, fontWeight: "800", flex: 1 }}>Sign out</Text><Ionicons name="chevron-forward" size={17} color={colors.danger} /></Pressable>
  </>;
}

function TeamScreen({ ctx }) {
  const { colors, user, data, perform, inviteEmployee, busy } = ctx;
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("Operations");
  const [invitation, setInvitation] = useState(null);
  const addPerson = () => {
    if (name.trim().length < 2 || !email.includes("@") || !department.trim()) {
      Alert.alert("Check employee", "Enter a name, email address, and department.");
      return;
    }
    perform("/employees", { method: "POST", body: JSON.stringify({ name, email, department, role: "employee" }) }, () => {
      setName(""); setEmail(""); setDepartment("Operations"); setShowForm(false);
    });
  };
  return <>
    <Heading colors={colors} title={user.business?.name || "Your team"} detail={`${data.employees.length} people in this business`} action={<Link colors={colors} label={showForm ? "Close" : "Add person"} onPress={() => setShowForm(!showForm)} />} />
    <Text style={copy(colors)}>Add a person, then create an invitation code for them. Share it privately; it works once and expires in 7 days.</Text>
    {showForm && <Surface colors={colors} style={{ marginTop: 17 }}><Field colors={colors} label="Full name" value={name} onChangeText={setName} /><Field colors={colors} label="Email address" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" /><Field colors={colors} label="Department" value={department} onChangeText={setDepartment} /><Action colors={colors} label="Add to team" disabled={busy} onPress={addPerson} /></Surface>}
    {invitation && <Surface colors={colors} style={{ marginTop: 17, borderColor: colors.accent }}><Text style={title(colors)}>Invitation for {invitation.email}</Text><Text selectable style={{ color: colors.accent, fontSize: 13, marginTop: 11, lineHeight: 21 }}>{invitation.inviteCode}</Text><Text style={[copy(colors), { marginTop: 9 }]}>They should choose Join a team and enter this code with the email shown.</Text><Action colors={colors} secondary label="Share code" style={{ marginTop: 12 }} onPress={() => Share.share({ message: `Join ${user.business?.name || "our team"} on ShiftBalance. Use ${invitation.email} and this one-time invitation code: ${invitation.inviteCode}` })} /></Surface>}
    <Heading colors={colors} title="People" />
    {data.employees.length ? data.employees.map((item) => <View key={item._id} style={{ paddingVertical: 6 }}><Row colors={colors} label={item.name} detail={`${item.department || "General"} / ${item.email}`} right={<Badge colors={colors} text={item.isActive === false ? "Inactive" : item.role} tone={item.isActive === false ? "warning" : "neutral"} />} />{item._id !== user._id && item.isActive !== false && !item.hasAccount && <Link colors={colors} label="Create invitation" onPress={async () => { setInvitation(null); const result = await inviteEmployee(item._id); if (result) setInvitation(result); }} />}</View>) : <Empty colors={colors} text="No one has been added yet." />}
  </>;
}

export function DetailScreen({ ctx }) {
  const { colors, page, data, user, week, perform, busy } = ctx;
  if (page === "Inbox") return <><Heading colors={colors} title="Inbox" action={<Link colors={colors} label="Mark all read" onPress={() => perform("/notifications/read-all", { method: "PATCH" })} />} />{data.notifications.length ? data.notifications.map((item) => <Pressable key={item._id} onPress={() => !item.readAt && perform(`/notifications/${item._id}/read`, { method: "PATCH" })}><Surface colors={colors} style={{ marginBottom: 10, borderColor: !item.readAt ? colors.accent : colors.border }}><Text style={title(colors)}>{item.title}{!item.readAt ? "  /  New" : ""}</Text><Text style={[copy(colors), { marginTop: 7 }]}>{item.body}</Text><Text style={[copy(colors), { marginTop: 8, fontSize: 12 }]}>{dateLabel(item.createdAt)}</Text></Surface></Pressable>) : <Empty colors={colors} text="Schedule and leave updates will appear here." />}</>;
  if (page === "Attendance") return <><Heading colors={colors} title="Attendance" detail={`Week of ${dateLabel(week)}`} />{user.role === "manager" ? data.shifts.filter((shift) => shift.published).map((shift) => <Surface colors={colors} key={shift._id} style={{ marginBottom: 10 }}><Text style={title(colors)}>{shift.shiftName} / {dateLabel(shift.date)}</Text><Text style={[copy(colors), { marginTop: 4 }]}>{shift.startTime}–{shift.endTime}</Text>{shift.assignedEmployees.map((employee) => { const record = data.attendance.find((item) => item.shiftAssignment?._id === shift._id && item.employee?._id === employee._id); return <View key={employee._id} style={{ borderTopWidth: 1, borderColor: colors.border, marginTop: 14, paddingTop: 12 }}><Text style={title(colors)}>{employee.name}</Text><Text style={copy(colors)}>{record ? `Marked ${record.status}` : "Not marked"}</Text><View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 10 }}>{["present", "late", "absent"].map((status) => <Pressable key={status} disabled={busy} onPress={() => perform(`/attendance/${shift._id}/${employee._id}`, { method: "PATCH", body: JSON.stringify({ status }) })} style={{ minHeight: 42, justifyContent: "center", paddingHorizontal: 12, paddingVertical: 8, backgroundColor: record?.status === status ? colors.button : colors.subdued, borderRadius: 9 }}><Text style={{ color: record?.status === status ? colors.onButton : colors.text, fontSize: 12, fontWeight: "700", textTransform: "capitalize" }}>{status}</Text></Pressable>)}</View></View>; })}</Surface>) : data.attendance.map((item) => <Row key={item._id} colors={colors} label={item.shiftName} detail={dateLabel(item.date)} right={<Badge colors={colors} text={item.status} tone={item.status === "absent" ? "danger" : item.status === "late" ? "warning" : "neutral"} />} />)}{!data.attendance.length && <Empty colors={colors} text={user.role === "manager" ? "Publish shifts to begin marking attendance." : "No attendance recorded this week."} />}</>;
  if (page === "Team") return <TeamScreen ctx={ctx} />;
  if (page === "Reports") { const summary = data.reports?.summary; return <><Heading colors={colors} title="Weekly report" detail={`Week of ${dateLabel(week)}`} />{summary ? <><View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>{[["Active employees", summary.activeEmployees], ["Shifts", summary.shiftSlots], ["Assigned", `${summary.assignedAssignments}/${summary.requiredAssignments}`], ["Attendance marked", `${summary.attendanceCompletionRate}%`]].map(([label, value]) => <Surface key={label} colors={colors} style={{ width: "48%", minWidth: 0, padding: 14 }}><Text style={{ color: colors.text, fontSize: 27, fontWeight: "800" }}>{value}</Text><Text style={copy(colors)}>{label}</Text></Surface>)}</View><Heading colors={colors} title="Workload" />{data.reports.workload.map((item) => <Row key={item.employeeId} colors={colors} label={item.name} detail={`${item.department} / ${item.assignedShifts} shifts / ${item.scheduledMinutes} minutes`} />)}</> : <Empty colors={colors} text="No report is available for this week." />}</>; }
  return null;
}
