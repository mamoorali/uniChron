
class WelshPowell
{
    constructor(graph)
    {
        this.graph = graph;
        this.vertices = graph.vertices;
        this.adjacencyList = graph.adjacencyList;
    }

    getDegree(index)
    {
        return this.adjacencyList[index].length;
    }

    sortByDegree()
    {
        let order = [];

        for (let i = 0; i < this.vertices.length; i++)
        {
            order.push(i);
        }

        // Bubble sort in descending degree order
        for (let i = 0; i < order.length - 1; i++)
        {
            for (let j = 0; j < order.length - i - 1; j++)
            {
                let degree1 = this.getDegree(order[j]);
                let degree2 = this.getDegree(order[j + 1]);

                if (degree1 < degree2)
                {
                    let temp = order[j];

                    order[j] = order[j + 1];
                    order[j + 1] = temp;
                }
            }
        }

        return order;
    }

    isSafe(vertexIndex, color, colors)
    {
        let neighbors = this.adjacencyList[vertexIndex];

        for (let i = 0; i < neighbors.length; i++)
        {
            let neighborIndex = this.graph.findVertex(neighbors[i]);

            if (colors[neighborIndex] === color)
            {
                return false;
            }
        }

        return true;
    }

    colorGraph()
    {
        let totalVertices = this.vertices.length;
        let colors = [];

        for (let i = 0; i < totalVertices; i++)
        {
            colors.push(-1);
        }

        let order = this.sortByDegree();
        let colorCount = 0;

        for (let i = 0; i < order.length; i++)
        {
            let vertexIndex = order[i];

            if (colors[vertexIndex] !== -1)
            {
                continue;
            }

            let color = colorCount;

            colors[vertexIndex] = color;

            // Try assigning this color to other non-adjacent vertices
            for (let j = i + 1; j < order.length; j++)
            {
                let nextVertex = order[j];

                if (colors[nextVertex] === -1)
                {
                    if (this.isSafe(nextVertex, color, colors))
                    {
                        colors[nextVertex] = color;
                    }
                }
            }

            colorCount++;
        }

        let assignments = [];

        for (let i = 0; i < totalVertices; i++)
        {
            assignments.push({
                course: this.vertices[i],
                slot: colors[i]
            });
        }

        return {
            assignments: assignments,
            totalColors: colorCount
        };
    }
}

export default WelshPowell;
