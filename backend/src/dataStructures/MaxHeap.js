
class MaxHeap
{
    constructor()
    {
        this.heap = [];
        this.size = 0;
    }

    parent(i)
    {
        return Math.floor((i - 1) / 2);
    }

    leftChild(i)
    {
        return (2 * i) + 1;
    }

    rightChild(i)
    {
        return (2 * i) + 2;
    }

    swap(i, j)
    {
        let temp = this.heap[i];

        this.heap[i] = this.heap[j];
        this.heap[j] = temp;
    }

    emptyHeap()
    {
        if (this.size === 0)
        {
            return 1;
        }
        else
        {
            return 0;
        }
    }

    heapifyUp(i)
    {
        while (i > 0 && this.heap[this.parent(i)] < this.heap[i])
        {
            this.swap(i, this.parent(i));

            i = this.parent(i);
        }
    }

    heapifyDown(i)
    {
        let largest = i;

        let left = this.leftChild(i);
        let right = this.rightChild(i);

        if (left < this.size && this.heap[left] > this.heap[largest])
        {
            largest = left;
        }

        if (right < this.size && this.heap[right] > this.heap[largest])
        {
            largest = right;
        }

        if (largest !== i)
        {
            this.swap(i, largest);

            this.heapifyDown(largest);
        }
    }

    insert(x)
    {
        this.heap[this.size] = x;

        this.size++;

        this.heapifyUp(this.size - 1);
    }

    extractMax()
    {
        if (this.emptyHeap())
        {
            return -1;
        }
        else
        {
            let x = this.heap[0];

            this.heap[0] = this.heap[this.size - 1];

            this.heap.pop();

            this.size--;

            if (this.size > 0)
            {
                this.heapifyDown(0);
            }

            return x;
        }
    }

    display()
    {
        if (this.emptyHeap())
        {
            console.log("Heap is empty");
        }
        else
        {
            for (let i = 0; i < this.size; i++)
            {
                console.log(this.heap[i]);
            }
        }
    }
}

export default MaxHeap;