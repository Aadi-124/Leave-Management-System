export type Role = 'employee' | 'manager' | 'admin';
export interface User { _id: string; name: string; email: string; role: Role; department?: string; employeeCode?: string; }
export interface LeaveRequest { _id: string; employee?: { _id?: string; name: string; email?: string; department?: string }; leaveType: string; startDate: string; endDate: string; totalDays: number; status: string; reason?: string; }
export interface Balance { _id: string; leaveType: string; quota: number; used: number; reserved: number; }
