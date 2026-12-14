class List
{
    constructor()
    {
        this.listptr = null;
    }

    emptyList()
    {
        if (this.listptr === null)
        {
            return 1;
        }
        else
        {
            return 0;
        }
    }

    insertionAtStart(x)
    {
        let p = {
            info: x,
            prev: null,
            next: this.listptr
        };

        if (this.listptr !== null)
        {
            this.listptr.prev = p;
        }
        else
        {
            this.listptr = p;
            return;
        }

        this.listptr = p;
    }

    insertionAtMiddle(key, x)
    {
        if (this.listptr === null)
        {
            this.insertionAtStart(x);
        }
        else
        {
            let p;

            for (p = this.listptr; p !== null && p.info !== key; p = p.next)
            {
            }

            if (p === null)
            {
                this.insertionAtEnd(x);
            }
            else
            {
                let q = {
                    info: x,
                    next: p.next,
                    prev: p
                };

                if (p.next !== null)
                {
                    p.next.prev = q;
                }
                else
                {
                    q.next = null;
                }

                p.next = q;
            }
        }
    }

    insertionAtEnd(x)
    {
        if (this.listptr === null)
        {
            this.insertionAtStart(x);
        }
        else
        {
            let p = this.listptr;

            while (p.next !== null)
            {
                p = p.next;
            }

            let q = {
                info: x,
                next: null,
                prev: p
            };

            p.next = q;
        }
    }

    deletionAtStart()
    {
        if (this.listptr === null)
        {
            return -1;
        }
        else
        {
            let p = this.listptr;

            this.listptr = this.listptr.next;

            if (this.listptr !== null)
            {
                this.listptr.prev = null;
            }
            else
            {
                this.listptr = null;
            }

            let x = p.info;

            p = null;

            return x;
        }
    }

    deletionAtMiddle(key)
    {
        if (this.listptr === null)
        {
            return -1;
        }
        else
        {
            let p = this.listptr;

            while (p !== null && p.info !== key)
            {
                p = p.next;
            }

            if (p === null)
            {
                return -1;
            }
            else
            {
                if (p.prev === null)
                {
                    return this.deletionAtStart();
                }
                else
                {
                    p.prev.next = p.next;

                    if (p.next !== null)
                    {
                        p.next.prev = p.prev;
                    }
                    else
                    {
                        p.prev.next = null;
                    }

                    let x = p.info;

                    p = null;

                    return x;
                }
            }
        }
    }

    deletionAtEnd()
    {
        if (this.listptr === null)
        {
            return -1;
        }
        else
        {
            let p = this.listptr;

            while (p.next !== null)
            {
                p = p.next;
            }

            if (p.prev === null)
            {
                return this.deletionAtStart();
            }
            else
            {
                p.prev.next = null;

                let x = p.info;

                p = null;

                return x;
            }
        }
    }
}

export default List;