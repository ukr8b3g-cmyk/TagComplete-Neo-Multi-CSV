# Tag files

Place tag or natural-language CSV files in this folder. Subfolders are supported.

Supported headers include:

```csv
tag,category,count,aliases,translation,source_type,insert_mode,category_scheme
```

Only `tag` is required. Headerless TagComplete-compatible rows such as
`tag,category,count,aliases` are also supported.

Bundled files:

- `tags_merged_dedup.csv` (selected by default; merged Danbooru-based tag dictionary)
- `natural_language_tags.csv`
- `e621.csv`
- `anima_artists.csv`
- `anima_characters.csv`
- `moss_image_natural_language.csv`

Other bundled dictionaries are optional and not selected by default.
The earlier `danbooru_2025.csv` and the bundled `e621.csv` originated in sd-webui-tagcomplete-neo. The merged tag dictionary contains additional data; see the repository's THIRD_PARTY_NOTICES.md.
