class Stack
{
    constructor(size)
    {
        this._top = -1;
        this._size = size;
        this._array = new Array(size);
    }

    isEmpty()
    {
        return this._top === -1;
    }

    isFull()
    {
        return this._top === this._size - 1;
    }

    push(element)
    {
        if (this.isFull())
        {
            throw new Error("Stack Overflow");
        }

        this._array[++this._top] = element;
    }

    pop()
    {
        if (this.isEmpty())
        {
            throw new Error("Stack Underflow");
        }

        return this._array[this._top--];
    }

    peek()
    {
        if (this.isEmpty())
        {
            throw new Error("Stack Underflow");
        }
        return this._array[this._top];
    }
}

export default Stack;