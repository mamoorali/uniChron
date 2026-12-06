
class AVLNode
{
    constructor(key, room)
    {
        this.key = key;
        this.rooms = [room];

        this.left = null;
        this.right = null;

        this.height = 1;
    }
}

class AVLTree
{
    constructor()
    {
        this.root = null;
    }

    height(node)
    {
        if (node === null)
        {
            return 0;
        }

        return node.height;
    }

    getBalance(node)
    {
        if (node === null)
        {
            return 0;
        }

        return this.height(node.left) - this.height(node.right);
    }

    updateHeight(node)
    {
        node.height = 1 + Math.max(
            this.height(node.left),
            this.height(node.right)
        );
    }

    rightRotate(y)
    {
        let x = y.left;
        let temp = x.right;

        x.right = y;
        y.left = temp;

        this.updateHeight(y);
        this.updateHeight(x);

        return x;
    }

    leftRotate(x)
    {
        let y = x.right;
        let temp = y.left;

        y.left = x;
        x.right = temp;

        this.updateHeight(x);
        this.updateHeight(y);

        return y;
    }

    insert(key, room)
    {
        this.root = this.insertNode(this.root, key, room);
    }

    insertNode(node, key, room)
    {
        if (node === null)
        {
            return new AVLNode(key, room);
        }

        if (key < node.key)
        {
            node.left = this.insertNode(node.left, key, room);
        }
        else if (key > node.key)
        {
            node.right = this.insertNode(node.right, key, room);
        }
        else
        {
            node.rooms.push(room);
            return node;
        }

        this.updateHeight(node);

        let balance = this.getBalance(node);

        if (balance > 1 && key < node.left.key)
        {
            return this.rightRotate(node);
        }

        if (balance < -1 && key > node.right.key)
        {
            return this.leftRotate(node);
        }

        if (balance > 1 && key > node.left.key)
        {
            node.left = this.leftRotate(node.left);
            return this.rightRotate(node);
        }

        if (balance < -1 && key < node.right.key)
        {
            node.right = this.rightRotate(node.right);
            return this.leftRotate(node);
        }

        return node;
    }

    findBestFit(requiredCapacity)
    {
        let current = this.root;
        let bestFit = null;

        while (current !== null)
        {
            if (current.key >= requiredCapacity)
            {
                bestFit = current;
                current = current.left;
            }
            else
            {
                current = current.right;
            }
        }

        if (bestFit === null)
        {
            return null;
        }

        return bestFit.rooms;
    }
}

export default AVLTree;
