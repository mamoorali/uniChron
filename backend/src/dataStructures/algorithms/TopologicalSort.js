
class TopologicalSort
{
    constructor()
    {
        this.vertices = [];
        this.adjacencyList = [];
    }

    addVertex(course)
    {
        if (this.findVertex(course) !== -1)
        {
            return;
        }

        this.vertices.push(course);
        this.adjacencyList.push([]);
    }

    findVertex(course)
    {
        for (let i = 0; i < this.vertices.length; i++)
        {
            if (this.vertices[i] === course)
            {
                return i;
            }
        }

        return -1;
    }

    // Edge direction: prerequisite -> course
    addEdge(prerequisite, course)
    {
        let index1 = this.findVertex(prerequisite);
        let index2 = this.findVertex(course);

        if (index1 === -1 || index2 === -1)
        {
            return false;
        }

        for (let i = 0; i < this.adjacencyList[index1].length; i++)
        {
            if (this.adjacencyList[index1][i] === course)
            {
                return false;
            }
        }

        this.adjacencyList[index1].push(course);

        return true;
    }

    topologicalSort()
    {
        let indegree = [];

        for (let i = 0; i < this.vertices.length; i++)
        {
            indegree.push(0);
        }

        // Calculate indegree of every vertex
        for (let i = 0; i < this.vertices.length; i++)
        {
            for (let j = 0; j < this.adjacencyList[i].length; j++)
            {
                let neighborIndex = this.findVertex(
                    this.adjacencyList[i][j]
                );

                indegree[neighborIndex]++;
            }
        }

        // Queue containing vertices with indegree 0
        let queue = [];

        for (let i = 0; i < this.vertices.length; i++)
        {
            if (indegree[i] === 0)
            {
                queue.push(i);
            }
        }

        let front = 0;
        let result = [];

        while (front < queue.length)
        {
            let currentIndex = queue[front];

            front++;

            result.push(this.vertices[currentIndex]);

            for (
                let i = 0;
                i < this.adjacencyList[currentIndex].length;
                i++
            )
            {
                let neighborIndex = this.findVertex(
                    this.adjacencyList[currentIndex][i]
                );

                indegree[neighborIndex]--;

                if (indegree[neighborIndex] === 0)
                {
                    queue.push(neighborIndex);
                }
            }
        }

        if (result.length !== this.vertices.length)
        {
            return {
                hasCycle: true,
                order: []
            };
        }

        return {
            hasCycle: false,
            order: result
        };
    }
}

export default TopologicalSort;
