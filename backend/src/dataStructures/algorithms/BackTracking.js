
class BackTracking
{
    constructor(graph, totalSlots, isSlotAllowed)
    {
        this.graph = graph;
        this.totalSlots = totalSlots;

        // This optional function allows the scheduler to apply constraints
        // such as a teacher's existing timetable.
        this.isSlotAllowed = isSlotAllowed;

        this.vertices = graph.vertices;
        this.adjacencyList = graph.adjacencyList;

        this.colors = [];
    }

    isSafe(vertexIndex, slot)
    {
        if (this.isSlotAllowed !== undefined &&
            !this.isSlotAllowed(this.vertices[vertexIndex], slot))
        {
            return false;
        }

        let neighbors = this.adjacencyList[vertexIndex];

        for (let i = 0; i < neighbors.length; i++)
        {
            let neighborIndex = this.graph.findVertex(neighbors[i]);

            if (this.colors[neighborIndex] === slot)
            {
                return false;
            }
        }

        return true;
    }

    solve()
    {
        let totalVertices = this.vertices.length;

        this.colors = [];

        for (let i = 0; i < totalVertices; i++)
        {
            this.colors.push(-1);
        }

        let success = this.assignSlot(0);

        if (!success)
        {
            return null;
        }

        let assignments = [];

        for (let i = 0; i < totalVertices; i++)
        {
            assignments.push({
                course: this.vertices[i],
                slot: this.colors[i]
            });
        }

        return assignments;
    }

    assignSlot(vertexIndex)
    {
        // All courses have been assigned
        if (vertexIndex === this.vertices.length)
        {
            return true;
        }

        // Try every available time slot
        for (let slot = 0; slot < this.totalSlots; slot++)
        {
            if (this.isSafe(vertexIndex, slot))
            {
                this.colors[vertexIndex] = slot;

                if (this.assignSlot(vertexIndex + 1))
                {
                    return true;
                }

                // Undo assignment and try another slot
                this.colors[vertexIndex] = -1;
            }
        }

        return false;
    }
}

export default BackTracking;
