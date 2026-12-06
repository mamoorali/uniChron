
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

    buildConflictGraph(courses)
    {
        // Add all courses as vertices
        for (let i = 0; i < courses.length; i++)
        {
            this.graph.addVertex(courses[i].id);
        }

        // Compare every pair of courses
        for (let i = 0; i < courses.length; i++)
        {
            for (let j = i + 1; j < courses.length; j++)
            {
                if (this.hasCommonStudents(courses[i], courses[j]))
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
