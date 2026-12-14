class Queue
{
    constructor()
    {
        this.frontptr = null;
        this.rearptr = null;
    }

    emptyQueue()
    {
        if (this.frontptr === null)
        {
            return 1;
        }
        else
        {
            return 0;
        }
    }

    enqueue(x)
    {
        let p = {
            info: x,
            next: null
        };

        if (this.frontptr === null)
        {
            this.frontptr = p;
            this.rearptr = p;
        }
        else
        {
            this.rearptr.next = p;
            this.rearptr = p;
        }
    }

    dequeue()
    {
        if (this.frontptr === null)
        {
            return -1;
        }
        else
        {
            let p = this.frontptr;

            this.frontptr = this.frontptr.next;

            if (this.frontptr === null)
            {
                this.rearptr = null;
            }

            let x = p.info;

            p = null;

            return x;
        }
    }

    front()
    {
        if (this.frontptr === null)
        {
            return -1;
        }
        else
        {
            return this.frontptr.info;
        }
    }

    display()
    {
        if (this.frontptr === null)
        {
            console.log("Queue is empty");
        }
        else
        {
            let p = this.frontptr;

            while (p !== null)
            {
                console.log(p.info);
                p = p.next;
            }
        }
    }
}

export default Queue;