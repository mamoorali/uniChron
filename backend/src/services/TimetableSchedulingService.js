import Bitmask from "../dataStructures/Bitmask.js";
import Graph from "../dataStructures/Graph.js";
import TimetableValidator from "../dataStructures/TimetableValidator.js";

class TimetableSchedulingService
{
    constructor(timeSlots)
    {
        this.timeSlots = timeSlots;
        this.days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
        this.slotsPerDay = timeSlots.length;
        this.validator = new TimetableValidator(timeSlots);
    }

    getSlotIndex(time)
    {
        return this.validator.findTimeSlot(time);
    }

    createResourceMasks(savedTimetables, section)
    {
        let masks = new Map();

        for (let i = 0; i < savedTimetables.length; i++)
        {
            let timetable = savedTimetables[i];

            if (timetable.section === section)
            {
                continue;
            }

            for (let j = 0; j < timetable.meetings.length; j++)
            {
                let meeting = timetable.meetings[j];
                let start = this.getSlotIndex(meeting.startTime);
                let end = this.getSlotIndex(meeting.endTime);

                this.occupyRange(masks, "teacher:" + meeting.teacher, meeting.day, start, end);
                this.occupyRange(masks, "room:" + meeting.room, meeting.day, start, end);
            }
        }

        return masks;
    }

    getMask(masks, resource, day)
    {
        let key = resource + ":" + day;

        if (!masks.has(key))
        {
            masks.set(key, new Bitmask(this.slotsPerDay));
        }

        return masks.get(key);
    }

    occupyRange(masks, resource, day, start, end)
    {
        if (start < 0 || end < start)
        {
            return;
        }

        let mask = this.getMask(masks, resource, day);

        for (let slot = start; slot <= end; slot++)
        {
            mask.occupySlot(slot);
        }
    }

    isRangeFree(masks, resource, day, start, duration)
    {
        if (start + duration > this.slotsPerDay)
        {
            return false;
        }

        let mask = this.getMask(masks, resource, day);

        for (let slot = start; slot < start + duration; slot++)
        {
            if (mask.isOccupied(slot))
            {
                return false;
            }
        }

        return true;
    }

    validateCourse(course)
    {
        let requiredFields = ["course", "teacher", "room", "creditHours", "distribution"];

        for (let i = 0; i < requiredFields.length; i++)
        {
            if (course[requiredFields[i]] === undefined || course[requiredFields[i]] === null || course[requiredFields[i]] === "")
            {
                return "Every course needs " + requiredFields[i] + ".";
            }
        }

        if (!Number.isInteger(course.creditHours) || course.creditHours < 1)
        {
            return "Credit hours must be a positive whole number.";
        }

        let distributionTotal = 0;

        for (let i = 0; i < this.days.length; i++)
        {
            let hours = Number(course.distribution[this.days[i]] || 0);

            if (!Number.isInteger(hours) || hours < 0)
            {
                return "Daily distribution values must be whole numbers.";
            }

            distributionTotal += hours;
        }

        if (distributionTotal !== course.creditHours)
        {
            return course.course + " has " + distributionTotal +
                " distributed hours but requires " + course.creditHours + ".";
        }

        return null;
    }

    createRequirements(courses)
    {
        let requirements = [];
        let graph = new Graph();

        for (let courseIndex = 0; courseIndex < courses.length; courseIndex++)
        {
            let course = courses[courseIndex];

            for (let dayIndex = 0; dayIndex < this.days.length; dayIndex++)
            {
                let day = this.days[dayIndex];
                let duration = Number(course.distribution[day] || 0);

                if (duration > 0)
                {
                    let id = courseIndex + ":" + day;
                    let requirement = {
                        id: id,
                        day: day,
                        duration: duration,
                        course: course.course.trim(),
                        teacher: course.teacher.trim(),
                        room: course.room.trim(),
                        unavailableSlots: course.unavailableSlots || []
                    };

                    requirements.push(requirement);
                    graph.addVertex(id);
                }
            }
        }

        // Every requirement belongs to one section, so simultaneous placement
        // is never allowed. The graph records that scheduling relationship.
        for (let i = 0; i < requirements.length; i++)
        {
            for (let j = i + 1; j < requirements.length; j++)
            {
                graph.addEdge(requirements[i].id, requirements[j].id);
            }
        }

        return { requirements: requirements, conflictGraph: graph };
    }

    isUnavailable(requirement, day, start, duration)
    {
        for (let i = 0; i < requirement.unavailableSlots.length; i++)
        {
            let unavailable = requirement.unavailableSlots[i];

            if (unavailable.day !== day)
            {
                continue;
            }

            let slot = Number(unavailable.slot);

            if (slot >= start + 1 && slot <= start + duration)
            {
                return true;
            }
        }

        return false;
    }

    findCandidates(requirement, masks, section)
    {
        let candidates = [];

        for (let start = 0; start <= this.slotsPerDay - requirement.duration; start++)
        {
            if (this.isUnavailable(requirement, requirement.day, start, requirement.duration))
            {
                continue;
            }

            if (this.isRangeFree(masks, "teacher:" + requirement.teacher, requirement.day, start, requirement.duration) &&
                this.isRangeFree(masks, "room:" + requirement.room, requirement.day, start, requirement.duration) &&
                this.isRangeFree(masks, "section:" + section, requirement.day, start, requirement.duration))
            {
                candidates.push(start);
            }
        }

        return candidates;
    }

    occupyRequirement(masks, requirement, section, start)
    {
        let resources = [
            "teacher:" + requirement.teacher,
            "room:" + requirement.room,
            "section:" + section
        ];

        for (let i = 0; i < resources.length; i++)
        {
            this.occupyRange(masks, resources[i], requirement.day, start, start + requirement.duration - 1);
        }
    }

    cloneMasks(masks)
    {
        let clone = new Map();

        for (let entry of masks)
        {
            let copy = new Bitmask(this.slotsPerDay);
            copy.mask = entry[1].mask;
            clone.set(entry[0], copy);
        }

        return clone;
    }

    assignRequirements(requirements, masks, section, index, assigned)
    {
        if (index === requirements.length)
        {
            return assigned;
        }

        let requirement = requirements[index];
        let candidates = this.findCandidates(requirement, masks, section);

        for (let i = 0; i < candidates.length; i++)
        {
            let nextMasks = this.cloneMasks(masks);
            this.occupyRequirement(nextMasks, requirement, section, candidates[i]);
            let nextAssigned = assigned.concat([{ requirement: requirement, start: candidates[i] }]);
            let result = this.assignRequirements(requirements, nextMasks, section, index + 1, nextAssigned);

            if (result !== null)
            {
                return result;
            }
        }

        return null;
    }

    buildSchedule(section, courses, savedTimetables)
    {
        if (typeof section !== "string" || section.trim() === "")
        {
            return { success: false, message: "A section name is required.", conflicts: [] };
        }

        if (!Array.isArray(courses) || courses.length === 0)
        {
            return { success: false, message: "At least one course is required.", conflicts: [] };
        }

        for (let i = 0; i < courses.length; i++)
        {
            let error = this.validateCourse(courses[i]);

            if (error !== null)
            {
                return { success: false, message: error, conflicts: [] };
            }
        }

        let created = this.createRequirements(courses);
        let masks = this.createResourceMasks(savedTimetables, section.trim());
        let requirements = created.requirements.slice();

        // Most constrained (longest) sessions are attempted first, reducing
        // the backtracking search space while preserving requested days.
        requirements.sort(function(first, second) {
            return second.duration - first.duration;
        });

        let assigned = this.assignRequirements(requirements, masks, section.trim(), 0, []);

        if (assigned === null)
        {
            return {
                success: false,
                message: "No valid timetable can preserve the requested daily distribution.",
                conflicts: [],
                suggestion: "Try a different room, teacher, or daily distribution for the listed credit hours."
            };
        }

        let meetings = assigned.map((item) => ({
            course: item.requirement.course,
            teacher: item.requirement.teacher,
            room: item.requirement.room,
            day: item.requirement.day,
            startTime: this.timeSlots[item.start].startTime,
            endTime: this.timeSlots[item.start + item.requirement.duration - 1].endTime
        }));
        let candidate = { section: section.trim(), courses: courses, meetings: meetings };
        let conflicts = this.validator.validateCandidate(candidate, savedTimetables);

        if (conflicts.length > 0)
        {
            return {
                success: false,
                message: "The generated timetable conflicts with saved section timetables.",
                conflicts: conflicts
            };
        }

        return {
            success: true,
            method: "Constraint backtracking with global resource bitmasks",
            timetable: candidate,
            conflictGraphVertices: created.conflictGraph.vertices.length
        };
    }
}

export default TimetableSchedulingService;
