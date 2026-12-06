
class Bitmask
{
    constructor(totalSlots)
    {
        this.totalSlots = totalSlots;
        this.mask = 0n;
    }

    isValidSlot(slot)
    {
        return slot >= 0 && slot < this.totalSlots;
    }

    occupySlot(slot)
    {
        if (!this.isValidSlot(slot))
        {
            return false;
        }

        let bit = 1n << BigInt(slot);

        this.mask = this.mask | bit;

        return true;
    }

    freeSlot(slot)
    {
        if (!this.isValidSlot(slot))
        {
            return false;
        }

        let bit = 1n << BigInt(slot);

        this.mask = this.mask & ~bit;

        return true;
    }

    isOccupied(slot)
    {
        if (!this.isValidSlot(slot))
        {
            return false;
        }

        let bit = 1n << BigInt(slot);

        return (this.mask & bit) !== 0n;
    }

    isFree(slot)
    {
        if (!this.isValidSlot(slot))
        {
            return false;
        }

        return !this.isOccupied(slot);
    }

    findFirstFreeSlot()
    {
        for (let i = 0; i < this.totalSlots; i++)
        {
            if (this.isFree(i))
            {
                return i;
            }
        }

        return -1;
    }

    display()
    {
        for (let i = 0; i < this.totalSlots; i++)
        {
            console.log(
                "Slot " + i + ": " +
                (this.isOccupied(i) ? "Occupied" : "Free")
            );
        }
    }
}

export default Bitmask;
