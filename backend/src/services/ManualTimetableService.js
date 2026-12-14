import TimetableValidator from "../dataStructures/TimetableValidator.js";

class ManualTimetableService
{
    constructor(timeSlots)
    {
        this.timeSlots = timeSlots;
        this.validator = new TimetableValidator(timeSlots);
        this.days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    }

    getDuration(meeting)
    {
        let start = this.validator.findTimeSlot(meeting.startTime);
        let end = this.validator.findTimeSlot(meeting.endTime);

        if (start < 0 || end < start)
        {
            return -1;
        }

        return end - start + 1;
    }

    validateCourseDistribution(timetable)
    {
        if (!Array.isArray(timetable.courses) || timetable.courses.length === 0)
        {
            return null;
        }

        for (let i = 0; i < timetable.courses.length; i++)
        {
            let course = timetable.courses[i];
            let actual = { Monday: 0, Tuesday: 0, Wednesday: 0, Thursday: 0, Friday: 0 };

            for (let j = 0; j < timetable.meetings.length; j++)
            {
                let meeting = timetable.meetings[j];

                if (meeting.course === course.course)
                {
                    let duration = this.getDuration(meeting);

                    if (duration < 1)
                    {
                        return "A meeting has an invalid time range.";
                    }

                    actual[meeting.day] += duration;
                }
            }

            for (let dayIndex = 0; dayIndex < this.days.length; dayIndex++)
            {
                let day = this.days[dayIndex];

                if (actual[day] !== Number(course.distribution[day] || 0))
                {
                    return course.course + " would no longer match its requested " + day + " distribution.";
                }
            }
        }

        return null;
    }

    updateMeeting(section, meetingId, changes, savedTimetables)
    {
        let source = null;

        for (let i = 0; i < savedTimetables.length; i++)
        {
            if (savedTimetables[i].section === section)
            {
                source = savedTimetables[i];
                break;
            }
        }

        if (source === null)
        {
            return { success: false, status: 404, message: "Section timetable was not found." };
        }

        let candidate = structuredClone(source);
        let meeting = candidate.meetings.find(function(item) { return item.id === Number(meetingId); });

        if (meeting === undefined)
        {
            return { success: false, status: 404, message: "Meeting was not found." };
        }

        let originalDuration = this.getDuration(meeting);

        let allowedFields = ["day", "startTime", "endTime", "teacher", "room"];

        for (let i = 0; i < allowedFields.length; i++)
        {
            let field = allowedFields[i];

            if (changes[field] !== undefined)
            {
                meeting[field] = changes[field];
            }
        }

        if (changes.startTime !== undefined && changes.endTime === undefined)
        {
            let startIndex = this.validator.findTimeSlot(meeting.startTime);

            if (startIndex >= 0 && originalDuration > 0 &&
                startIndex + originalDuration <= this.timeSlots.length)
            {
                meeting.endTime = this.timeSlots[
                    startIndex + originalDuration - 1
                ].endTime;
            }
        }

        if (this.days.indexOf(meeting.day) === -1 ||
            typeof meeting.teacher !== "string" || meeting.teacher.trim() === "" ||
            typeof meeting.room !== "string" || meeting.room.trim() === "")
        {
            return { success: false, status: 400, message: "Day, teacher, and room must be valid." };
        }

        let start = this.validator.findTimeSlot(meeting.startTime);
        let end = this.validator.findTimeSlot(meeting.endTime);

        if (start < 0 || end < start)
        {
            return { success: false, status: 400, message: "Meeting times must use valid timetable slots." };
        }

        let distributionError = this.validateCourseDistribution(candidate);

        if (distributionError !== null)
        {
            return { success: false, status: 422, message: distributionError };
        }

        let conflicts = this.validator.validateCandidate(candidate, savedTimetables);

        if (conflicts.length > 0)
        {
            return {
                success: false,
                status: 422,
                message: "The requested change creates a global timetable conflict.",
                conflicts: conflicts
            };
        }

        return { success: true, timetable: candidate };
    }
}

export default ManualTimetableService;
