import ConflictDetection from "./ConflictDetection.js";
import OrthogonalLinkedList from "./OrthogonalLinkedList.js";
import WelshPowell from "./algorithms/WelshPowell.js";
import BackTracking from "./algorithms/BackTracking.js";

class SchedulingEngine
{
    constructor(days, slotsPerDay)
    {
        this.days = days;
        this.slotsPerDay = slotsPerDay;
        this.timeSlots = this.createTimeSlots();
    }

    createTimeSlots()
    {
        let timeSlots = [];

        for (let i = 0; i < this.days.length; i++)
        {
            for (let j = 1; j <= this.slotsPerDay; j++)
            {
                timeSlots.push({
                    day: this.days[i],
                    slot: j
                });
            }
        }

        return timeSlots;
    }

    findCourse(courses, courseId)
    {
        for (let i = 0; i < courses.length; i++)
        {
            if (courses[i].id === courseId)
            {
                return courses[i];
            }
        }

        return null;
    }

    isCourseAllowedAtTimeSlot(
        courses,
        teacherCommitments,
        courseId,
        timeSlotIndex
    )
    {
        let course = this.findCourse(courses, courseId);
        let timeSlot = this.timeSlots[timeSlotIndex];

        if (course === null || timeSlot === undefined)
        {
            return false;
        }

        // A course without a confirmed teacher cannot be validated yet.
        if (course.teacherId === null || course.teacherId === undefined)
        {
            return false;
        }

        let conflictDetection = new ConflictDetection();

        return conflictDetection.isTeacherAvailable(
            course.teacherId,
            timeSlot.day,
            timeSlot.slot,
            teacherCommitments
        );
    }

    createDetailedAssignments(assignments)
    {
        let detailedAssignments = [];

        for (let i = 0; i < assignments.length; i++)
        {
            let timeSlot = this.timeSlots[assignments[i].slot];

            if (timeSlot === undefined)
            {
                return null;
            }

            detailedAssignments.push({
                course: assignments[i].course,
                day: timeSlot.day,
                slot: timeSlot.slot
            });
        }

        return detailedAssignments;
    }

    findDayIndex(day)
    {
        for (let i = 0; i < this.days.length; i++)
        {
            if (this.days[i] === day)
            {
                return i;
            }
        }

        return -1;
    }

    createTimetable(assignments, courses)
    {
        let timetable = new OrthogonalLinkedList(
            this.days.length,
            this.slotsPerDay
        );

        for (let i = 0; i < assignments.length; i++)
        {
            let dayIndex = this.findDayIndex(assignments[i].day);
            let slotIndex = assignments[i].slot - 1;
            let course = this.findCourse(courses, assignments[i].course);

            if (dayIndex === -1 || course === null)
            {
                return null;
            }

            // Room data is not available yet, so it remains null. The
            // confirmed teacher ID is stored as the timetable instructor.
            if (!timetable.assignClass(
                dayIndex,
                slotIndex,
                assignments[i].course,
                null,
                course.teacherId
            ))
            {
                return null;
            }
        }

        return timetable;
    }

    createScheduleResult(method, assignments, courses)
    {
        let detailedAssignments = this.createDetailedAssignments(assignments);

        if (detailedAssignments === null)
        {
            return null;
        }

        let timetable = this.createTimetable(detailedAssignments, courses);
        let timetableMessage = null;

        if (timetable === null)
        {
            timetableMessage =
                "A single timetable grid needs room allocation data for " +
                "parallel classes.";
        }

        return {
            success: true,
            method: method,
            assignments: detailedAssignments,
            timetable: timetable,
            timetableMessage: timetableMessage
        };
    }

    areTeacherCommitmentsSatisfied(
        assignments,
        courses,
        teacherCommitments
    )
    {
        for (let i = 0; i < assignments.length; i++)
        {
            let course = this.findCourse(courses, assignments[i].course);
            let timeSlot = this.timeSlots[assignments[i].slot];

            if (course === null || timeSlot === undefined)
            {
                return false;
            }

            if (!this.isCourseAllowedAtTimeSlot(
                courses,
                teacherCommitments,
                course.id,
                assignments[i].slot
            ))
            {
                return false;
            }
        }

        return true;
    }

    areConflictAssignmentsValid(assignments, graph)
    {
        for (let i = 0; i < assignments.length; i++)
        {
            let neighbors = graph.getNeighbors(assignments[i].course);

            for (let j = 0; j < neighbors.length; j++)
            {
                for (let k = 0; k < assignments.length; k++)
                {
                    if (assignments[k].course === neighbors[j] &&
                        assignments[k].slot === assignments[i].slot)
                    {
                        return false;
                    }
                }
            }
        }

        return true;
    }

    isScheduleValid(assignments, courses, teacherCommitments, graph)
    {
        if (assignments === null || assignments.length !== courses.length)
        {
            return false;
        }

        if (!this.areTeacherCommitmentsSatisfied(
            assignments,
            courses,
            teacherCommitments
        ))
        {
            return false;
        }

        return this.areConflictAssignmentsValid(assignments, graph);
    }

    buildSchedule(courses, teacherCommitments)
    {
        if (!Array.isArray(teacherCommitments))
        {
            throw new Error("Teacher commitments must be an array.");
        }

        let conflictDetection = new ConflictDetection();
        let graph = conflictDetection.buildConflictGraph(courses);
        let welshPowell = new WelshPowell(graph);
        let greedyResult = welshPowell.colorGraph();
        let greedyAssignments = greedyResult.assignments;

        if (greedyResult.totalColors <= this.timeSlots.length &&
            this.isScheduleValid(
                greedyAssignments,
                courses,
                teacherCommitments,
                graph
            ))
        {
            return this.createScheduleResult(
                "Welsh-Powell",
                greedyAssignments,
                courses
            );
        }

        // Welsh-Powell could not satisfy every constraint. Try all valid
        // slot combinations while still respecting graph and teacher rules.
        let backtracking = new BackTracking(
            graph,
            this.timeSlots.length,
            this.isCourseAllowedAtTimeSlot.bind(
                this,
                courses,
                teacherCommitments
            )
        );
        let backtrackingAssignments = backtracking.solve();

        if (this.isScheduleValid(
            backtrackingAssignments,
            courses,
            teacherCommitments,
            graph
        ))
        {
            return this.createScheduleResult(
                "Backtracking",
                backtrackingAssignments,
                courses
            );
        }

        return {
            success: false,
            method: null,
            assignments: [],
            message: "No valid schedule exists for the supplied constraints."
        };
    }
}

export default SchedulingEngine;
