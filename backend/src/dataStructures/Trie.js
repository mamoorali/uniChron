
class TrieNode
{
    constructor()
    {
        this.children = {};
        this.isEnd = false;
    }
}

class Trie
{
    constructor()
    {
        this.root = new TrieNode();
    }

    insert(word)
    {
        word = word.toLowerCase();

        let current = this.root;

        for (let i = 0; i < word.length; i++)
        {
            let character = word[i];

            if (!current.children[character])
            {
                current.children[character] = new TrieNode();
            }

            current = current.children[character];
        }

        current.isEnd = true;
    }

    search(word)
    {
        word = word.toLowerCase();

        let current = this.root;

        for (let i = 0; i < word.length; i++)
        {
            let character = word[i];

            if (!current.children[character])
            {
                return false;
            }

            current = current.children[character];
        }

        return current.isEnd;
    }

    startsWith(prefix)
    {
        prefix = prefix.toLowerCase();

        let current = this.root;

        for (let i = 0; i < prefix.length; i++)
        {
            let character = prefix[i];

            if (!current.children[character])
            {
                return false;
            }

            current = current.children[character];
        }

        return true;
    }

    getSuggestions(prefix)
    {
        prefix = prefix.toLowerCase();

        let current = this.root;

        for (let i = 0; i < prefix.length; i++)
        {
            let character = prefix[i];

            if (!current.children[character])
            {
                return [];
            }

            current = current.children[character];
        }

        let suggestions = [];

        this.collectWords(current, prefix, suggestions);

        return suggestions;
    }

    collectWords(node, word, suggestions)
    {
        if (node.isEnd)
        {
            suggestions.push(word);
        }

        for (let character in node.children)
        {
            this.collectWords(
                node.children[character],
                word + character,
                suggestions
            );
        }
    }
}

export default Trie;
