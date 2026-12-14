
class HashTable
{
    constructor(size)
    {
        this.size = size;
        this.table = new Array(size).fill(null);
    }

    emptyTable()
    {
        for (let i = 0; i < this.size; i++)
        {
            if (this.table[i] !== null)
            {
                return 0;
            }
        }

        return 1;
    }

    hashFunction(key)
    {
        return key % this.size;
    }

    insert(key, value)
    {
        let index = this.hashFunction(key);

        let p = {
            key: key,
            info: value,
            next: null
        };

        if (this.table[index] === null)
        {
            this.table[index] = p;
        }
        else
        {
            let q = this.table[index];

            while (q.next !== null)
            {
                if (q.key === key)
                {
                    q.info = value;
                    return;
                }

                q = q.next;
            }

            if (q.key === key)
            {
                q.info = value;
            }
            else
            {
                q.next = p;
            }
        }
    }

    search(key)
    {
        let index = this.hashFunction(key);

        let p = this.table[index];

        while (p !== null)
        {
            if (p.key === key)
            {
                return p.info;
            }

            p = p.next;
        }

        return -1;
    }

    deletion(key)
    {
        let index = this.hashFunction(key);

        let p = this.table[index];
        let q = null;

        while (p !== null && p.key !== key)
        {
            q = p;
            p = p.next;
        }

        if (p === null)
        {
            return -1;
        }
        else
        {
            if (q === null)
            {
                this.table[index] = p.next;
            }
            else
            {
                q.next = p.next;
            }

            let x = p.info;
            p = null;

            return x;
        }
    }

    display()
    {
        for (let i = 0; i < this.size; i++)
        {
            let p = this.table[i];

            console.log("Index", i);

            while (p !== null)
            {
                console.log(p.key, ":", p.info);
                p = p.next;
            }
        }
    }
}

export default HashTable;