// Fictional demonstration data only.
// Replace this file's data after real university information is confirmed.

let mockCourses = [
    {
        id: "CS-101-A",
        courseName: "Programming Fundamentals",
        section: "A",
        teacherId: "T-001",
        students: ["S-001", "S-002"]
    },
    {
        id: "MTH-101-A",
        courseName: "Calculus I",
        section: "A",
        teacherId: "T-002",
        students: ["S-001", "S-003"]
    },
    {
        id: "CS-102-B",
        courseName: "Object-Oriented Programming",
        section: "B",
        teacherId: "T-001",
        students: ["S-004", "S-005"]
    },
    {
        id: "PHY-101-A",
        courseName: "Applied Physics",
        section: "A",
        teacherId: "T-003",
        students: ["S-006", "S-007"]
    }
];

// A commitment represents a teacher already occupied at one day and slot.
let mockTeacherCommitments = [
    {
        teacherId: "T-001",
        day: "Monday",
        slot: 1
    },
    {
        teacherId: "T-002",
        day: "Tuesday",
        slot: 2
    }
];

let mockDays = ["Monday", "Tuesday"];
let mockSlotsPerDay = 2;

export {
    mockCourses,
    mockTeacherCommitments,
    mockDays,
    mockSlotsPerDay
};
