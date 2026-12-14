class TimetableValidator
{
    constructor(timeSlots)
    {
        this.timeSlots = timeSlots;
    }

    findTimeSlot(time)
    {
        for (let i = 0; i < this.timeSlots.length; i++)
        {
            if (this.timeSlots[i].startTime === time ||
                this.timeSlots[i].endTime === time)
            {
                return i;
            }
        }

        return -1;
    }

    getMeetingSlots(meeting)
    {
        let start = this.findTimeSlot(meeting.startTime);
        let end = this.findTimeSlot(meeting.endTime);

        return { start: start, end: end };
    }

    meetingsOverlap(meeting1, meeting2)
    {
        if (meeting1.day !== meeting2.day)
        {
            return false;
        }

        let first = this.getMeetingSlots(meeting1);
        let second = this.getMeetingSlots(meeting2);

        if (first.start === -1 || first.end === -1 ||
            second.start === -1 || second.end === -1)
        {
            return false;
        }

        return first.start <= second.end && second.start <= first.end;
    }

    addConflict(conflicts, type, timetable1, meeting1, timetable2, meeting2)
    {
        conflicts.push({
            type: type,
            first: {
                section: timetable1.section,
                course: meeting1.course,
                day: meeting1.day,
                startTime: meeting1.startTime,
                endTime: meeting1.endTime,
                teacher: meeting1.teacher,
                room: meeting1.room
            },
            second: {
                section: timetable2.section,
                course: meeting2.course,
                day: meeting2.day,
                startTime: meeting2.startTime,
                endTime: meeting2.endTime,
                teacher: meeting2.teacher,
                room: meeting2.room
            }
        });
    }

    validate(timetables)
    {
        let conflicts = [];

        for (let i = 0; i < timetables.length; i++)
        {
            for (let j = 0; j < timetables[i].meetings.length; j++)
            {
                for (let k = i; k < timetables.length; k++)
                {
                    let startMeeting = 0;

                    if (k === i)
                    {
                        startMeeting = j + 1;
                    }

                    for (let l = startMeeting;
                        l < timetables[k].meetings.length;
                        l++)
                    {
                        let meeting1 = timetables[i].meetings[j];
                        let meeting2 = timetables[k].meetings[l];

                        if (!this.meetingsOverlap(meeting1, meeting2))
                        {
                            continue;
                        }

                        if (timetables[i].section === timetables[k].section)
                        {
                            this.addConflict(
                                conflicts,
                                "Section overlap",
                                timetables[i],
                                meeting1,
                                timetables[k],
                                meeting2
                            );
                        }

                        if (meeting1.teacher === meeting2.teacher)
                        {
                            this.addConflict(
                                conflicts,
                                "Teacher overlap",
                                timetables[i],
                                meeting1,
                                timetables[k],
                                meeting2
                            );
                        }

                        if (meeting1.room === meeting2.room)
                        {
                            this.addConflict(
                                conflicts,
                                "Room overlap",
                                timetables[i],
                                meeting1,
                                timetables[k],
                                meeting2
                            );
                        }
                    }
                }
            }
        }

        return conflicts;
    }

    validateCandidate(candidate, savedTimetables)
    {
        let allTimetables = [];

        for (let i = 0; i < savedTimetables.length; i++)
        {
            if (savedTimetables[i].section !== candidate.section)
            {
                allTimetables.push(savedTimetables[i]);
            }
        }

        allTimetables.push(candidate);

        let conflicts = this.validate(allTimetables);

        return conflicts.filter(function(conflict)
        {
            return conflict.first.section === candidate.section ||
                conflict.second.section === candidate.section;
        });
    }
}

export default TimetableValidator;
