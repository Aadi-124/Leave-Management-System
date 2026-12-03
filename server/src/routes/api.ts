import { Router } from "express";
import { login, register } from "../services/authService";
import { LeaveRequest, Team, User } from "../models";
import { requireAuth, createToken, AuthRequest } from "../middleware/auth";
import { isDateString, parseDateString, toDateString, addDays, countDays } from "../utils/dates";

const router = Router();

const leaveTypes = ["casual", "sick", "earned", "unpaid", "other"];

// Statuses an employee can report when adding an entry (HROne is where the real approval happens)
const createStatuses = ["planned", "in_progress", "approved", "rejected"];

// Statuses an employee can change an entry to
const updateStatuses = ["planned", "in_progress", "approved", "rejected", "cancelled"];

// Only these statuses are visible to coworkers. Rejected and cancelled entries are hidden.
const sharedStatuses = ["planned", "in_progress", "approved"];

// ================================
// REGISTER
// ================================

router.post("/auth/register", (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email and password are required" });
  }

  register(name, email, password)
    .then((user) => {
      res.status(201).json({ message: "Registration successful", user });
    })
    .catch((error) => {
      res.status(400).json({ message: error.message });
    });
});

// ================================
// LOGIN
// ================================

router.post("/auth/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  login(email, password)
    .then((user) => {
      res.json({ user, token: createToken(user.id) });
    })
    .catch((error) => {
      res.status(401).json({ message: error.message });
    });
});

// ================================
// MY PROFILE
// ================================

router.get("/auth/me", requireAuth, async (req: AuthRequest, res) => {
  try {
    const user: any = await User.findById(req.user!.id).populate("teamId", "name");

    res.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        employeeCode: user.employeeCode || "",
        team: user.teamId ? user.teamId.name : "",
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Could not load your profile" });
  }
});

// ================================
// ENTRY SHAPES
// ================================

// Everything the owner of an entry may see
function toMyLeave(leave: any) {
  return {
    _id: String(leave._id),
    leaveType: leave.leaveType,
    startDate: toDateString(leave.startDate),
    endDate: toDateString(leave.endDate),
    totalDays: leave.totalDays,
    hrOneStatus: leave.hrOneStatus,
    note: leave.note,
  };
}

// What coworkers may see: name, team, dates and status. No leave type, no note.
function toSharedLeave(leave: any) {
  return {
    _id: String(leave._id),
    employeeId: String(leave.employee._id),
    employeeName: leave.employee.name,
    team: leave.teamId ? leave.teamId.name : "",
    startDate: toDateString(leave.startDate),
    endDate: toDateString(leave.endDate),
    hrOneStatus: leave.hrOneStatus,
  };
}

// ================================
// SHARED CALENDAR DATA
// Everyone's leave that touches the date range ?from=YYYY-MM-DD&to=YYYY-MM-DD
// ================================

router.get("/leaves/shared", requireAuth, async (req, res) => {
  const from = req.query.from;
  const to = req.query.to;

  if (!isDateString(from) || !isDateString(to) || from > to) {
    return res.status(400).json({ message: "from and to must be dates (YYYY-MM-DD), from not after to" });
  }

  try {
    const leaves = await LeaveRequest.find({
      hrOneStatus: { $in: sharedStatuses },
      // A leave touches the range if it starts before the range ends and ends after the range starts.
      // "to" is made exclusive (next day) so a leave starting on the last day is included.
      startDate: { $lt: parseDateString(addDays(to, 1)) },
      endDate: { $gte: parseDateString(from) },
    })
      .select("employee teamId startDate endDate hrOneStatus")
      .populate("employee", "name active")
      .populate("teamId", "name")
      .sort({ startDate: 1 });

    const visibleLeaves = leaves.filter((leave: any) => leave.employee && leave.employee.active);

    res.json({ items: visibleLeaves.map(toSharedLeave) });
  } catch (error) {
    res.status(500).json({ message: "Could not load shared leave" });
  }
});

// ================================
// TEAMS (for the calendar team filter)
// ================================

router.get("/teams", requireAuth, async (req, res) => {
  try {
    const teams = await Team.find({ active: true }).select("name").sort({ name: 1 });
    res.json({ items: teams.map((team) => ({ _id: String(team._id), name: team.name })) });
  } catch (error) {
    res.status(500).json({ message: "Could not load teams" });
  }
});

// ================================
// MY LEAVE ENTRIES
// ================================

router.get("/leaves", requireAuth, async (req: AuthRequest, res) => {
  try {
    const leaves = await LeaveRequest.find({ employee: req.user!.id }).sort({ startDate: -1 });
    res.json({ items: leaves.map(toMyLeave) });
  } catch (error) {
    res.status(500).json({ message: "Could not load your leave entries" });
  }
});

// ================================
// ADD A LEAVE ENTRY
// The owner always comes from the login token, never from the request body.
// ================================

router.post("/leaves", requireAuth, async (req: AuthRequest, res) => {
  const { leaveType, startDate, endDate, hrOneStatus, note } = req.body;

  if (!leaveType || !startDate || !endDate) {
    return res.status(400).json({ message: "Leave type, start date and end date are required" });
  }

  if (!leaveTypes.includes(leaveType)) {
    return res.status(400).json({ message: "Invalid leave type" });
  }

  if (!isDateString(startDate) || !isDateString(endDate)) {
    return res.status(400).json({ message: "Dates must be valid (YYYY-MM-DD)" });
  }

  if (startDate > endDate) {
    return res.status(400).json({ message: "End date cannot be before start date" });
  }

  const status = hrOneStatus || "planned";

  if (!createStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  if (note && String(note).length > 300) {
    return res.status(400).json({ message: "Note must be 300 characters or fewer" });
  }

  try {
    const leave = await LeaveRequest.create({
      employee: req.user!.id,
      teamId: req.user!.teamId,
      leaveType,
      startDate: parseDateString(startDate),
      endDate: parseDateString(endDate),
      totalDays: countDays(startDate, endDate),
      hrOneStatus: status,
      note: note || "",
    });

    res.status(201).json({ request: toMyLeave(leave) });
  } catch (error) {
    res.status(400).json({ message: "Could not save leave entry" });
  }
});

// ================================
// UPDATE THE STATUS OF MY OWN ENTRY (also used to cancel)
// ================================

router.patch("/leaves/:id", requireAuth, async (req: AuthRequest, res) => {
  const { hrOneStatus } = req.body;

  if (!updateStatuses.includes(hrOneStatus)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  try {
    // Filtering by employee means nobody can change someone else's entry
    const leave = await LeaveRequest.findOne({ _id: req.params.id, employee: req.user!.id });

    if (!leave) {
      return res.status(404).json({ message: "Leave entry not found" });
    }

    if (leave.hrOneStatus === "cancelled") {
      return res.status(400).json({ message: "Cancelled entries cannot be updated" });
    }

    leave.hrOneStatus = hrOneStatus;
    await leave.save();

    res.json({ message: "Leave entry updated", request: toMyLeave(leave) });
  } catch (error) {
    res.status(400).json({ message: "Could not update leave entry" });
  }
});

export default router;
