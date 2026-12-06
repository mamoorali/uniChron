
class Graph
{
    constructor()
    {
        this.vertices = [];
        this.adjacencyList = [];
    }

    addVertex(vertex)
    {
        if (this.findVertex(vertex) !== -1)
        {
            return;
        }

        this.vertices.push(vertex);
        this.adjacencyList.push([]);
    }

    findVertex(vertex)
    {
        for (let i = 0; i < this.vertices.length; i++)
        {
            if (this.vertices[i] === vertex)
            {
                return i;
            }
        }

        return -1;
    }

    addEdge(vertex1, vertex2)
    {
        let index1 = this.findVertex(vertex1);
        let index2 = this.findVertex(vertex2);

        if (index1 === -1 || index2 === -1)
        {
            return false;
        }

        if (index1 === index2)
        {
            return false;
        }

        if (!this.hasEdge(vertex1, vertex2))
        {
            this.adjacencyList[index1].push(vertex2);
            this.adjacencyList[index2].push(vertex1);
        }

        return true;
    }

    hasEdge(vertex1, vertex2)
    {
        let index = this.findVertex(vertex1);

        if (index === -1)
        {
            return false;
        }

        for (let i = 0; i < this.adjacencyList[index].length; i++)
        {
            if (this.adjacencyList[index][i] === vertex2)
            {
                return true;
            }
        }

        return false;
    }

    getNeighbors(vertex)
    {
        let index = this.findVertex(vertex);

        if (index === -1)
        {
            return [];
        }

        return this.adjacencyList[index];
    }

    display()
    {
        for (let i = 0; i < this.vertices.length; i++)
        {
            let result = this.vertices[i] + " -> ";

            for (let j = 0; j < this.adjacencyList[i].length; j++)
            {
                result += this.adjacencyList[i][j] + " ";
            }

            console.log(result);
        }
    }
}

export default Graph;
