
import Graph from "./Graph.js";

class ConflictDetection
{
    constructor()
    {
        this.graph = new Graph();
    }

    hasCommonStudents(course1, course2)
    {
        for (let i = 0; i < course1.students.length; i++)
        {
            for (let j = 0; j < course2.students.length; j++)
            {
                if (course1.students[i] === course2.students[j])
                {
                    return true;
                }
            }
        }

        return false;
    }

    hasSameTeacher(course1, course2)
    {
        if (course1.teacherId === null ||
            course1.teacherId === undefined ||
            course2.teacherId === null ||
            course2.teacherId === undefined)
        {
            return false;
        }

        return course1.teacherId === course2.teacherId;
    }

    isValidCourse(course)
    {
        if (course === null || course === undefined)
        {
            return false;
        }

        if (course.id === null || course.id === undefined)
        {
            return false;
        }

        return Array.isArray(course.students);
    }

    coursesConflict(course1, course2)
    {
        if (this.hasCommonStudents(course1, course2))
        {
            return true;
        }

        if (this.hasSameTeacher(course1, course2))
        {
            return true;
        }

        return false;
    }

    isTeacherAvailable(teacherId, day, slot, teacherCommitments)
    {
        if (teacherId === null || teacherId === undefined)
        {
            return false;
        }

        for (let i = 0; i < teacherCommitments.length; i++)
        {
            let commitment = teacherCommitments[i];

            if (commitment.teacherId === teacherId &&
                commitment.day === day &&
                commitment.slot === slot)
            {
                return false;
            }
        }

        return true;
    }

    buildConflictGraph(courses)
    {
        if (!Array.isArray(courses))
        {
            throw new Error("Courses must be an array.");
        }

        // Start with a new graph so previous scheduling runs do not remain.
        this.graph = new Graph();

        // Add all courses as vertices
        for (let i = 0; i < courses.length; i++)
        {
            if (!this.isValidCourse(courses[i]))
            {
                throw new Error(
                    "Each course needs an id and a students array."
                );
            }

            this.graph.addVertex(courses[i].id);
        }

        // Compare every pair of courses
        for (let i = 0; i < courses.length; i++)
        {
            for (let j = i + 1; j < courses.length; j++)
            {
                // An edge means these two courses cannot share a time slot.
                // This is caused by either a common student or teacher.
                if (this.coursesConflict(courses[i], courses[j]))
                {
                    this.graph.addEdge(
                        courses[i].id,
                        courses[j].id
                    );
                }
            }
        }

        return this.graph;
    }
}

export default ConflictDetection;
