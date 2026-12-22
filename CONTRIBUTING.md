# Updating the website

Create a branch from main, edit production content in public/, then run:

```
python tools/build.py
python tools/check.py
python -m http.server 8000 --directory dist
```

Check the changed pages on desktop and phone, navigation and forms. Open a pull request and wait for the validation workflow before merging. Main is the production source; do not commit dist/, credentials, private documents, raw artwork or unrelated client sites.

Runtime demo interfaces inside public/ are intentional portfolio examples and are excluded from search indexing. Keep their assets if they are linked from case studies. Historical source and designs remain available through Git history and existing branches.
