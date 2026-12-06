
class MergeSortedLists
{
    merge(list1, list2)
    {
        let result = [];

        let i = 0;
        let j = 0;

        while (i < list1.length && j < list2.length)
        {
            if (list1[i].slot <= list2[j].slot)
            {
                result.push(list1[i]);
                i++;
            }
            else
            {
                result.push(list2[j]);
                j++;
            }
        }

        // Add remaining elements from list1
        while (i < list1.length)
        {
            result.push(list1[i]);
            i++;
        }

        // Add remaining elements from list2
        while (j < list2.length)
        {
            result.push(list2[j]);
            j++;
        }

        return result;
    }

    mergeMultipleLists(lists)
    {
        if (lists.length === 0)
        {
            return [];
        }

        let result = lists[0];

        for (let i = 1; i < lists.length; i++)
        {
            result = this.merge(result, lists[i]);
        }

        return result;
    }
}

export default MergeSortedLists;
