
class GridNode
{
    constructor(day, slot)
    {
        this.day = day;
        this.slot = slot;

        this.course = null;
        this.room = null;
        this.instructor = null;

        this.right = null;
        this.down = null;
    }
}

class OrthogonalLinkedList
{
    constructor(days, slots)
    {
        this.days = days;
        this.slots = slots;

        this.head = null;

        this.createGrid();
    }

    createGrid()
    {
        let previousRow = [];

        for (let i = 0; i < this.days; i++)
        {
            let currentRowHead = null;
            let previousNode = null;

            for (let j = 0; j < this.slots; j++)
            {
                let newNode = new GridNode(i, j);

                if (currentRowHead === null)
                {
                    currentRowHead = newNode;
                }
                else
                {
                    previousNode.right = newNode;
                }

                if (i === 0 && j === 0)
                {
                    this.head = newNode;
                }

                if (i > 0)
                {
                    previousRow[j].down = newNode;
                }

                previousRow[j] = newNode;
                previousNode = newNode;
            }
        }
    }

    getNode(day, slot)
    {
        if (day < 0 || day >= this.days ||
            slot < 0 || slot >= this.slots)
        {
            return null;
        }

        let current = this.head;

        for (let i = 0; i < day; i++)
        {
            current = current.down;
        }

        for (let j = 0; j < slot; j++)
        {
            current = current.right;
        }

        return current;
    }

    assignClass(day, slot, course, room, instructor)
    {
        let current = this.getNode(day, slot);

        if (current === null)
        {
            return false;
        }

        if (current.course !== null)
        {
            return false;
        }

        current.course = course;
        current.room = room;
        current.instructor = instructor;

        return true;
    }

    removeClass(day, slot)
    {
        let current = this.getNode(day, slot);

        if (current === null)
        {
            return false;
        }

        current.course = null;
        current.room = null;
        current.instructor = null;

        return true;
    }

    display()
    {
        for (let i = 0; i < this.days; i++)
        {
            let current = this.getNode(i, 0);

            let result = "Day " + i + ": ";

            while (current !== null)
            {
                if (current.course === null)
                {
                    result += "[ Empty ] ";
                }
                else
                {
                    result += "[ " + current.course + " ] ";
                }

                current = current.right;
            }

            console.log(result);
        }
    }
}

export default OrthogonalLinkedList;
