import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDatabase } from "./config/db";
import { User, Team, LeaveRequest } from "./models";
import { addDays, parseDateString, toDateString, countDays } from "./utils/dates";

// Demo data only.
// Every demo account uses an @demo.local email. This command deletes and recreates
// ONLY those accounts and their leave entries. Real employees are never touched.

const demoPassword = "ChangeMe123!";

// Demo accounts share a public password, so never create them on a live server
if (process.env.NODE_ENV === "production" && process.env.ALLOW_SEED !== "true") {
  console.error("Refusing to seed demo data in production (set ALLOW_SEED=true to override).");
  process.exit(1);
}

async function findOrCreateTeam(name: string) {
  const existingTeam = await Team.findOne({ name });
  if (existingTeam) return existingTeam;
  return Team.create({ name, department: name });
}

// Creates a leave entry for a demo employee. Dates are "YYYY-MM-DD" strings.
function createLeave(employee: any, startDate: string, endDate: string, hrOneStatus: string, note = "") {
  return LeaveRequest.create({
    employee: employee._id,
    teamId: employee.teamId,
    leaveType: "casual",
    startDate: parseDateString(startDate),
    endDate: parseDateString(endDate),
    totalDays: countDays(startDate, endDate),
    hrOneStatus,
    note,
  });
}

async function seed() {
  await connectDatabase(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/leave_management");

  // 1. Remove old demo data only
  const oldDemoUsers = await User.find({ email: /@demo\.local$/ }).select("_id");
  const oldDemoUserIds = oldDemoUsers.map((user) => user._id);
  await LeaveRequest.deleteMany({ employee: { $in: oldDemoUserIds } });
  await User.deleteMany({ _id: { $in: oldDemoUserIds } });

  // 2. Teams and demo accounts
  const engineering = await findOrCreateTeam("Engineering");
  const sales = await findOrCreateTeam("Sales");
  const passwordHash = await bcrypt.hash(demoPassword, 12);

  const demoPeople = [
    { name: "Demo Administrator", email: "admin@demo.local", role: "admin", team: null },
    { name: "Maya Manager", email: "manager1@demo.local", role: "manager", team: engineering },
    { name: "Arjun Manager", email: "manager2@demo.local", role: "manager", team: sales },
    { name: "Employee 1", email: "employee1@demo.local", role: "employee", team: engineering },
    { name: "Employee 2", email: "employee2@demo.local", role: "employee", team: engineering },
    { name: "Employee 3", email: "employee3@demo.local", role: "employee", team: engineering },
    { name: "Employee 4", email: "employee4@demo.local", role: "employee", team: engineering },
    { name: "Employee 5", email: "employee5@demo.local", role: "employee", team: sales },
    { name: "Employee 6", email: "employee6@demo.local", role: "employee", team: sales },
    { name: "Employee 7", email: "employee7@demo.local", role: "employee", team: sales },
    { name: "Employee 8", email: "employee8@demo.local", role: "employee", team: sales },
  ];

  const people: any[] = [];

  for (const person of demoPeople) {
    const user = await User.create({
      name: person.name,
      email: person.email,
      passwordHash,
      role: person.role,
      department: person.team ? person.team.name : "People Operations",
      teamId: person.team ? person.team._id : null,
    });
    people.push(user);
  }

  const [, maya, , employee1, employee2, employee3, employee4, employee5, employee6] = people;

  // 3. Demo leave, always relative to today so the calendar has something to show
  const today = toDateString(new Date());

  // Last day of this month, so one entry crosses into next month
  const now = new Date();
  const lastDayOfMonth = toDateString(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0)));

  // Out today, approved
  await createLeave(employee1, today, today, "approved", "Private: doctor visit");
  await createLeave(employee2, addDays(today, -1), addDays(today, 1), "approved", "Private: family event");

  // Today, but not confirmed yet
  await createLeave(employee3, today, today, "planned", "Private: still deciding");

  // Upcoming
  await createLeave(employee4, addDays(today, 3), addDays(today, 3), "approved");
  await createLeave(employee5, addDays(today, 6), addDays(today, 8), "in_progress", "Private: trip");

  // Multi-day range that crosses a month boundary
  await createLeave(employee6, addDays(lastDayOfMonth, -1), addDays(lastDayOfMonth, 3), "approved");

  // Cancelled entry: must never show up for coworkers
  await createLeave(maya, addDays(today, 2), addDays(today, 2), "cancelled");

  console.log("Demo data loaded. Demo password: " + demoPassword);
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
