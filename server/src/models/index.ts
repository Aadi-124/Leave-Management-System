
import mongoose, { Schema } from "mongoose";

// ================================
// USER MODEL
// ================================

const UserSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    passwordHash: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: ["employee", "manager", "admin"],
      default: "employee",
    },

    department: {
      type: String,
      default: "",
    },

    employeeCode: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },

    // Team to which the employee belongs
    teamId: {
      type: Schema.Types.ObjectId,
      ref: "Team",
      default: null,
    },

    // Optional reporting manager
    manager: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);


// ================================
// TEAM MODEL
// ================================

const TeamSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    department: {
      type: String,
      default: "",
    },

    managerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);


// ================================
// LEAVE ENTRY MODEL
// ================================

const LeaveRequestSchema = new Schema(
  {
    // Employee who created this entry
    employee: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Team is stored so team leave queries are straightforward
    teamId: {
      type: Schema.Types.ObjectId,
      ref: "Team",
      default: null,
    },

    leaveType: {
      type: String,
      enum: ["casual", "sick", "earned", "unpaid", "other"],
      required: true,
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    totalDays: {
      type: Number,
      default: 1,
      min: 1,
    },

    // Employee-reported HROne status
    hrOneStatus: {
      type: String,
      enum: [
        "planned",
        "in_progress",
        "approved",
        "rejected",
        "cancelled",
      ],
      default: "planned",
    },

    // Optional team-facing note
    note: {
      type: String,
      default: "",
      maxlength: 300,
    },
  },
  { timestamps: true }
);


// Validate leave dates
LeaveRequestSchema.pre("validate", function () {
  if (this.startDate && this.endDate && this.startDate > this.endDate) {
    this.invalidate("endDate", "End date cannot be before start date");
  }
});


// ================================
// HOLIDAY MODEL
// ================================

const HolidaySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    date: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);


// ================================
// LEGACY MODELS
// Keep temporarily if existing controllers
// still import these models.
// ================================

const BalanceSchema = new Schema({
  employee: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  year: {
    type: Number,
    required: true,
  },

  leaveType: {
    type: String,
    required: true,
  },

  totalLeaves: {
    type: Number,
    required: true,
  },

  usedLeaves: {
    type: Number,
    default: 0,
  },
});

const PolicySchema = new Schema({
  casualLeaves: { type: Number, default: 12 },
  sickLeaves: { type: Number, default: 8 },
  earnedLeaves: { type: Number, default: 15 },
  weeklyOffDays: { type: [Number], default: [0, 6] },
});


// ================================
// EXPORT MODELS
// ================================

export const User = mongoose.model("User", UserSchema);

export const Team = mongoose.model("Team", TeamSchema);

export const LeaveRequest = mongoose.model(
  "LeaveRequest",
  LeaveRequestSchema
);

export const Holiday = mongoose.model("Holiday", HolidaySchema);

// Temporary legacy exports
export const LeaveBalance = mongoose.model("LeaveBalance", BalanceSchema);
export const CompanyPolicy = mongoose.model("CompanyPolicy", PolicySchema);
