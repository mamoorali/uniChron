const timeSlots = [
    { startTime: "8:30", endTime: "9:25" },
    { startTime: "9:30", endTime: "10:25" },
    { startTime: "10:30", endTime: "11:25" },
    { startTime: "11:30", endTime: "12:25" },
    { startTime: "12:30", endTime: "1:25" },
    { startTime: "1:30", endTime: "2:25" },
    { startTime: "2:30", endTime: "3:25" },
    { startTime: "3:30", endTime: "4:25" },
    { startTime: "4:30", endTime: "5:25" }
];

const sourceTimetables = [
    {
        section: "BSE-1A",
        sourceImage: "C:/Users/hp/Downloads/t1.jpeg",
        meetings: [
            { course: "ICT Lab", day: "Monday", startTime: "8:30", endTime: "11:25", teacher: "Dr. Sidra", room: "Lab 4-02" },
            { course: "CP", day: "Monday", startTime: "12:30", endTime: "2:25", teacher: "Dr. Joddat", room: "Room 3-04" },
            { course: "Application of ICT", day: "Monday", startTime: "2:30", endTime: "3:25", teacher: "Dr. Sidra", room: "Room 4-03" },
            { course: "Application of ICT", day: "Tuesday", startTime: "9:30", endTime: "11:25", teacher: "Dr. Sidra", room: "Room 3-04" },
            { course: "CP Lab", day: "Tuesday", startTime: "11:30", endTime: "1:25", teacher: "Dr. Joddat", room: "Lab 4-02" },
            { course: "AP Lab", day: "Wednesday", startTime: "10:30", endTime: "1:25", teacher: "Engr. Subas", room: "AP Lab" },
            { course: "Pakistan Studies", day: "Wednesday", startTime: "1:30", endTime: "3:25", teacher: "Munaza", room: "Room 3-04" },
            { course: "FE", day: "Thursday", startTime: "1:30", endTime: "2:25", teacher: "Ms. Zareen", room: "Room 3-04" },
            { course: "OHS", day: "Thursday", startTime: "2:30", endTime: "3:25", teacher: "Dr. Tehreem", room: "Room 3-04" },
            { course: "FE", day: "Friday", startTime: "8:30", endTime: "10:25", teacher: "Ms. Zareen", room: "Room 3-04" },
            { course: "Applied Physics", day: "Friday", startTime: "10:30", endTime: "12:25", teacher: "Engr. Mahrukh", room: "Room 4-03" }
        ]
    },
    {
        section: "BSE-1B",
        sourceImage: "C:/Users/hp/Downloads/t1.jpeg",
        meetings: [
            { course: "Application of ICT", day: "Monday", startTime: "12:30", endTime: "2:25", teacher: "Dr. Sidra", room: "Room 4-03" },
            { course: "CP", day: "Monday", startTime: "2:30", endTime: "4:25", teacher: "Engr. Salman", room: "Room 3-04" },
            { course: "CP", day: "Tuesday", startTime: "11:30", endTime: "12:25", teacher: "Engr. Salman", room: "Room 3-04" },
            { course: "Application of ICT", day: "Tuesday", startTime: "12:30", endTime: "1:25", teacher: "Dr. Sidra", room: "Room 3-04" },
            { course: "CP Lab", day: "Tuesday", startTime: "2:30", endTime: "4:25", teacher: "Engr. Salman", room: "Lab 4-02" },
            { course: "Pakistan Studies", day: "Wednesday", startTime: "11:30", endTime: "1:25", teacher: "Munaza Khalid", room: "Room 3-04" },
            { course: "AP Lab", day: "Wednesday", startTime: "1:30", endTime: "4:25", teacher: "Engr. Subas", room: "AP Lab Level - 1" },
            { course: "ICT Lab", day: "Thursday", startTime: "8:30", endTime: "11:25", teacher: "Dr. Sidra", room: "Lab 4-02" },
            { course: "OHS", day: "Thursday", startTime: "11:30", endTime: "12:25", teacher: "Ahmed Waleed", room: "Room 4-02" },
            { course: "FE", day: "Thursday", startTime: "12:30", endTime: "1:25", teacher: "Ms. Zareen", room: "Room 3-04" },
            { course: "Applied Physics", day: "Friday", startTime: "8:30", endTime: "10:25", teacher: "Engr. Mahrukh", room: "Room 4-03" },
            { course: "FE", day: "Friday", startTime: "10:30", endTime: "12:25", teacher: "Ms. Zareen", room: "Room 3-04" }
        ]
    },
    {
        section: "BSE-3A",
        sourceImage: "C:/Users/hp/Downloads/t2.jpeg",
        meetings: [
            { course: "DSA", day: "Monday", startTime: "8:30", endTime: "10:25", teacher: "Dr. Adeeel", room: "Room 4-18" },
            { course: "SRE", day: "Monday", startTime: "10:30", endTime: "11:25", teacher: "Dr. Awais", room: "Room 3-04" },
            { course: "DSA", day: "Tuesday", startTime: "8:30", endTime: "9:25", teacher: "Dr. Adeeel", room: "Room 4-18" },
            { course: "SRE", day: "Tuesday", startTime: "11:30", endTime: "1:25", teacher: "Dr. Awais", room: "Room 4-03" },
            { course: "P&S", day: "Tuesday", startTime: "1:30", endTime: "3:25", teacher: "Engr. Kamran", room: "Room 4-18" },
            { course: "CALD", day: "Tuesday", startTime: "3:30", endTime: "4:25", teacher: "Engr. Bilal", room: "Room 4-03" },
            { course: "Pakistan Studies", day: "Wednesday", startTime: "10:30", endTime: "12:25", teacher: "Nadia Shaheen", room: "Room 4-03" },
            { course: "Civics", day: "Wednesday", startTime: "2:30", endTime: "4:25", teacher: "Mehreen", room: "Room 4-19" },
            { course: "P&S", day: "Thursday", startTime: "8:30", endTime: "9:25", teacher: "Engr. Kamran", room: "Room 4-03" },
            { course: "CALD", day: "Thursday", startTime: "9:30", endTime: "10:25", teacher: "Engr. Bilal", room: "Room 4-03" },
            { course: "DSA Lab", day: "Thursday", startTime: "11:30", endTime: "2:25", teacher: "Engr. Aamir", room: "Lab 4-02" },
            { course: "CALD Lab", day: "Friday", startTime: "8:30", endTime: "12:25", teacher: "Engr. Aamir", room: "MP Lab" }
        ]
    },
    {
        section: "BSE-3B",
        sourceImage: "C:/Users/hp/Downloads/t2.jpeg",
        meetings: [
            { course: "DSA", day: "Monday", startTime: "8:30", endTime: "10:25", teacher: "Engr. Aleem", room: "Room 4-19" },
            { course: "DSA Lab", day: "Tuesday", startTime: "8:30", endTime: "11:25", teacher: "Engr. Aleem", room: "Lab 4-02" },
            { course: "P&S", day: "Tuesday", startTime: "12:30", endTime: "1:25", teacher: "Engr. Kamran", room: "Room 4-18" },
            { course: "CALD", day: "Tuesday", startTime: "2:30", endTime: "3:25", teacher: "Engr. Bilal", room: "Room 4-03" },
            { course: "SRE", day: "Wednesday", startTime: "9:30", endTime: "10:25", teacher: "Engr. Rafia", room: "Room 4-03" },
            { course: "Pakistan Studies", day: "Wednesday", startTime: "12:30", endTime: "2:25", teacher: "Nadia Shaheen", room: "Room 4-03" },
            { course: "SRE", day: "Thursday", startTime: "10:30", endTime: "12:25", teacher: "Engr. Rafia", room: "Room 4-03" },
            { course: "P&S", day: "Thursday", startTime: "12:30", endTime: "2:25", teacher: "Engr. Kamran", room: "Room 4-18" },
            { course: "CALD", day: "Thursday", startTime: "2:30", endTime: "4:25", teacher: "Engr. Bilal", room: "Room 4-03" },
            { course: "Civics", day: "Friday", startTime: "10:30", endTime: "12:25", teacher: "Mehreen", room: "Room 4-19" },
            { course: "CALD Lab", day: "Friday", startTime: "1:30", endTime: "4:25", teacher: "Engr. Aamir", room: "MP Lab" }
        ]
    },
    {
        section: "BSE-5B",
        sourceImage: "C:/Users/hp/Downloads/t4.jpeg",
        meetings: [
            { course: "VP Lab", day: "Monday", startTime: "8:30", endTime: "10:25", teacher: "Engr. Raheela", room: "Room 3-04" },
            { course: "Intro to P/W", day: "Monday", startTime: "10:30", endTime: "12:25", teacher: "Sobia", room: "Room 5-8" },
            { course: "VP Lab", day: "Tuesday", startTime: "8:30", endTime: "10:25", teacher: "Engr. Raheela", room: "Lab 4-01" },
            { course: "CCN Lab", day: "Wednesday", startTime: "8:30", endTime: "10:25", teacher: "Engr. Faisal", room: "DSP Lab" },
            { course: "FMSE", day: "Wednesday", startTime: "11:30", endTime: "12:25", teacher: "Engr. Rafia", room: "Room 4-18" },
            { course: "FMSE", day: "Thursday", startTime: "8:30", endTime: "10:25", teacher: "Engr. Rafia", room: "Room 4-18" },
            { course: "BPA", day: "Thursday", startTime: "12:30", endTime: "2:25", teacher: "Engr. Mahrukh", room: "Room 4-18" },
            { course: "CCN", day: "Thursday", startTime: "2:30", endTime: "4:25", teacher: "Engr. Faisal", room: "Room 4-19" },
            { course: "CCN", day: "Friday", startTime: "9:30", endTime: "10:25", teacher: "Engr. Faisal", room: "Room 4-19" },
            { course: "Sc Lab", day: "Friday", startTime: "2:30", endTime: "5:25", teacher: "Engr. Saad", room: "Lab 4-02" }
        ]
    },
    {
        section: "BSE-7A",
        sourceImage: "C:/Users/hp/Downloads/t4.jpeg",
        meetings: [
            { course: "SPM", day: "Monday", startTime: "10:30", endTime: "12:25", teacher: "Dr. Tamim", room: "Room 4-19" },
            { course: "Eng. Management", day: "Monday", startTime: "12:30", endTime: "2:25", teacher: "Dr. Baseer", room: "Room 4-18" },
            { course: "ML", day: "Monday", startTime: "3:30", endTime: "5:25", teacher: "Dr. Kashif", room: "Room 3-18" },
            { course: "SPM", day: "Tuesday", startTime: "10:30", endTime: "11:25", teacher: "Dr. Tamim", room: "Room 4-19" },
            { course: "IS", day: "Wednesday", startTime: "8:30", endTime: "10:25", teacher: "Dr. Nida", room: "Room 4-18" },
            { course: "Eng. Management", day: "Wednesday", startTime: "10:30", endTime: "11:25", teacher: "Dr. Baseer", room: "Room 4-19" },
            { course: "IS", day: "Thursday", startTime: "8:30", endTime: "9:25", teacher: "Dr. Nida", room: "Room 4-19" },
            { course: "NA", day: "Thursday", startTime: "9:30", endTime: "11:25", teacher: "Engr. Sadaf", room: "Room 3-04" },
            { course: "NA Lab", day: "Thursday", startTime: "11:30", endTime: "2:25", teacher: "Engr. Sadaf", room: "Lab 4-01" },
            { course: "ML Lab", day: "Friday", startTime: "8:30", endTime: "11:25", teacher: "Engr. Kamran", room: "Lab 4-01" }
        ]
    }
];

// Kept for the existing viewer's source-data status message. The supplied
// reference records are complete enough to display and seed the local store.
const unknowns = [];

export { timeSlots, sourceTimetables, unknowns };
