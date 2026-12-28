const styleColors = {
    "--results-neutral-text": ["#e0e0e0","black"],
    "--results-bg": ["#0b0f19", "#ffffff"],
    "--results-border-color": ["#4b5563", "#e5e7eb"],
    "--results-border-width": ["1px", "1.5px"],
    "--results-bg-odd": ["#111827", "#f9fafb"],
    "--results-hover": ["#1f2937", "#f5f6f8"],
    "--results-selected": ["#374151", "#e5e7eb"],
    "--meta-text-color": ["#6b6f7b", "#a2a9b4"],
    "--embedding-v1-color": ["lightsteelblue", "#2b5797"],
    "--embedding-v2-color": ["skyblue", "#2d89ef"],
    "--lora-color": ["#597ef7", "#2040c8"],
    "--live-translation-rt": ["whitesmoke", "#222"],
    "--live-translation-color-1": ["lightskyblue", "#2d89ef"],
    "--live-translation-color-2": ["palegoldenrod", "#eb5700"],
    "--live-translation-color-3": ["darkseagreen", "darkgreen"],
}
const browserVars = {
    "--results-overflow-y": {
        "firefox": "scroll",
        "other": "auto"
    }
}
// Style for new elements. Gets appended to the Gradio root.
const autocompleteCSS = `
    #quicksettings [id^=setting_tac] {
        background-color: transparent;
        min-width: fit-content;
    }
    .autocompleteParent {
        display: flex;
        position: absolute;
        z-index: 999;
        max-width: calc(100% - 1.5rem);
        flex-wrap: wrap;
        gap: 10px;
    }
    .autocompleteResults {
        background-color: var(--results-bg) !important;
        border: var(--results-border-width) solid var(--results-border-color) !important;
        color: var(--results-neutral-text) !important;
        border-radius: 12px !important;
        height: fit-content;
        flex-basis: fit-content;
        flex-shrink: 0;
        overflow-y: var(--results-overflow-y);
        overflow-x: hidden;
        word-break: break-word;
        margin-top: 10px; /* Margin to create space below the cursor */
    }
    .sideInfo {
        display: none;
        position: relative;
        height: 18rem;
        max-width: 16rem;
    }
    .sideInfo > img {
        object-fit: cover;
        height: 100%;
        width: 100%;
    }
    .autocompleteResultsList > li:nth-child(odd) {
        background-color: var(--results-bg-odd);
    }
    .autocompleteHitCount {
        position: sticky;
        top: 0;
        z-index: 2;
        padding: 4px 10px;
        min-height: 26px;
        box-sizing: border-box;
        background: var(--results-bg);
        color: var(--results-neutral-text);
        border-bottom: 1px solid var(--results-border-color);
        font-size: 12px;
        line-height: 18px;
        overflow-wrap: anywhere;
    }
    .autocompleteResultsList > li {
        list-style-type: none;
        padding: 10px;
        cursor: pointer;
    }
    .autocompleteResultsList > li:hover {
        background-color: var(--results-hover);
    }
    .autocompleteResultsList > li.selected {
        background-color: var(--results-selected);
    }
    .resultsFlexContainer {
        display: flex;
    }
    .acListItem {
        white-space: break-spaces;
        min-width: 100px;
    }
    .acMetaText {
        position: relative;
        flex-grow: 1;
        text-align: end;
        padding: 0 0 0 15px;
        white-space: nowrap;
        color: var(--meta-text-color);
    }
    .acMetaText.biased::before {
        content: "✨";
        margin-right: 2px;
    }
    .acMetaText span.used::after {
        content: "🔁";
        margin-right: 2px;
    }
    .acWikiLink {
        padding: 0.5rem;
        margin: -0.5rem 0 -0.5rem -0.5rem;
    }
    .acWikiLink:hover {
        text-decoration: underline;
    }
    .acListItem.acEmbeddingV1 {
        color: var(--embedding-v1-color);
    }
    .acListItem.acEmbeddingV2 {
        color: var(--embedding-v2-color);
    }
    .acListItem.acLora {
        color: var(--lora-color);
    }
    .acListItem.acNaturalLanguage {
        border-left: 3px solid #f59e0b;
        padding-left: 0.45rem;
    }
    .acSourceLabel {
        display: inline-block;
        margin-left: 0.5rem;
        padding: 0.05rem 0.35rem;
        border: 1px solid var(--meta-text-color);
        border-radius: 999px;
        color: var(--meta-text-color);
        font-size: 0.72em;
        font-weight: 600;
        vertical-align: middle;
    }
    .acSourceLabel.acSourceLabelNatural {
        border-color: #f59e0b;
        background: rgba(245, 158, 11, 0.14);
        color: #fbbf24;
    }
    .acRuby {
        padding: var(--input-padding);
        color: #888;
        font-size: 0.8rem;
        user-select: none;
    }
    .acRuby > ruby {
        display: inline-flex;
        flex-direction: column-reverse;
        margin-top: 0.5rem;
        vertical-align: bottom;
        cursor: pointer;
    }
    .acRuby > ruby::hover {
        text-decoration: underline;
        text-shadow: 0 0 10px var(--live-translation-color-1);
    }
    .acRuby > :nth-child(3n+1) {
        color: var(--live-translation-color-1);
    }
    .acRuby > :nth-child(3n+2) {
        color: var(--live-translation-color-2);
    }
    .acRuby > :nth-child(3n+3) {
        color: var(--live-translation-color-3);
    }
    .acRuby > ruby > rt {
        line-height: 1rem;
        padding: 0px 5px 0px 0px;
        text-align: left;
        font-size: 1rem;
        color: var(--live-translation-rt);
    }
    .acListItem .acPathPart:nth-child(3n+1) {
        color: var(--live-translation-color-1);
    }
    .acListItem .acPathPart:nth-child(3n+2) {
        color: var(--live-translation-color-2);
    }
    .acListItem .acPathPart:nth-child(3n+3) {
        color: var(--live-translation-color-3);
    }
`;

let tagIndex = new Map();
let tagsLoaded = false;
const autocompleteGenerations = new WeakMap();

function nextAutocompleteGeneration(textArea) {
    const generation = (autocompleteGenerations.get(textArea) || 0) + 1;
    autocompleteGenerations.set(textArea, generation);
    return generation;
}

function isAutocompleteGenerationCurrent(textArea, generation) {
    return generation === null || autocompleteGenerations.get(textArea) === generation;
}

async function buildTagIndex() {
    tagIndex.clear();
    const CHUNK_SIZE = 5000;
    const total = allTags.length;

    for (let i = 0; i < total; i += CHUNK_SIZE) {
        const end = Math.min(i + CHUNK_SIZE, total);
        for (let j = i; j < end; j++) {
            const tag = allTags[j];
            const name = tag[0].trim();
            const normalize = value => globalThis.TACJPCore?.normalizeSearch
                ? globalThis.TACJPCore.normalizeSearch(value)
                : String(value || "").toLowerCase().replaceAll("_", " ").trim();
            const lower = normalize(name);
            tag._lower = lower;
            tag._aliasLower = tag[3] ? normalize(tag[3]) : null;
            tag._translationLower = tag._translation ? normalize(tag._translation) : null;

            // Index by first 3 chars of EACH word in the tag, aliases and translations.
            // This preserves the original substring behaviour so searching "uni"
            // still finds "school_uniform" because "uniform" starts with "uni".
            const words = [lower, tag._aliasLower || "", tag._translationLower || ""]
                .join(" ")
                .split(/[_\s,;]+/);
            const keys = new Set();
            words.forEach(word => {
                if (word.length >= 3) {
                    keys.add(word.substring(0, 3));
                }
            });
            // Also index by the full tag prefix for single-word tags
            if (lower.length >= 3) {
                keys.add(lower.substring(0, 3));
            }
            keys.forEach(key => {
                if (!tagIndex.has(key)) {
                    tagIndex.set(key, []);
                }
                tagIndex.get(key).push(tag);
            });
        }
        // Yield to the browser so input events don't starve
        if (end < total) {
            await new Promise(r => setTimeout(r, 0));
        }
    }
}

async function loadTags(c) {
    if (allTags.length > 0) {
        await loadExtraTags(c);
        return;
    }

    const tagFiles = Array.isArray(c.tagFiles) ? c.tagFiles.filter(x => x && x !== "None") : [];
    const translationFiles = Array.isArray(c.translation.translationFiles)
        ? c.translation.translationFiles.filter(x => x && x !== "None")
        : [];
    if (tagFiles.length === 0) {
        await loadExtraTags(c);
        return;
    }

    try {
        const payload = JSON.stringify({
            tag_files: tagFiles,
            translation_files: translationFiles,
            prompt_mode: c.promptMode || "Tag",
        });
        const data = await postTacAPI("tacjp/v1/merged-tags", payload);
        if (c !== TAC_CFG) return;
        if (!data || !Array.isArray(data.rows)) {
            throw new Error(data?.error || "Merged tag API returned no rows");
        }
        translations.clear();
        allTags = data.rows.map(row => {
            const tag = [String(row[0] || ""), row[1], row[2], String(row[3] || "")];
            tag._translation = String(row[4] || "");
            tag._sourceType = String(row[5] || "tag");
            tag._insertMode = String(row[6] || "tag");
            tag._categoryScheme = String(row[7] || "danbooru");
            tag._sourceFiles = Array.isArray(row[8]) ? row[8] : [];
            tag._sourceTypes = Array.isArray(row[9]) ? row[9] : [tag._sourceType];
            if (tag._translation) translations.set(tag[0], tag._translation);
            return tag;
        }).filter(row => row[0].trim().length > 0);
    } catch (e) {
        if (c !== TAC_CFG) return;
        console.error("[TagComplete Neo Multi-CSV] Error loading merged tags:", e);
        allTags = [];
    }
    await loadExtraTags(c);
}

async function loadExtraTags(c) {
    extras = [];
    if (c.extra.extraFile && c.extra.extraFile !== "None") {
        try {
            const files = await fetchTacAPI("tacjp/v1/files");
            if (c !== TAC_CFG) return;
            const available = Array.isArray(files?.tag_files)
                ? files.tag_files.map(item => String(item?.name || ""))
                : [];
            if (!available.includes(c.extra.extraFile)) return;
            const rows = await loadCSV(`${tagBasePath}/tag_files/${c.extra.extraFile}`) || [];
            if (c !== TAC_CFG) return;
            extras = rows;
            extras.forEach(e => {
                if (e[4]) translations.set(e[0], e[4]);
            });
        } catch (e) {
            console.error("Error loading extra file: " + e);
        }
    }
}

async function loadTranslations(c) {
    // Translations are merged server-side with the selected tag files. Keep the
    // function for compatibility with the original reload flow.
    return;
}

function optionList(value, fallback = []) {
    if (globalThis.TACJPCore?.optionList) return globalThis.TACJPCore.optionList(value, fallback);
    const cleaned = Array.isArray(value)
        ? value.filter(x => x && x !== "None")
        : (typeof value === "string" && value && value !== "None" ? [value] : []);
    return cleaned.length > 0 ? cleaned : [...fallback];
}

function sameStringList(a, b) {
    return JSON.stringify(optionList(a)) === JSON.stringify(optionList(b));
}

function safeJSON(value, fallback) {
    if (value && typeof value === "object") return value;
    try {
        return JSON.parse(value);
    } catch {
        return fallback;
    }
}

async function syncOptions() {
    const legacyTag = opts["tac_tagFile"] && opts["tac_tagFile"] !== "None" ? [opts["tac_tagFile"]] : [];
    const hasTagFilesSetting = Object.prototype.hasOwnProperty.call(opts, "tacjp_tagFiles")
        && opts["tacjp_tagFiles"] !== null
        && opts["tacjp_tagFiles"] !== undefined;
    const tagFiles = hasTagFilesSetting ? optionList(opts["tacjp_tagFiles"]) : optionList(legacyTag);
    const legacyTranslation = opts["tac_translation.translationFile"] && opts["tac_translation.translationFile"] !== "None"
        ? [opts["tac_translation.translationFile"]]
        : [];
    const hasTranslationFilesSetting = Object.prototype.hasOwnProperty.call(opts, "tacjp_translationFiles")
        && opts["tacjp_translationFiles"] !== null
        && opts["tacjp_translationFiles"] !== undefined;
    const translationFiles = hasTranslationFilesSetting
        ? optionList(opts["tacjp_translationFiles"])
        : optionList(legacyTranslation);

    let newCFG = {
        tagFiles,
        tagFile: tagFiles[0] || "None", // compatibility for original extension code
        promptMode: opts["tacjp_promptMode"] || "Tag",
        searchEngine: opts["tacjp_searchEngine"] || "Server index",
        candidateSortMode: opts["tacjp_candidateSortMode"] || "Prefix",
        uiLanguage: opts["tacjp_uiLanguage"] || "Auto",
        showTranslations: opts["tacjp_showTranslations"] !== false,
        showSourceLabels: !!opts["tacjp_showSourceLabels"],
        colorNaturalLanguage: !!opts["tacjp_colorNaturalLanguage"],
        quickControls: !!opts["tacjp_quickControls"],
        activePreset: opts["tacjp_activePreset"] || "Danbooru",
        autoUpdate: !!opts["tacjp_autoUpdate"],
        remoteUrl: opts["tacjp_remoteUrl"] || "",
        remoteTarget: opts["tacjp_remoteTarget"] || "danbooru_tags.csv",
        activeIn: {
            global: opts["tac_active"],
            txt2img: opts["tac_activeIn.txt2img"],
            img2img: opts["tac_activeIn.img2img"],
            negativePrompts: opts["tac_activeIn.negativePrompts"],
            thirdParty: opts["tac_activeIn.thirdParty"],
            modelList: opts["tac_activeIn.modelList"],
            modelListMode: opts["tac_activeIn.modelListMode"]
        },
        completeAfterPeriod: opts["tac_completeAfterPeriod"] !== false,
        slidingPopup: opts["tac_slidingPopup"],
        maxResults: opts["tac_maxResults"],
        showAllResults: opts["tac_showAllResults"],
        resultStepLength: opts["tac_resultStepLength"],
        delayTime: opts["tac_delayTime"],
        useIndexedSearch: opts["tac_useIndexedSearch"],
        useWildcards: opts["tac_useWildcards"],
        sortWildcardResults: opts["tac_sortWildcardResults"],
        useEmbeddings: opts["tac_useEmbeddings"],
        includeEmbeddingsInNormalResults: opts["tac_includeEmbeddingsInNormalResults"],
        useLoras: opts["tac_useLoras"],
        useLycos: opts["tac_useLycos"],
        useLoraPrefixForLycos: opts["tac_useLoraPrefixForLycos"],
        showWikiLinks: opts["tac_showWikiLinks"],
        showExtraNetworkPreviews: opts["tac_showExtraNetworkPreviews"],
        modelSortOrder: opts["tac_modelSortOrder"],
        frequencySort: opts["tac_frequencySort"],
        frequencyFunction: opts["tac_frequencyFunction"],
        frequencyMinCount: opts["tac_frequencyMinCount"],
        frequencyMaxAge: opts["tac_frequencyMaxAge"],
        frequencyRecommendCap: opts["tac_frequencyRecommendCap"],
        frequencyIncludeAlias: opts["tac_frequencyIncludeAlias"],
        useStyleVars: opts["tac_useStyleVars"],
        replaceUnderscores: opts["tac_replaceUnderscores"],
        replaceUnderscoresExclusionList: opts["tac_undersocreReplacementExclusionList"] || "",
        escapeParentheses: opts["tac_escapeParentheses"],
        appendComma: opts["tac_appendComma"],
        appendSpace: opts["tac_appendSpace"],
        alwaysSpaceAtEnd: opts["tac_alwaysSpaceAtEnd"],
        wildcardCompletionMode: opts["tac_wildcardCompletionMode"],
        modelKeywordCompletion: opts["tac_modelKeywordCompletion"],
        modelKeywordLocation: opts["tac_modelKeywordLocation"],
        civitaiKeywordLookup: opts["tac_modelKeywordCivitai"],
        animaArtistPrefix: opts["tac_animaArtistPrefix"],
        wcWrap: opts["dp_parser_wildcard_wrap"] || "__",
        alias: {
            searchByAlias: opts["tac_alias.searchByAlias"],
            onlyShowAlias: opts["tac_alias.onlyShowAlias"]
        },
        translation: {
            translationFiles,
            translationFile: translationFiles[0] || "None",
            oldFormat: opts["tac_translation.oldFormat"],
            searchByTranslation: opts["tac_translation.searchByTranslation"],
            liveTranslation: opts["tac_translation.liveTranslation"],
        },
        extra: {
            extraFile: opts["tac_extra.extraFile"],
            addMode: opts["tac_extra.addMode"]
        },
        chantFile: opts["tac_chantFile"],
        extraNetworksDefaultMultiplier: opts["extra_networks_default_multiplier"],
        extraNetworksSeparator: opts["extra_networks_add_text_separator"],
        keymap: safeJSON(opts["tac_keymap"], {
            MoveUp: "ArrowUp", MoveDown: "ArrowDown", JumpUp: "PageUp", JumpDown: "PageDown",
            JumpToStart: "Home", JumpToEnd: "End", ChooseSelected: "Enter",
            ChooseFirstOrSelected: "Tab", Close: "Escape"
        }),
        colorMap: safeJSON(opts["tac_colormap"], {})
    };

    if (newCFG.alias.onlyShowAlias) newCFG.alias.searchByAlias = true;

    const previousCFG = TAC_CFG;
    const dataChanged = previousCFG && (
        !sameStringList(newCFG.tagFiles, previousCFG.tagFiles)
        || !sameStringList(newCFG.translation.translationFiles, previousCFG.translation.translationFiles)
        || newCFG.extra.extraFile !== previousCFG.extra.extraFile
        || newCFG.translation.liveTranslation !== previousCFG.translation.liveTranslation
        || newCFG.searchEngine !== previousCFG.searchEngine
    );
    // Publish the new settings before any await so obsolete loads cannot write back.
    TAC_CFG = newCFG;

    if (dataChanged) {
        allTags = [];
        translations.clear();
        extras = [];
        tagsLoaded = false;
        await ensureTagsLoaded();
        if (TAC_CFG !== newCFG) return;
    }

    if (!dataChanged && previousCFG && newCFG.useIndexedSearch !== previousCFG.useIndexedSearch) {
        if (newCFG.useIndexedSearch && allTags.length > 0) {
            await buildTagIndex();
        } else if (!newCFG.useIndexedSearch) {
            tagIndex.clear();
        }
    }

    if (previousCFG && newCFG.modelSortOrder !== previousCFG.modelSortOrder) {
        const dropdown = gradioApp().querySelector("#setting_tac_modelSortOrder");
        if (dropdown) {
            dropdown.style.opacity = 0.5;
            dropdown.style.pointerEvents = "none";
        }
        await refreshTacTempFiles(true);
        if (dropdown) {
            dropdown.style.opacity = null;
            dropdown.style.pointerEvents = null;
        }
    }

    if (previousCFG && newCFG.maxResults !== previousCFG.maxResults) {
        gradioApp().querySelectorAll(".autocompleteResults").forEach(r => {
            r.style.maxHeight = `calc(${newCFG.maxResults * 50}px + 26px)`;
        });
    }

    if (newCFG.translation.liveTranslation === false) {
        [...gradioApp().querySelectorAll('.acRuby')].forEach(r => r.remove());
    }

    await processQueue(QUEUE_AFTER_CONFIG_CHANGE, null);
}

// Create the result list div and necessary styling
function createResultsDiv(textArea) {
    let parentDiv = document.createElement("div");
    let resultsDiv = document.createElement("div");
    let resultsList = document.createElement("ul");
    let sideDiv = document.createElement("div");
    let sideDivImg = document.createElement("img");

    let textAreaId = getTextAreaIdentifier(textArea);
    let typeClass = textAreaId.replaceAll(".", " ");

    parentDiv.setAttribute("class", `autocompleteParent${typeClass}`);

    resultsDiv.style.maxHeight = `calc(${TAC_CFG.maxResults * 50}px + 26px)`;
    resultsDiv.setAttribute("class", `autocompleteResults${typeClass} notranslate`);
    resultsDiv.setAttribute("translate", "no");
    resultsList.setAttribute("class", "autocompleteResultsList");
    const hitCount = document.createElement("div");
    hitCount.className = "autocompleteHitCount";
    hitCount.hidden = true;
    hitCount.addEventListener('mousedown', event => {event.preventDefault(); event.stopPropagation();});
    resultsDiv.appendChild(hitCount);
    resultsDiv.appendChild(resultsList);

    sideDiv.setAttribute("class", `autocompleteResults${typeClass} sideInfo`);
    sideDiv.appendChild(sideDivImg);

    parentDiv.appendChild(resultsDiv);
    parentDiv.appendChild(sideDiv);

    return parentDiv;
}

// Show or hide the results div
function isVisible(textArea) {
    let textAreaId = getTextAreaIdentifier(textArea);
    let parentDiv = gradioApp().querySelector('.autocompleteParent' + textAreaId);
    return parentDiv.style.display === "flex";
}
function showResults(textArea) {
    let textAreaId = getTextAreaIdentifier(textArea);
    let parentDiv = gradioApp().querySelector('.autocompleteParent' + textAreaId);
    parentDiv.style.display = "flex";

    if (TAC_CFG.slidingPopup) {
        let caretPosition = getCaretCoordinates(textArea, textArea.selectionEnd);
        // Top cursor offset fix for SDNext modern UI, based on code by https://github.com/Nyx01
        let offsetTop = textArea.offsetTop + caretPosition.top - textArea.scrollTop + 10; // Adjust this value for desired distance below cursor
        let offsetLeft = Math.min(textArea.offsetLeft - textArea.scrollLeft + caretPosition.left, textArea.offsetWidth - parentDiv.offsetWidth);

        parentDiv.style.top = `${offsetTop}px`; // Position below the cursor
        parentDiv.style.left = `${offsetLeft}px`;
    } else {
        if (parentDiv.style.left)
            parentDiv.style.removeProperty("left");
    }
    // Reset here too to make absolutely sure the browser registers it
    parentDiv.scrollTop = 0;

    // Ensure preview is hidden
    let previewDiv = gradioApp().querySelector(`.autocompleteParent${textAreaId} .sideInfo`);
    previewDiv.style.display = "none";
}
function showLoadingResults(textArea) {
    let textAreaId = getTextAreaIdentifier(textArea);
    let resultsDiv = gradioApp().querySelector('.autocompleteResults' + textAreaId);
    let resultsList = resultsDiv?.querySelector('ul');
    if (!resultsList) return;
    const hitCount = resultsDiv.querySelector('.autocompleteHitCount');
    if (hitCount) {hitCount.hidden = true; hitCount.textContent = '';}
    resultsList.innerHTML = '<li style="padding:8px 12px;color:#9ca3af;font-style:italic;">Loading tags...</li>';
    showResults(textArea);
}

function hideResults(textArea) {
    let textAreaId = getTextAreaIdentifier(textArea);
    let resultsDiv = gradioApp().querySelector('.autocompleteParent' + textAreaId);

    if (!resultsDiv) return;

    resultsDiv.style.display = "none";
    selectedTag = null;
}

// Function to check activation criteria
function isEnabled() {
    if (TAC_CFG.activeIn.global) {
        // Skip check if the current model was not correctly detected, since it could wrongly disable the script otherwise
        if (!currentModelName || !currentModelHash) return true;

        let modelList = TAC_CFG.activeIn.modelList
            .split(",")
            .map(x => x.trim())
            .filter(x => x.length > 0);

        let shortHash = currentModelHash.substring(0, 10);
        let modelNameWithoutHash = currentModelName.replace(/\[.*\]$/g, "").trim();
        if (TAC_CFG.activeIn.modelListMode.toLowerCase() === "blacklist") {
            // If the current model is in the blacklist, disable
            return modelList.filter(x => x === currentModelName || x === modelNameWithoutHash || x === currentModelHash || x === shortHash).length === 0;
        } else {
            // If the current model is in the whitelist, enable.
            // An empty whitelist is ignored.
            return modelList.length === 0 || modelList.filter(x => x === currentModelName || x === modelNameWithoutHash || x === currentModelHash || x === shortHash).length > 0;
        }
    } else {
        return false;
    }
}

const WEIGHT_REGEX = /[([]([^()[\]:|]+)(?::(?:\d+(?:\.\d+)?|\.\d+))?[)\]]/g;
const POINTY_REGEX = /<[^\s,<](?:[^\t\n\r,<>]*>|[^\t\n\r,> ]*)/g;
const COMPLETED_WILDCARD_REGEX = /__[^,\s][^,\n\r]*?__(?:[^,\s]*)/g;
const STYLE_VAR_REGEX = /\$\(?[^$|\[\],\s]*\)?/g;
const NORMAL_TAG_REGEX = /[^\s,|<>\[\]:]+_\([^\s,|<>\[\]:]*\)?|[^\s,|<>():\[\]]+|</g;
const RUBY_TAG_REGEX = /[\w\d<][\w\d' \-?!/$%]{2,}>?/g;
let cachedTagRegex = null;
let cachedWcWrap = null;
function getTagRegex() {
    if (cachedTagRegex === null || TAC_CFG.wcWrap !== cachedWcWrap) {
        cachedWcWrap = TAC_CFG.wcWrap;
        cachedTagRegex = new RegExp(`${POINTY_REGEX.source}|${COMPLETED_WILDCARD_REGEX.source.replaceAll("__", escapeRegExp(TAC_CFG.wcWrap))}|${STYLE_VAR_REGEX.source}|${NORMAL_TAG_REGEX.source}`, "g");
    }
    return cachedTagRegex;
}

// Sentence-ending ASCII periods can touch the next word or precede spaces.
function periodCompletionRange(prompt, cursor, tokens = null) {
    if (!Number.isInteger(cursor) || cursor <= 0) return null;
    const dot = prompt.lastIndexOf(".", cursor - 1);
    if (dot < 0) return null;
    const tail = prompt.slice(dot + 1, cursor);
    if (!/^[ \t]*[^\s.,|<>():\[\]]*$/u.test(tail)) return null;
    if (/[\d:]/.test(prompt.charAt(dot - 1)) && /\d/.test(prompt.charAt(dot + 1))) return null;

    const start = cursor - tail.trimStart().length;
    for (const match of tokens ?? prompt.matchAll(getTagRegex())) {
        if (match.index >= cursor) break;
        const token = match[0];
        const end = match.index + token.length;
        if (end < cursor) continue;
        // Leave dots in model names, wildcards, styles and paths to their parsers.
        if (/^[<#$*]|[/\\]/.test(token) || token.startsWith(TAC_CFG.wcWrap || "__")) return null;
        const nextDot = token.indexOf(".", cursor - match.index);
        return {start, end: nextDot < 0 ? end : match.index + nextDot};
    }
    return {start, end: cursor};
}

function isSingleCharacterPunctuationQuery(value) {
    const query = String(value ?? "").trim();
    return query.length === 1 && !/[\p{L}\p{N}]/u.test(query);
}

function getUnderscoreExclusionPatterns() {
    return String(TAC_CFG.replaceUnderscoresExclusionList || "")
        .split(/[,\n\r]+/)
        .map(x => x.trim())
        .filter(Boolean);
}

function isUnderscoreProtected(text) {
    if (!text) return false;
    if (globalThis.TACJPCore?.isUnderscoreProtected) {
        return globalThis.TACJPCore.isUnderscoreProtected(
            text,
            getUnderscoreExclusionPatterns(),
            TAC_CFG.wcWrap || "__",
        );
    }
    const wrapper = TAC_CFG.wcWrap || "__";
    if (text.startsWith(wrapper) && text.endsWith(wrapper)) return true;
    return getUnderscoreExclusionPatterns().some(pattern => {
        try {
            return new RegExp(`^${escapeRegExp(pattern, true)}$`, "i").test(text);
        } catch {
            return pattern.toLowerCase() === text.toLowerCase();
        }
    });
}

// On click, insert the tag into the prompt textbox with respect to the cursor position
async function insertTextAtCursor(textArea, result, tagword, tabCompletedWithoutChoice = false) {
    let text = result.text;
    let tagType = result.type;

    let cursorPos = textArea.selectionStart;
    var sanitizedText = text

    // Run sanitize queue and use first result as sanitized text
    const sanitizeResults = await processQueueReturn(QUEUE_SANITIZE, null, tagType, text);

    if (sanitizeResults && sanitizeResults.length > 0) {
        sanitizedText = sanitizeResults[0];
    } else {
        const insertionMode = result.insertMode || "tag";
        const preserveRaw = insertionMode === "raw" || insertionMode === "wildcard";
        if (TAC_CFG.replaceUnderscores && !preserveRaw && !isUnderscoreProtected(sanitizedText)) {
            sanitizedText = text.replaceAll("_", " ");
        } else {
            sanitizedText = text;
        }
        if (TAC_CFG.escapeParentheses && tagType === ResultType.tag && !preserveRaw) {
            sanitizedText = sanitizedText
                .replaceAll("(", "\\(")
                .replaceAll(")", "\\)")
                .replaceAll("[", "\\[")
                .replaceAll("]", "\\]");
        }
    }

    // Optionally prefix Danbooru artist tags with '@'. Auto limits this to ANIMA checkpoints.
    const shouldPrefixAnimaArtist = TAC_CFG.animaArtistPrefix === "On"
        || (TAC_CFG.animaArtistPrefix === "Auto" && currentModelIsAnima);
    if (shouldPrefixAnimaArtist
        && tagType === ResultType.tag && result.category == 1
        && (result.categoryScheme || "danbooru").toLowerCase().startsWith("danbooru")
        && !sanitizedText.startsWith("@")) {
        sanitizedText = "@" + sanitizedText;
    }

    if ((tagType === ResultType.wildcardFile || tagType === ResultType.yamlWildcard)
        && tabCompletedWithoutChoice
        && TAC_CFG.wildcardCompletionMode !== "Always fully"
        && sanitizedText.includes("/")) {
        if (TAC_CFG.wildcardCompletionMode === "To next folder level") {
            let regexMatch = sanitizedText.match(new RegExp(`${escapeRegExp(tagword)}([^/]*\\/?)`, "i"));
            if (regexMatch) {
                let pathPart = regexMatch[0];
                // In case the completion would have just added a slash, try again one level deeper
                if (pathPart === `${tagword}/`) {
                    pathPart = sanitizedText.match(new RegExp(`${escapeRegExp(tagword)}\\/([^/]*\\/?)`, "i"))[0];
                }
                sanitizedText = pathPart;
            }
        } else if (TAC_CFG.wildcardCompletionMode === "To first difference") {
            let firstDifference = 0;
            let longestResult = results.map(x => x.text.length).reduce((a, b) => Math.max(a, b));
            // Compare the results to each other to find the first point where they differ
            for (let i = 0; i < longestResult; i++) {
                let char = results[0].text[i];
                if (results.every(x => x.text[i] === char)) {
                    firstDifference++;
                } else {
                    break;
                }
            }
            // Don't cut off the __ at the end if it is already the full path
            if (firstDifference > 0 && firstDifference < longestResult) {
                // +2 because the sanitized text already has the __ at the start but the matched text doesn't
                sanitizedText = sanitizedText.substring(0, firstDifference + TAC_CFG.wcWrap.length);
            } else if (firstDifference === 0) {
                sanitizedText = tagword;
            }
        }
    }

    // Frequency db update
    if (TAC_CFG.frequencySort) {
        let name = null;

        switch (tagType) {
            case ResultType.wildcardFile:
            case ResultType.yamlWildcard:
                // We only want to update the frequency for a full wildcard, not partial paths
                if (sanitizedText.endsWith(TAC_CFG.wcWrap))
                    name = text
                break;
            case ResultType.chant:
                // Chants use a slightly different format
                name = result.aliases;
                break;
            default:
                name = text;
                break;
        }

        if (name && name.length > 0) {
            // Check if it's a negative prompt
            let textAreaId = getTextAreaIdentifier(textArea);
            let isNegative = textAreaId.includes("n");
            // Sanitize name for API call
            name = encodeURIComponent(name)
            // Call API & update db
            increaseUseCount(name, tagType, isNegative)
        }
    }

    var prompt = textArea.value;

    // Edit prompt text. For natural-language phrases, replace the longest
    // multi-word suffix that already forms a prefix of the selected phrase.
    // Example: `soft nat` -> `soft natural lighting`, not
    // `soft soft natural lighting`.
    let editStart = Math.max(cursorPos - tagword.length, 0);
    let editEnd = Math.min(cursorPos + tagword.length, prompt.length);
    let matchText = tagword;
    const periodRange = TAC_CFG.completeAfterPeriod !== false ? periodCompletionRange(prompt, cursorPos) : null;
    const afterPeriod = periodRange && prompt.slice(periodRange.start, cursorPos).toLowerCase() === tagword.toLowerCase();
    let replacementRange = afterPeriod ? periodRange : null;
    if (!replacementRange && result.insertMode === "phrase" && globalThis.TACJPCore?.phraseReplacementRange) {
        replacementRange = globalThis.TACJPCore.phraseReplacementRange(prompt, cursorPos, text, TAC_CFG.completeAfterPeriod !== false);
    }
    if (replacementRange) {
        editStart = replacementRange.start;
        editEnd = replacementRange.end;
        if (afterPeriod) {
            const suffix = prompt.slice(cursorPos, editEnd);
            const punctuation = suffix.match(/[\p{Terminal_Punctuation}\p{Quotation_Mark}…]+$/u);
            // Keep punctuation outside the edited word unless it is part of the selected tag.
            if (punctuation && !text.toLowerCase().startsWith(prompt.slice(editStart, editEnd).toLowerCase())) {
                editEnd = cursorPos + punctuation.index;
            }
        }
        matchText = prompt.substring(editStart, editEnd);
    }
    let surrounding = prompt.substring(editStart, editEnd);
    let match = surrounding.match(new RegExp(escapeRegExp(`${matchText}`), "i"));
    if (!match) {
        // The prompt may have changed between candidate rendering and click.
        // Abort instead of replacing unrelated text.
        hideResults(textArea);
        return;
    }
    let afterInsertCursorPos = editStart + match.index + sanitizedText.length;

    var optionalSeparator = "";
    let extraNetworkTypes = [ResultType.lora, ResultType.lyco];
    let noCommaTypes = [ResultType.wildcardFile, ResultType.yamlWildcard, ResultType.umiWildcard].concat(extraNetworkTypes);
    const insertionMode = result.insertMode || "tag";
    const rawInsertion = insertionMode === "raw" || insertionMode === "wildcard";
    const wordInsertion = insertionMode === "word";
    if (!noCommaTypes.includes(tagType) && !rawInsertion) {
        const beforeSeparator = surrounding.match(new RegExp(`${escapeRegExp(matchText)}[,:]`, "i")) !== null;
        const atEnd = surrounding.match(new RegExp(`${escapeRegExp(matchText)}$`, "im")) !== null;
        if (globalThis.TACJPCore?.separatorForInsertMode) {
            optionalSeparator = globalThis.TACJPCore.separatorForInsertMode(
                wordInsertion ? "word" : insertionMode,
                {
                    appendComma: TAC_CFG.appendComma,
                    appendSpace: TAC_CFG.appendSpace,
                    alwaysSpaceAtEnd: TAC_CFG.alwaysSpaceAtEnd,
                },
                {beforeSeparator, atEnd},
            );
        } else if (wordInsertion) {
            if (TAC_CFG.appendSpace || (TAC_CFG.alwaysSpaceAtEnd && atEnd)) optionalSeparator = " ";
        } else {
            if (TAC_CFG.appendComma) optionalSeparator = beforeSeparator ? "" : ",";
            if (TAC_CFG.appendSpace && !beforeSeparator) optionalSeparator += " ";
            if (!TAC_CFG.appendSpace && TAC_CFG.alwaysSpaceAtEnd && atEnd) optionalSeparator += " ";
        }
    } else if (extraNetworkTypes.includes(tagType)) {
        // Use the dedicated separator for extra networks if it's defined, otherwise fall back to space
        optionalSeparator = TAC_CFG.extraNetworksSeparator || " ";
    }

    if (afterPeriod && optionalSeparator) {
        const remaining = prompt.slice(editEnd);
        if (editEnd < periodRange.end || /^[ \t]*[.,:)\]\r\n]/.test(remaining)) optionalSeparator = "";
        else if (/^[ \t]/.test(remaining)) optionalSeparator = optionalSeparator.trimEnd();
    }

    // Escape $ signs since they are special chars for the replace function
    // We need four since we're also escaping them in replaceAll in the first place
    sanitizedText = sanitizedText.replaceAll("$", "$$$$");

    // Replace partial tag word with new text, add comma if needed
    let insert = surrounding.replace(match, sanitizedText + optionalSeparator);

    // Add back start
    var newPrompt = prompt.substring(0, editStart) + insert + prompt.substring(editEnd);

    // Add lora/lyco keywords if enabled and found
    let keywordsLength = 0;

    if (TAC_CFG.modelKeywordCompletion !== "Never" && (tagType === ResultType.lora || tagType === ResultType.lyco)) {
        let keywords = null;
        // Check built-in activation words first (.json sidecar "activation text" field)
        if (tagType === ResultType.lora || tagType === ResultType.lyco) {
            const encodedModelName = encodeURIComponent(result.text);
            let info = await fetchTacAPI(`tacapi/v1/lora-info/${encodedModelName}`)
            if (info && info["activation text"]) {
                keywords = info["activation text"];
            }
        }

        // CivitAI API fallback: fetch trigger words by SHA256 (cached in sidecar)
        if (!keywords && TAC_CFG.civitaiKeywordLookup) {
            let civitaiData = await fetchTacAPI(`tacapi/v1/civitai-trigger-words/${encodeURIComponent(result.text)}`);
            if (civitaiData && civitaiData.trainedWords && civitaiData.trainedWords.length > 0) {
                keywords = civitaiData.trainedWords;
            }
        }

        if (!keywords && modelKeywordPath.length > 0 && result.hash && result.hash !== "NOFILE" && result.hash.length > 0) {
            let nameDict = modelKeywordDict.get(result.hash);
            let names = [result.text + ".safetensors", result.text + ".pt", result.text + ".ckpt"];

            // No match, try to find a sha256 match from the cache file
            if (!nameDict) {
                const sha256 = await fetchTacAPI(`tacapi/v1/lora-cached-hash/${encodeURIComponent(result.text)}`)
                if (sha256) {
                    nameDict = modelKeywordDict.get(sha256);
                }
            }

            if (nameDict) {
                let found = false;
                names.forEach(name => {
                    if (!found && nameDict.has(name)) {
                        found = true;
                        keywords = nameDict.get(name);
                    }
                });

                if (!found)
                    keywords = nameDict.get("none");
            }
        }

        if (keywords && keywords.length > 0) {
            textBeforeKeywordInsertion = newPrompt;

            if (TAC_CFG.modelKeywordLocation === "Start of prompt")
                newPrompt = `${keywords}, ${newPrompt}`; // Insert keywords
            else if (TAC_CFG.modelKeywordLocation === "End of prompt")
                newPrompt = `${newPrompt}, ${keywords}`; // Insert keywords
            else if (TAC_CFG.modelKeywordLocation === "After LORA/LyCO") {
                // Insert keywords immediately after the <lora:…> token in the already-built prompt
                let loraStart = editStart + match.index;
                let loraEnd = loraStart + sanitizedText.length;
                newPrompt = newPrompt.substring(0, loraEnd) + `, ${keywords}` + newPrompt.substring(loraEnd);
            } else {
                // "Before LORA/LyCO" (default)
                let keywordStart = prompt[editStart - 1] === " " ? editStart - 1 : editStart;
                newPrompt = prompt.substring(0, keywordStart) + `, ${keywords} ${insert}` + prompt.substring(editEnd);
            }


            textAfterKeywordInsertion = newPrompt;
            keywordInsertionUndone = false;
            setTimeout(() => lastEditWasKeywordInsertion = true, 200)

            keywordsLength = keywords.length + 2; // +2 for the comma and space
        }
    }

    // Insert into prompt textbox and reposition cursor
    textArea.value = newPrompt;
    textArea.selectionStart = afterInsertCursorPos + optionalSeparator.length + keywordsLength;
    textArea.selectionEnd = textArea.selectionStart

    // Set self trigger flag to show wildcard contents after the filename was inserted
    if ([ResultType.wildcardFile, ResultType.yamlWildcard, ResultType.umiWildcard].includes(result.type))
        tacSelfTrigger = true;
    // Since we've modified a Gradio Textbox component manually, we need to simulate an `input` DOM event to ensure it's propagated back to python.
    // Uses a built-in method from the webui's ui.js which also already accounts for event target
    if (tagType === ResultType.wildcardTag || tagType === ResultType.wildcardFile || tagType === ResultType.yamlWildcard)
        tacSelfTrigger = true;
    updateInput(textArea);

    // Update previous tags with the edited prompt to prevent re-searching the same term
    let weightedTags = [...newPrompt.matchAll(WEIGHT_REGEX)]
        .map(match => match[1])
        .sort((a, b) => a.length - b.length);
    let tags = [...newPrompt.match(getTagRegex())].sort((a, b) => a.length - b.length);
    
    if (weightedTags !== null && tags !== null) {
        const weightedSet = new Set(weightedTags);
        let workingTags = tags.filter(tag => !weightedSet.has(tag) || tag.startsWith("<[") || tag.startsWith("$("));
        tags = workingTags.concat(weightedTags);
    }
    previousTags = tags;
    tagword = ""; // Clear current tagword so next keystroke starts fresh

    // Callback
    let returns = await processQueueReturn(QUEUE_AFTER_INSERT, null, tagType, sanitizedText, newPrompt, textArea);
    // Return if any queue function returned true (has handled hide/show already)
    if (returns.some(x => x === true))
        return;

    // Hide results after inserting, if it hasn't been hidden already by a queue function
    if (!hideBlocked && isVisible(textArea)) {
        hideResults(textArea);
    }
}

function updateHitCount(resultDiv, query, total, available, exact = true) {
    const header = resultDiv.querySelector('.autocompleteHitCount');
    if (!header) return;
    const ja = typeof tacJpLanguage === 'function'
        ? tacJpLanguage() === 'ja'
        : /^ja(?:-|$)/i.test(document.documentElement.lang || 'en');
    const label = exact
        ? (available < total
            ? (ja ? `${total}件中${available}件を表示` : `${available} of ${total} matches`)
            : (ja ? `${total}件` : `${total} matches`))
        : (ja ? `取得${available}件（総数未取得）` : `${available} retrieved (total unavailable)`);
    header.textContent = `${query}：${label}`;
    header.hidden = false;
}

function addResultsToList(textArea, results, tagword, resetList, timingSequence = null, hitSummary = null) {
    const generation = autocompleteGenerations.get(textArea);
    let textAreaId = getTextAreaIdentifier(textArea);
    let resultDiv = gradioApp().querySelector('.autocompleteResults' + textAreaId);
    let resultsList = resultDiv.querySelector('ul');
    const measureDom = globalThis.TACJPFastSearchTiming?.enabled()
        && timingSequence !== null;
    const clearStart = measureDom ? performance.now() : 0;

    // Reset list, selection and scrollTop since the list changed
    if (resetList) {
        updateHitCount(resultDiv, tagword, hitSummary?.total ?? results.length, results.length, hitSummary?.exact ?? true);
        resultsList.innerHTML = "";
        selectedTag = null;
        oldSelectedTag = null;
        resultDiv.scrollTop = 0;
        resultCount = 0;
    }
    const clearMs = measureDom ? performance.now() - clearStart : 0;

    // Find right colors from config. With multiple files the category scheme is
    // carried by each result; selected filenames are only used for the used-tag marker.
    let tagColors = TAC_CFG.colorMap;
    let mode = (document.querySelector(".dark") || gradioApp().querySelector(".dark")) ? 0 : 1;
    let nextLength = Math.min(results.length, resultCount + TAC_CFG.resultStepLength);
    const IS_DAN_OR_E621_TAG_FILE = (TAC_CFG.tagFiles || []).some(name => {
        const lower = String(name).toLowerCase();
        return lower.includes("danbooru") || lower.includes("e621");
    });

    const tagCount = {};

    // Indicate if tag was used before 
    if (IS_DAN_OR_E621_TAG_FILE) {
        const prompt = textArea.value.trim();
        const tags = prompt.replaceAll('\n', ',').split(',').map(tag => tag.trim()).filter(tag => tag);

        const unsanitizedTags = tags.map(tag => {
            const weightedTags = [...tag.matchAll(WEIGHT_REGEX)].flat();
            if (weightedTags.length === 2) {
                return weightedTags[1];
            } else {
                // normal tags
                return tag;
            }
        }).map(tag => tag.replaceAll(" ", "_").replaceAll("\\(", "(").replaceAll("\\)", ")"));
    
        // Split tags by `,`  and count tag 
        for (const tag of unsanitizedTags) {
            tagCount[tag] = tagCount[tag] ? tagCount[tag] + 1 : 1;
        }
    }

    const fragment = document.createDocumentFragment();
    const buildStart = measureDom ? performance.now() : 0;
    let eventRegistrationMs = 0;
    let renderedItems = 0;
    for (let i = resultCount; i < nextLength; i++) {
        let result = results[i];

        // Skip if the result is null or undefined
        if (!result)
            continue;

        let li = document.createElement("li");

        let flexDiv = document.createElement("div");
        flexDiv.classList.add("resultsFlexContainer");
        li.appendChild(flexDiv);

        let itemText = document.createElement("div");
        itemText.classList.add("acListItem");

        let displayText = "";
        // If the tag matches the tagword, we don't need to display the alias
        if(result.type === ResultType.chant) {
            displayText = escapeHTML(result.aliases);
        } else if (result.type === ResultType.tag || result.type === ResultType.extra) {
            const visibleReason = result.matchReason?.[0] === "translation" && !TAC_CFG.showTranslations ? null : result.matchReason;
            const reason = visibleReason ?? globalThis.TACJPCore?.matchReason(result, result.substringOnly ? tagword.replace(/^\*/, "") : tagword, {
                prefix: TAC_CFG.candidateSortMode === "Prefix",
                substring: result.substringOnly,
                aliases: TAC_CFG.alias.searchByAlias,
                translations: TAC_CFG.showTranslations && TAC_CFG.translation.searchByTranslation,
            });
            if (reason) {
                const [kind, value] = reason;
                displayText = escapeHTML(value);
                if (kind === "alias" && TAC_CFG.showTranslations && translations.has(value) && translations.get(value) !== value)
                    displayText += "[" + escapeHTML(translations.get(value)) + "]";
                if (!TAC_CFG.alias.onlyShowAlias || kind === "translation") displayText += " ➝ " + escapeHTML(result.text);
            } else {
                displayText = escapeHTML(result.text);
            }
        } else { // No alias
            displayText = escapeHTML(result.text);
        }

        // Append translation for result if requested.
        if (TAC_CFG.showTranslations && translations.has(result.text))
            displayText += `[${escapeHTML(translations.get(result.text))}]`;

        // Print search term bolded in result
        // Escape tagword so it matches displayText (which was already escaped by escapeHTML)
        const escapedTagword = escapeHTML(tagword);
        itemText.innerHTML = displayText.replace(escapedTagword, `<b>${escapedTagword}</b>`);
        if (TAC_CFG.colorNaturalLanguage && result.sourceType === "natural_language") {
            itemText.classList.add("acNaturalLanguage");
        }
        if (result.type === ResultType.tag
            && (TAC_CFG.showSourceLabels || result.sourceType === "natural_language")) {
            const label = document.createElement("span");
            label.className = "acSourceLabel";
            label.textContent = result.sourceType === "natural_language" ? "NL" : (result.sourceType === "custom" ? "CUSTOM" : "TAG");
            if (result.sourceType === "natural_language") {
                label.classList.add("acSourceLabelNatural");
            }
            label.title = (result.sourceFiles || []).join(", ");
            itemText.appendChild(label);
        }

        const splitTypes = [ResultType.wildcardFile, ResultType.yamlWildcard]
        if (splitTypes.includes(result.type) && itemText.innerHTML.includes("/")) {
            let parts = itemText.innerHTML.split("/");
            let lastPart = parts[parts.length - 1];
            parts = parts.slice(0, parts.length - 1);

            itemText.innerHTML = "<span class='acPathPart'>" + parts.join("</span><span class='acPathPart'>/") + "</span>" + "/" + lastPart;
        }

        // Add wiki link if the setting is enabled and a supported tag set loaded
        if (
            TAC_CFG.showWikiLinks &&
            result.type === ResultType.tag &&
            ["danbooru", "e621", "danbooru_e621_merged"].includes(result.categoryScheme || "danbooru")
        ) {
            let wikiLink = document.createElement("a");
            wikiLink.classList.add("acWikiLink");
            wikiLink.innerText = "?";
            wikiLink.title = "Open external wiki page for this tag";

            const linkPart = encodeURIComponent(result.text);

            // Set link based on the result's source scheme.
            let tagFileNameLower = String(result.categoryScheme || "danbooru").toLowerCase();
            if (tagFileNameLower.startsWith("danbooru_e621_merged")) {
                // Use danbooru for categories 0-5, e621 for 6+
                // Based on the merged categories from https://github.com/DraconicDragon/dbr-e621-lists-archive/tree/main/tag-lists/danbooru_e621_merged
                // Danbooru is also the fallback if result.category is not set
                wikiLink.href =
                    result.category && result.category >= 6
                        ? `https://e621.net/wiki_pages/${linkPart}`
                        : `https://danbooru.donmai.us/wiki_pages/${linkPart}`;
            } else if (tagFileNameLower.startsWith("danbooru")) {
                wikiLink.href = `https://danbooru.donmai.us/wiki_pages/${linkPart}`;
            } else if (tagFileNameLower.startsWith("e621")) {
                wikiLink.href = `https://e621.net/wiki_pages/${linkPart}`;
            }

            wikiLink.target = "_blank";
            flexDiv.appendChild(wikiLink);
        }

        flexDiv.appendChild(itemText);

        // Add post count & color if it's a tag
        // Wildcards & Embeds have no tag category
        if (
            result.sourceType !== "natural_language"
            && result.category !== null
            && result.category !== undefined
            && result.category !== ""
        ) {
            let cat = String(result.category);
            let colorGroup = tagColors[result.categoryScheme || "danbooru"] || tagColors["danbooru"];
            if (colorGroup) {
                if (!colorGroup[cat]) cat = "-1";
                if (colorGroup[cat]) flexDiv.style = `color: ${colorGroup[cat][mode]};`;
            }
        }

        // Post count
        const parsedPostCount = Number(result.count);
        const hasPostCount = (
            result.count !== null
            && result.count !== undefined
            && result.count !== ""
            && Number.isFinite(parsedPostCount)
            && parsedPostCount >= 0
            && parsedPostCount !== Number.MAX_SAFE_INTEGER
        );
        if (hasPostCount) {
            let postCount = parsedPostCount;
            let formatter;

            // Danbooru formats numbers with a padded fraction for 1M or 1k, but not for 10/100k
            if (postCount >= 1000000 || (postCount >= 1000 && postCount < 10000))
                formatter = Intl.NumberFormat("en", { notation: "compact", minimumFractionDigits: 1, maximumFractionDigits: 1 });
            else
                formatter = Intl.NumberFormat("en", {notation: "compact"});

            let formattedCount = formatter.format(postCount);

            let countDiv = document.createElement("div");
            countDiv.textContent = formattedCount;
            countDiv.classList.add("acMetaText");
            flexDiv.appendChild(countDiv);
        } else if (result.meta) { // Check if there is meta info to display
            let metaDiv = document.createElement("div");
            metaDiv.textContent = result.meta;
            metaDiv.classList.add("acMetaText");

            // Add version info classes if it is an embedding
            if (result.type === ResultType.embedding) {
                if (result.meta.startsWith("v1"))
                    itemText.classList.add("acEmbeddingV1");
                else if (result.meta.startsWith("v2"))
                    itemText.classList.add("acEmbeddingV2");
            }

            // Color LoRA and LyCORIS entries
            if (result.type === ResultType.lora || result.type === ResultType.lyco) {
                itemText.classList.add("acLora");
            }

            flexDiv.appendChild(metaDiv);
        }

        // Add small ✨ marker to indicate usage sorting
        if (result.usageBias) {
            const metaNode = flexDiv.querySelector(".acMetaText");
            if (metaNode) metaNode.classList.add("biased");
            flexDiv.title = "✨ Frequent tag. Ctrl/Cmd + click to reset usage count.";
        }

        // Add 🔁 to indicate if tag was used before
        if (IS_DAN_OR_E621_TAG_FILE && tagCount[result.text]) {
            // Fix PR#313#issuecomment-2592551794
            if (!(result.text === tagword && tagCount[result.text] === 1)) {
                const textNode = flexDiv.querySelector(".acMetaText");
                if (textNode) {
                    const span = document.createElement("span");
                    textNode.insertBefore(span, textNode.firstChild);
                    span.classList.add("used");
                    span.title = "🔁 The prompt already contains this tag";
                }
            }
        }

        // Check if it's a negative prompt
        let isNegative = textAreaId.includes("n");
        const eventStart = measureDom ? performance.now() : 0;

        // Add click listener
        li.addEventListener("click", (e) => {
            if (!isAutocompleteGenerationCurrent(textArea, generation)) return;
            if (e.ctrlKey || e.metaKey) {
                resetUseCount(result.text, result.type, !isNegative, isNegative)
                    .then(ok => {
                        if (ok) flexDiv.querySelector(".acMetaText")?.classList.remove("biased");
                    })
                    .catch(error => console.error("Could not reset tag usage", error));
            } else {
                insertTextAtCursor(textArea, result, tagword);
            }
        });
        // Add delayed hover listener for extra network previews
        if (
            TAC_CFG.showExtraNetworkPreviews &&
            [
                ResultType.embedding,
                ResultType.lora,
                ResultType.lyco,
            ].includes(result.type)
        ) {
            li.addEventListener("mouseover", async () => {
                const me = this;
                let hoverTimeout;

                hoverTimeout = setTimeout(async () => {
                    // If the tag we hover over is already selected, do nothing
                    if (selectedTag && selectedTag === i) return;

                    oldSelectedTag = selectedTag;
                    selectedTag = i;

                    // Update selection without scrolling to the item (since we would
                    // immediately trigger the next scroll as the items move under the cursor)
                    updateSelectionStyle(textArea, selectedTag, oldSelectedTag, false);
                }, 400);
                // Reset delay timer if we leave the item
                me.addEventListener("mouseout", () => {
                    clearTimeout(hoverTimeout);
                }, { once: true });
            });
        }
        if (measureDom) {
            eventRegistrationMs += performance.now() - eventStart;
        }

        // Add element to fragment
        fragment.appendChild(li);
        renderedItems += 1;
    }
    const buildMs = measureDom ? performance.now() - buildStart : 0;
    const appendStart = measureDom ? performance.now() : 0;
    resultsList.appendChild(fragment);
    const appendMs = measureDom ? performance.now() - appendStart : 0;
    resultCount = nextLength;

    if (resetList) {
        selectedTag = null;
        oldSelectedTag = null;
        resultDiv.scrollTop = 0;
    }
    if (measureDom) {
        const layoutStart = performance.now();
        void resultsList.offsetHeight;
        const layoutMs = performance.now() - layoutStart;
        const attributeMs = Math.max(0, buildMs - eventRegistrationMs);
        globalThis.TACJPFastSearchTiming?.domMetrics({
            dom_items: renderedItems,
            dom_clear_ms: Number(clearMs.toFixed(2)),
            dom_build_ms: Number(buildMs.toFixed(2)),
            dom_attribute_ms: Number(attributeMs.toFixed(2)),
            dom_event_ms: Number(eventRegistrationMs.toFixed(2)),
            dom_append_ms: Number(appendMs.toFixed(2)),
            dom_layout_ms: Number(layoutMs.toFixed(2)),
            dom_per_item_ms: Number(
                (renderedItems ? buildMs / renderedItems : 0).toFixed(4),
            ),
        }, timingSequence);
    }
}

async function updateSelectionStyle(textArea, newIndex, oldIndex, scroll = true) {
    let textAreaId = getTextAreaIdentifier(textArea);
    let resultDiv = gradioApp().querySelector('.autocompleteResults' + textAreaId);
    let resultsList = resultDiv.querySelector('ul');
    let items = resultsList.getElementsByTagName('li');

    if (oldIndex != null) {
        items[oldIndex].classList.remove('selected');
    }

    // make it safer
    if (newIndex !== null) {
        let selected = items[newIndex];
        selected.classList.add('selected');

        // Set scrolltop to selected item
        if (scroll) resultDiv.scrollTop = Math.max(0, selected.offsetTop - resultDiv.offsetTop
            - (resultDiv.querySelector('.autocompleteHitCount')?.offsetHeight || 0));
    }

    // Show preview if enabled and the selected type supports it
    if (newIndex !== null) {
        let selectedResult = results[newIndex];
        let selectedType = selectedResult.type;
        // These types support previews (others could technically too, but are not native to the webui gallery)
        let previewTypes = [ResultType.embedding, ResultType.lora, ResultType.lyco];

        let previewDiv = gradioApp().querySelector(`.autocompleteParent${textAreaId} .sideInfo`);

        if (TAC_CFG.showExtraNetworkPreviews && previewTypes.includes(selectedType)) {
            let img = previewDiv.querySelector("img");
            // String representation of our type enum
            const typeString = Object.keys(ResultType)[selectedType - 1].toLowerCase();
            // Get image from API
            let url = await getTacExtraNetworkPreviewURL(selectedResult.text, typeString);
            if (url) {
                img.src = url;
                previewDiv.style.display = "block";
            } else {
                previewDiv.style.display = "none";
            }
        } else {
            previewDiv.style.display = "none";
        }
    }
}

function updateRuby(textArea, prompt) {
    if (!TAC_CFG.translation.liveTranslation) return;
    if (!TAC_CFG.translation.translationFile || TAC_CFG.translation.translationFile === "None") return;

    let ruby = gradioApp().querySelector('.acRuby' + getTextAreaIdentifier(textArea));
    if (!ruby) {
        let textAreaId = getTextAreaIdentifier(textArea);
        let typeClass = textAreaId.replaceAll(".", " ");
        ruby = document.createElement("div");
        ruby.setAttribute("class", `acRuby${typeClass} notranslate`);
        textArea.parentNode.appendChild(ruby);
    }

    ruby.innerText = prompt;

    let bracketEscapedPrompt = prompt.replaceAll("\\(", "$").replaceAll("\\)", "%");

    let rubyTags = bracketEscapedPrompt.match(RUBY_TAG_REGEX);
    if (!rubyTags) return;

    rubyTags.sort((a, b) => b.length - a.length);
    rubyTags = new Set(rubyTags);

    const prepareTag = (tag) => {
        tag = tag.replaceAll("$", "\\(").replaceAll("%", "\\)");

        let unsanitizedTag = tag
            .replaceAll(" ", "_")
            .replaceAll("\\(", "(")
            .replaceAll("\\)", ")");

        const translation = translations?.get(tag) || translations?.get(unsanitizedTag); 

        let escapedTag = escapeRegExp(escapeHTML(tag));
        return { tag, escapedTag, translation };
    }

    const replaceOccurences = (text, tuple) => {
        let { tag, escapedTag, translation } = tuple;
        let searchRegex = new RegExp(`(?<!<ruby>)(?:\\b)${escapedTag}(?:\\b|$|(?=[,|: \\t\\n\\r]))(?!<rt>)`, "g");
        return text.replaceAll(searchRegex, () => `<ruby>${escapeHTML(tag)}<rt>${escapeHTML(translation)}</rt></ruby>`);
    }

    let html = escapeHTML(prompt);

    // First try to find direct matches
    [...rubyTags].forEach(tag => {
        let tuple = prepareTag(tag);

        if (tuple.translation) {
            html = replaceOccurences(html, tuple);
        } else {
            let subTags = tuple.tag.split(" ").filter(x => x.trim().length > 0);
            // Return if there is only one word
            if (subTags.length === 1) return;

            let subHtml = escapeHTML(tag.replaceAll("$", "\\(").replaceAll("%", "\\)"));

            let translateNgram = (windows) => {
                windows.forEach(window => {
                    let combinedTag = window.join(" ");
                    let subTuple = prepareTag(combinedTag);

                    if (subTuple.tag.length <= 2) return;

                    if (subTuple.translation) {
                        subHtml = replaceOccurences(subHtml, subTuple);
                    }
                });
            }

            // Perform n-gram sliding window search
            translateNgram(toNgrams(subTags, 3));
            translateNgram(toNgrams(subTags, 2));
            translateNgram(toNgrams(subTags, 1));

            let escapedTag = escapeRegExp(escapeHTML(tuple.tag));

            let searchRegex = new RegExp(`(?<!<ruby>)(?:\\b)${escapedTag}(?:\\b|$|(?=[,|: \\t\\n\\r]))(?!<rt>)`, "g");
            html = html.replaceAll(searchRegex, () => subHtml);
        }
    });

    ruby.innerHTML = html;

    // Add listeners for auto selection
    const childNodes = [...ruby.childNodes];
    [...ruby.children].forEach(child => {
        const textBefore = childNodes.slice(0, childNodes.indexOf(child)).map(x => x.childNodes[0]?.textContent || x.textContent).join("")
        child.onclick = () => rubyTagClicked(child, textBefore, prompt, textArea);
    });
}

function rubyTagClicked(node, textBefore, prompt, textArea) {
    let selectionText = node.childNodes[0].textContent;

    // Find start and end position of the tag in the prompt
    let startPos = prompt.indexOf(textBefore) + textBefore.length;
    let endPos = startPos + selectionText.length;

    // Select in text area
    textArea.focus();
    textArea.setSelectionRange(startPos, endPos);
}

// Check if the last edit was the keyword insertion, and catch undo/redo in that case
function checkKeywordInsertionUndo(textArea, event) {
    if (TAC_CFG.modelKeywordCompletion === "Never") return;

    switch (event.inputType) {
        case "historyUndo":
            if (lastEditWasKeywordInsertion && !keywordInsertionUndone) {
                keywordInsertionUndone = true;
                textArea.value = textBeforeKeywordInsertion;
                tacSelfTrigger = true;
                updateInput(textArea);
            }
            break;
        case "historyRedo":
            if (lastEditWasKeywordInsertion && keywordInsertionUndone) {
                keywordInsertionUndone = false;
                textArea.value = textAfterKeywordInsertion;
                tacSelfTrigger = true;
                updateInput(textArea);
            }
        case undefined:
            // undefined is caused by the updateInput event firing, so we just ignore it
            break;
        default:
            // Everything else deactivates the keyword undo and returns to normal undo behavior
            lastEditWasKeywordInsertion = false;
            keywordInsertionUndone = false;
            textBeforeKeywordInsertion = "";
            textAfterKeywordInsertion = "";
            break;
    }
}

let pendingTagLoad = null;
async function ensureTagsLoaded() {
    if (tagsLoaded) return;
    if (!TAC_CFG) return;
    const config = TAC_CFG;
    if (pendingTagLoad?.config === config) return pendingTagLoad.promise;
    const load = {config, promise: null};
    pendingTagLoad = load;
    load.promise = (async () => {
        allTags = [];
        await loadTags(config);
        if (TAC_CFG !== config) return;
        if (config.useIndexedSearch && allTags.length > 0) {
            await buildTagIndex();
        }
        // An intentionally empty CSV selection is also a completed load.
        if (TAC_CFG === config) tagsLoaded = true;
    })();
    try {
        await load.promise;
    } finally {
        if (pendingTagLoad === load) pendingTagLoad = null;
    }
}

async function autocomplete(textArea, prompt, fixedTag = null, generation = null) {
    if (generation === null) generation = nextAutocompleteGeneration(textArea);
    if (!isAutocompleteGenerationCurrent(textArea, generation)) return;

    const cursor = textArea.selectionStart;
    const dottedTokens = fixedTag === null && prompt.includes(".") ? [...prompt.matchAll(getTagRegex())] : null;
    const periodRange = dottedTokens && periodCompletionRange(prompt, cursor, dottedTokens);
    const skipAfterPeriod = periodRange && (TAC_CFG.completeAfterPeriod === false || periodRange.start === cursor);
    if (!tagsLoaded && skipAfterPeriod) {
        tagword = "";
        hideResults(textArea);
        return;
    }

    // Lazy-load tags on first interaction so startup doesn't block the main thread.
    // If not loaded yet, show a brief loading indicator and retry automatically.
    if (!tagsLoaded) {
        showLoadingResults(textArea);
        createTacStatusDot();
        updateTacStatusDot('loading');
        try {
            await ensureTagsLoaded();
            updateTacStatusDot('ready');
        } catch (error) {
            updateTacStatusDot('error');
            throw error;
        }
        if (!isAutocompleteGenerationCurrent(textArea, generation)) return;

        // Re-run now that tags are ready
        return autocomplete(textArea, prompt, fixedTag, generation);
    }

    // Return if the function is deactivated in the UI
    if (!isEnabled()) return;

    // Guard for empty prompt
    if (prompt.length === 0) {
        hideResults(textArea);
        previousTags = [];
        tagword = "";
        return;
    }

    if (fixedTag === null) {
        // Match tags with RegEx to get the last edited one
        // We also match for the weighting format (e.g. "tag:1.0") here, and combine the two to get the full tag word set
        let weightedTags = [...prompt.matchAll(WEIGHT_REGEX)]
            .map(match => match[1])
            .sort((a, b) => a.length - b.length);
        let tags = (dottedTokens ? dottedTokens.map(match => match[0]) : prompt.match(getTagRegex()) || [])
            .sort((a, b) => a.length - b.length);
        
        if (weightedTags !== null && tags !== null) {
            const weightedSet = new Set(weightedTags);
            let workingTags = tags.filter(tag => !weightedSet.has(tag) || tag.startsWith("<[") || tag.startsWith("$("));
            tags = workingTags.concat(weightedTags);
        }

        // Guard for no tags
        if (!tags || tags.length === 0) {
            previousTags = [];
            tagword = "";
            hideResults(textArea);
            return;
        }

        let tagCountChange = tags.length - previousTags.length;
        let diff = difference(tags, previousTags);
        previousTags = tags;

        // Guard for no difference / only whitespace remaining / last edited tag was fully removed
        if (periodRange) {
            tagword = skipAfterPeriod ? "" : prompt.slice(periodRange.start, cursor);
        } else {
            if (!diff || !diff.length || (diff.length === 1 && tagCountChange < 0)) {
                if (!hideBlocked) hideResults(textArea);
                return;
            }
            tagword = diff[0];
        }

        // Guard for empty tagword
        if (tagword === null || tagword.length === 0) {
            hideResults(textArea);
            return;
        }
    } else {
        tagword = fixedTag;
    }

    results = [];
    resultCountBeforeNormalTags = 0;
    tagword = tagword.toLowerCase().replace(/[\n\r]/g, "");

    // Needed for slicing check later
    let normalTags = false;
    let timingSequence = null;

    // Process all parsers
    const parsed = await processParsers(textArea, prompt);
    const resultCandidates = parsed?.filter(list => list.length > 0);
    const serverHandledTags = parsed?.some(list => list._tacjpHitCount !== undefined);
    if (!isAutocompleteGenerationCurrent(textArea, generation)) return;

    const timedCandidate = resultCandidates?.find(
        candidate => candidate?._tacjpTimingSequence !== undefined,
    );
    if (timedCandidate) {
        timingSequence = timedCandidate._tacjpTimingSequence;
    }
    // If one ore more result candidates match, use their results
    if (resultCandidates && resultCandidates.length > 0) {
        // Flatten our candidate(s)
        results = resultCandidates.flat();
        // A single ranked server batch or UMI list is already in display order.
        const alreadyRanked = resultCandidates.length === 1 &&
            (resultCandidates[0]._tacjpRanked || results[0].type === ResultType.umiWildcard);
        if (!alreadyRanked) results.sort(getSortFunction());
    }
    // Single-character punctuation such as "/" or "\\" is too broad for the
    // normal tag list and can surface ASCII/emoticon tags after typing has ended.
    // Dedicated parsers still get first chance to handle their own trigger syntax.
    const suppressNormalTagSearch = isSingleCharacterPunctuationQuery(tagword);
    if (suppressNormalTagSearch && (!resultCandidates || resultCandidates.length === 0)) {
        hideResults(textArea);
        return;
    }

    // Else search the normal tag list
    if (!serverHandledTags && !suppressNormalTagSearch && (
        !resultCandidates || resultCandidates.length === 0
        || (TAC_CFG.includeEmbeddingsInNormalResults && !(tagword.startsWith("<") || tagword.startsWith("*<")))
    )) {
        normalTags = true;
        resultCountBeforeNormalTags = results.length;

        // Search tag names, aliases and translations with underscore/space
        // equivalence. Match quality is ranked exact > prefix > word > substring.
        const substringOnly = tagword.startsWith("*");
        if (substringOnly) tagword = tagword.slice(1);
        const normaliseSearch = (value, preserveTrailingSeparator = false) => globalThis.TACJPCore?.normalizeSearch
            ? globalThis.TACJPCore.normalizeSearch(value, preserveTrailingSeparator)
            : (() => {
                const raw = String(value || "").toLowerCase();
                const normalized = raw.replaceAll("_", " ").trim();
                return preserveTrailingSeparator && raw.endsWith("_") && normalized
                    ? `${normalized} `
                    : normalized;
            })();
        const queryNormalized = normaliseSearch(tagword, true);
        const fieldsForTag = row => {
            const values = [row[0]];
            if (TAC_CFG.alias.searchByAlias && row[3]) values.push(...String(row[3]).split(","));
            const translation = row._translation || row[4] || translations.get(row[0]);
            if (TAC_CFG.translation.searchByTranslation && translation) values.push(...String(translation).split(/[,;\r\n]+/));
            return values.map(value => normaliseSearch(value)).filter(Boolean);
        };
        const fieldScore = value => {
            if (globalThis.TACJPCore?.normalizedMatchScore) {
                return globalThis.TACJPCore.normalizedMatchScore(value, queryNormalized, substringOnly);
            }
            if (!queryNormalized || !value.includes(queryNormalized)) return 99;
            if (substringOnly) return 30;
            if (value === queryNormalized) return 0;
            if (value.startsWith(queryNormalized)) return 10;
            return value.split(/[^\p{L}\p{N}]+/u).some(word => word.startsWith(queryNormalized)) ? 20 : 30;
        };
        const prefixMode = TAC_CFG.candidateSortMode === "Prefix";
        const prefixScore = row => {
            const name = row._lower ??= normaliseSearch(row[0]);
            if (!substringOnly && name.startsWith(queryNormalized)) return name === queryNormalized ? 0 : 1;
            let best = fieldScore(name);
            const aliases = TAC_CFG.alias.searchByAlias && (row._aliasLower ??= normaliseSearch(row[3]));
            const translationsText = TAC_CFG.translation.searchByTranslation &&
                (row._translationLower ??= normaliseSearch(row._translation || row[4] || translations.get(row[0])));
            for (const text of [aliases, translationsText]) {
                if (!text || !text.includes(queryNormalized)) continue;
                for (const value of text.split(/[,;\r\n]+/)) best = Math.min(best, fieldScore(value.trim()));
            }
            return best === 99 || substringOnly ? best : 2 + best / 10;
        };
        const contextLooksNatural = (() => {
            const cursor = textArea.selectionStart || prompt.length;
            const before = prompt.slice(0, cursor);
            const segment = before.slice(Math.max(before.lastIndexOf(","), before.lastIndexOf("\n")) + 1);
            return /\s/.test(segment.trim()) || /\b(a|an|the|with|in|on|at|from|under|over|near|while)\b/i.test(segment);
        })();
        const sourcePenalty = row => globalThis.TACJPCore?.sourcePenalty
            ? globalThis.TACJPCore.sourcePenalty(TAC_CFG.promptMode, row._sourceType || "tag", contextLooksNatural)
            : (() => {
                const source = row._sourceType || "tag";
                if (TAC_CFG.promptMode === "Natural Language") return source === "natural_language" ? 0 : 40;
                if (TAC_CFG.promptMode === "Tag") return source === "natural_language" ? 40 : 0;
                if (TAC_CFG.promptMode === "Hybrid") {
                    return contextLooksNatural
                        ? (source === "natural_language" ? 0 : 12)
                        : (source === "natural_language" ? 12 : 0);
                }
                return 0;
            })();
        const scoreRow = row => prefixMode ? prefixScore(row) : Math.min(...fieldsForTag(row).map(fieldScore));

        // Use indexed subset for 3+ characters, fallback to full scan if needed.
        let tagsToSearch = allTags;
        if (
            !prefixMode
            && TAC_CFG.candidateSortMode !== "Count"
            && TAC_CFG.candidateSortMode !== "Legacy"
            && TAC_CFG.useIndexedSearch
            && queryNormalized.length >= 3
            && tagIndex.size > 0
        ) {
            const words = queryNormalized.split(/[_\s]+/);
            const seen = new Set();
            const merged = [];
            for (const word of words) {
                const key = word.substring(0, 3);
                if (!key) continue;
                const subset = tagIndex.get(key);
                if (subset) {
                    for (const tag of subset) {
                        if (!seen.has(tag)) {
                            seen.add(tag);
                            merged.push(tag);
                        }
                    }
                }
            }
            tagsToSearch = merged.length > 0 ? merged : allTags;
        }

        const getValidTagCount = row => {
            if ((row._sourceType || "tag") !== "tag") return null;
            const value = row[2];
            if (value === null || value === undefined || value === "") return null;
            const parsed = Number(value);
            return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
        };
        const scoreCandidates = candidates => {
            const matches = [];
            for (let originalOrder = 0; originalOrder < candidates.length; originalOrder++) {
                const row = candidates[originalOrder];
                const best = scoreRow(row);
                if (best >= 99) continue;
                const penalty = sourcePenalty(row);
                matches.push({row, originalOrder, sourcePenalty: penalty, score: best + penalty});
            }
            return matches;
        };
        let scored = scoreCandidates(tagsToSearch);
        if (scored.length === 0 && tagsToSearch !== allTags) scored = scoreCandidates(allTags);
        scored.sort((a, b) => {
            if (TAC_CFG.candidateSortMode === "Legacy") {
                // Modern JavaScript sorts are stable, so equal source priority
                // retains the merged CSV registration order.
                return a.sourcePenalty - b.sourcePenalty;
            }
            if (TAC_CFG.candidateSortMode === "Count") {
                const sourceDifference = a.sourcePenalty - b.sourcePenalty;
                if (sourceDifference !== 0) return sourceDifference;
                const aCount = getValidTagCount(a.row);
                const bCount = getValidTagCount(b.row);
                if (aCount !== null || bCount !== null) {
                    if (aCount === null) return 1;
                    if (bCount === null) return -1;
                    const countDifference = bCount - aCount;
                    if (countDifference !== 0) return countDifference;
                }
                const scoreDifference = a.score - b.score;
                if (scoreDifference !== 0) return scoreDifference;
                return a.originalOrder - b.originalOrder;
            }
            const scoreDifference = a.score - b.score;
            if (scoreDifference !== 0) return scoreDifference;
            const countDifference = (Number(b.row[2]) || 0) - (Number(a.row[2]) || 0);
            if (countDifference !== 0) return countDifference;
            return String(a.row[0]).localeCompare(String(b.row[0]));
        });
        scored.forEach(item => {
            const t = item.row;
            let result = new AutocompleteResult(t[0].trim(), ResultType.tag);
            result.category = t[1];
            result.count = t[2];
            result.aliases = t[3];
            result.translation = t._translation || translations.get(result.text) || "";
            result.sourceType = t._sourceType || "tag";
            result.sourceTypes = t._sourceTypes || [result.sourceType];
            result.sourceFiles = t._sourceFiles || [];
            result.insertMode = t._insertMode || "tag";
            result.categoryScheme = t._categoryScheme || "danbooru";
            result.matchScore = item.score;
            result.substringOnly = substringOnly;
            result.sourcePriority = item.sourcePenalty;
            result.originalOrder = item.originalOrder;
            results.push(result);
        });

        // Add extras
        if (TAC_CFG.extra.extraFile) {
            let extraResults = [];

            extras.filter(row => scoreRow(row) < 99).forEach(e => {
                let result = new AutocompleteResult(e[0].trim(), ResultType.extra)
                result.category = e[1] || 0; // If no category is given, use 0 as the default
                result.meta = e[2] || "Custom tag";
                result.aliases = e[3] || "";
                result.translation = e[4] || translations.get(result.text) || "";
                result.substringOnly = substringOnly;
                extraResults.push(result);
            });

            if (TAC_CFG.extra.addMode === "Insert before") {
                results = extraResults.concat(results);
            } else {
                results = results.concat(extraResults);
            }
        }
    }

    // Guard for empty results
    if (!results || results.length === 0) {
        //console.log('No results found for "' + tagword + '"');
        hideResults(textArea);
        return;
    }

    // Sort again with frequency / usage count if enabled
    if (TAC_CFG.frequencySort) {
        // Split our results into a list of names and types
        const names = [], types = [];
        const aliasTypes = [ResultType.tag, ResultType.extra];
        const normalize = globalThis.TACJPCore?.normalizeSearch ?? (value => value);
        const needle = normalize(tagword.replace(/^\*/, ""), true);
        for (const r of results.slice(0, 2000)) {
            const name = r.type === ResultType.chant ? r.aliases : r.text;
            if (!TAC_CFG.frequencyIncludeAlias && aliasTypes.includes(r.type) && !normalize(name).includes(needle)) continue;
            names.push(name);
            types.push(r.type);
        }

        // Check if it's a negative prompt
        let textAreaId = getTextAreaIdentifier(textArea);
        let isNegative = textAreaId.includes("n");

        // Request use counts from the DB
        const counts = await getUseCounts(names, types, isNegative) || [];
        if (!isAutocompleteGenerationCurrent(textArea, generation)) return;

        // Pre-calculate weights to prevent duplicate work
        const countsByType = new Map();
        for (const entry of counts) {
            if (!countsByType.has(entry.type)) countsByType.set(entry.type, new Map());
            countsByType.get(entry.type).set(entry.name, entry.count);
        }
        const resultBiasMap = new Map();
        results.forEach(result => {
            const name = result.type === ResultType.chant ? result.aliases : result.text;
            const type = result.type;
            // Find matching pair from DB results
            const uses = countsByType.get(type)?.get(name) || 0;
            // Calculate & set weight
            const weight = calculateUsageBias(result, result.count, uses)
            resultBiasMap.set(result, weight);
        });
        // Actual sorting with the pre-calculated weights
        if (TAC_CFG.candidateSortMode === "Count") {
            const validCount = result => {
                if (result.sourceType !== "tag") return null;
                const value = result.count;
                if (value === null || value === undefined || value === "") return null;
                const parsed = Number(value);
                return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
            };
            const normalTags = results.filter(result => result.type === ResultType.tag);
            normalTags.sort((a, b) => {
                const sourceDifference = (Number(a.sourcePriority) || 0)
                    - (Number(b.sourcePriority) || 0);
                if (sourceDifference !== 0) return sourceDifference;
                const aCount = validCount(a);
                const bCount = validCount(b);
                if (aCount !== null || bCount !== null) {
                    if (aCount === null) return 1;
                    if (bCount === null) return -1;
                    const countDifference = bCount - aCount;
                    if (countDifference !== 0) return countDifference;
                    const usageDifference = (resultBiasMap.get(b) || 0)
                        - (resultBiasMap.get(a) || 0);
                    if (usageDifference !== 0) return usageDifference;
                }
                const matchDifference = (Number(a.matchScore) || 0)
                    - (Number(b.matchScore) || 0);
                if (matchDifference !== 0) return matchDifference;
                return (Number(a.originalOrder) || 0)
                    - (Number(b.originalOrder) || 0);
            });
            let index = 0;
            results = results.map(result => result.type === ResultType.tag
                ? normalTags[index++]
                : result);
        } else {
            const byUsage = (a, b) => {
                if (TAC_CFG.candidateSortMode !== "Legacy") {
                    const matchDifference = (a.matchScore || 0) - (b.matchScore || 0);
                    if (matchDifference !== 0) return matchDifference;
                }
                return resultBiasMap.get(b) - resultBiasMap.get(a);
            };
            if (TAC_CFG.candidateSortMode === "Prefix") {
                // Keep dedicated provider and extra-file slots in their requested positions.
                const rankedTags = results.filter(r => r.type === ResultType.tag).sort(byUsage);
                let i = 0;
                results = results.map(r => r.type === ResultType.tag ? rankedTags[i++] : r);
            } else {
                results.sort(byUsage);
            }
        }
    }

    const hitSummary = {total: results.length, exact: true};
    for (const candidate of resultCandidates || []) {
        if (candidate._tacjpHitCount === null) hitSummary.exact = false;
        else if (Number.isSafeInteger(candidate._tacjpHitCount)) hitSummary.total += candidate._tacjpHitCount - candidate.length;
    }

    // Apply the display limit after ranking, including normal tags from parsers.
    // Dedicated network/wildcard/embedding lists keep their own result policy.
    const normalTypes = [ResultType.tag, ResultType.extra];
    if (!TAC_CFG.showAllResults && (normalTags || results.some(result => normalTypes.includes(result.type)))) {
        let remaining = TAC_CFG.maxResults;
        results = results.filter(result => !normalTypes.includes(result.type) || remaining-- > 0);
        resultCountBeforeNormalTags = Math.min(resultCountBeforeNormalTags,
            results.filter(result => !normalTypes.includes(result.type)).length);
    }
    globalThis.TACJPFastSearchTiming?.mark("sort_done", timingSequence);

    if (!isAutocompleteGenerationCurrent(textArea, generation)) return;

    // Defer DOM rendering to next frame so input stays responsive
    requestAnimationFrame(() => {
        if (!isAutocompleteGenerationCurrent(textArea, generation)) return;

        addResultsToList(textArea, results, tagword, true, timingSequence, hitSummary);
        showResults(textArea);
        globalThis.TACJPFastSearchTiming?.mark("dom_done", timingSequence);
        if (globalThis.TACJPFastSearchTiming?.enabled()) {
            requestAnimationFrame(() => {
                globalThis.TACJPFastSearchTiming?.mark("raf_done", timingSequence);
                requestAnimationFrame(() => {
                    globalThis.TACJPFastSearchTiming?.mark("paint_done", timingSequence);
                    globalThis.TACJPFastSearchTiming?.finish(timingSequence);
                });
            });
        }
    });
}

const tagWeightWheelLast = new WeakMap();
const tagWeightComposingAreas = new WeakSet();
const autocompleteCompositionKeyPending = new WeakMap();
const TAG_WEIGHT_KEY_STEP = 0.05;
const TAG_WEIGHT_WHEEL_STEP = 0.1;

function canApplyTagWeightShortcut(textArea) {
    return isEnabled()
        && document.activeElement === textArea
        && !textArea.disabled
        && !textArea.readOnly
        && !tagWeightComposingAreas.has(textArea);
}

function getTagWeightShortcutResult(textArea, direction, step) {
    if (!canApplyTagWeightShortcut(textArea)) return false;

    const core = globalThis.TACJPCore;
    if (!core?.adjustTagWeight) return false;

    return core.adjustTagWeight(
        textArea.value,
        textArea.selectionStart,
        textArea.selectionEnd,
        direction,
        step,
    );
}

function applyTagWeightShortcut(textArea, result) {
    if (!result || !canApplyTagWeightShortcut(textArea)) return false;
    const doc = textArea.ownerDocument || document;
    if (typeof doc.execCommand !== "function") return false;
    const before = textArea.value;
    if (before === result.value) return false;
    const start = textArea.selectionStart, end = textArea.selectionEnd;
    const scrollTop = textArea.scrollTop, scrollLeft = textArea.scrollLeft;

    textArea.setSelectionRange(result.start, before.length - (result.value.length - result.end));
    try {
        // Native input also synchronizes the Gradio textbox; do not send it twice.
        doc.execCommand("insertText", false, result.replacement);
    } catch {
        textArea.setSelectionRange(start, end);
        textArea.scrollTop = scrollTop;
        textArea.scrollLeft = scrollLeft;
        return false;
    }
    const applied = textArea.value === result.value;
    textArea.setSelectionRange(applied ? result.start : start, applied ? result.end : end);
    textArea.scrollTop = scrollTop;
    textArea.scrollLeft = scrollLeft;
    if (!applied) return false;
    hideResults(textArea);
    return true;
}

function handleTagWeightKeydown(textArea, event) {
    if (
        event.isComposing
        || event.keyCode === 229
        || !event.ctrlKey
        || event.altKey
        || event.shiftKey
        || event.metaKey
    ) {
        return false;
    }

    let direction = 0;
    if (event.key === "ArrowUp") direction = 1;
    if (event.key === "ArrowDown") direction = -1;
    const result = direction
        ? getTagWeightShortcutResult(textArea, direction, TAG_WEIGHT_KEY_STEP)
        : null;
    if (!result || !applyTagWeightShortcut(textArea, result)) return false;

    event.preventDefault();
    event.stopPropagation();
    return true;
}

function handleTagWeightWheel(textArea, event) {
    if (
        !event.ctrlKey
        || event.altKey
        || event.shiftKey
        || event.metaKey
        || event.deltaY === 0
        || !canApplyTagWeightShortcut(textArea)
    ) {
        return false;
    }

    const direction = event.deltaY < 0 ? 1 : -1;
    const result = getTagWeightShortcutResult(
        textArea,
        direction,
        TAG_WEIGHT_WHEEL_STEP,
    );
    if (!result) return false;

    event.preventDefault();
    event.stopPropagation();

    const now = performance.now();
    const last = tagWeightWheelLast.get(textArea);
    if (last !== undefined && now - last < 70) return true;
    tagWeightWheelLast.set(textArea, now);

    return applyTagWeightShortcut(textArea, result);
}

function navigateInList(textArea, event) {
    if (tagWeightComposingAreas.has(textArea) || event.isComposing || event.keyCode === 229) return;
    if (autocompleteCompositionKeyPending.has(textArea)) {
        if (event.key === "Enter" || event.key === "Tab") return;
        autocompleteCompositionKeyPending.delete(textArea);
    }
    // Return if the function is deactivated in the UI or the current model is excluded due to white/blacklist settings
    if (!isEnabled()) return;

    let keys = TAC_CFG.keymap;

    // Close window if Home or End is pressed while not a keybinding, since it would break completion on leaving the original tag
    if ((event.key === "Home" || event.key === "End") && !Object.values(keys).includes(event.key)) {
        hideResults(textArea);
        return;
    }

    // All set keys that are not None or empty are valid
    // Default keys are: ArrowUp, ArrowDown, PageUp, PageDown, Home, End, Enter, Tab, Escape
    validKeys = Object.values(keys).filter(x => x !== "None" && x !== "");

    if (!validKeys.includes(event.key)) return;
    if (!isVisible(textArea)) return
    // Add modifier keys to base as text+.
    let modKey = "";
    if (event.ctrlKey) modKey += "Ctrl+";
    if (event.altKey) modKey += "Alt+";
    if (event.shiftKey) modKey += "Shift+";
    if (event.metaKey) modKey += "Meta+";
        modKey += event.key;

    oldSelectedTag = selectedTag;

    switch (modKey) {
        case keys["MoveUp"]:
            if (selectedTag === null) {
                selectedTag = resultCount - 1;
            } else {
                selectedTag = (selectedTag - 1 + resultCount) % resultCount;
            }
            break;
        case keys["MoveDown"]:
            if (selectedTag === null) {
                selectedTag = 0;
            } else {
                selectedTag = (selectedTag + 1) % resultCount;
            }
            break;
        case keys["JumpUp"]:
            if (selectedTag === null || selectedTag === 0) {
                selectedTag = resultCount - 1;
            } else {
                selectedTag = (Math.max(selectedTag - 5, 0) + resultCount) % resultCount;
            }
            break;
        case keys["JumpDown"]:
            if (selectedTag === null || selectedTag === resultCount - 1) {
                selectedTag = 0;
            } else {
                selectedTag = Math.min(selectedTag + 5, resultCount - 1) % resultCount;
            }
            break;
        case keys["JumpToStart"]:
            if (TAC_CFG.includeEmbeddingsInNormalResults &&
                selectedTag > resultCountBeforeNormalTags &&
                resultCountBeforeNormalTags > 0
            ) {
                selectedTag = resultCountBeforeNormalTags;
            } else {
                selectedTag = 0;
            }
            break;
        case keys["JumpToEnd"]:
            // Jump to the end of the list, or the end of embeddings if they are included in the normal results
            if (TAC_CFG.includeEmbeddingsInNormalResults &&
                selectedTag < resultCountBeforeNormalTags &&
                resultCountBeforeNormalTags > 0
            ) {
                selectedTag = Math.min(resultCountBeforeNormalTags, resultCount - 1);
            } else {
                selectedTag = resultCount - 1;
            }
            break;
        case keys["ChooseSelected"]:
            if (selectedTag !== null) {
                insertTextAtCursor(textArea, results[selectedTag], tagword);
            } else {
                hideResults(textArea);
                return;
            }
            break;
        case keys["ChooseFirstOrSelected"]:
            let withoutChoice = false;
            if (selectedTag === null) {
                selectedTag = 0;
                withoutChoice = true;
            } else if (TAC_CFG.wildcardCompletionMode === "To next folder level") {
                withoutChoice = true;
            }
            insertTextAtCursor(textArea, results[selectedTag], tagword, withoutChoice);
            break;
        case keys["Close"]:
            hideResults(textArea);
            break;
        default:
            if (event.ctrlKey || event.altKey || event.shiftKey || event.metaKey) return;
    }
    let moveKeys = [keys["MoveUp"], keys["MoveDown"], keys["JumpUp"], keys["JumpDown"], keys["JumpToStart"], keys["JumpToEnd"]];
    if (selectedTag === resultCount - 1 && moveKeys.includes(event.key)) {
        addResultsToList(textArea, results, tagword, false);
    }
    // Update highlighting
    if (selectedTag !== null)
        updateSelectionStyle(textArea, selectedTag, oldSelectedTag);

    // Prevent default behavior
    event.preventDefault();
    event.stopPropagation();
}

async function refreshTacTempFiles(api = false) {
    const reload = async () => {
        wildcardFiles = [];
        wildcardExtFiles = [];
        umiWildcards = [];
        embeddings = [];
        loras = [];
        lycos = [];
        modelKeywordDict.clear();
        await processQueue(QUEUE_FILE_LOAD, null);

        console.log("TAC: Refreshed temp files");
    }
    
    if (api) {
        await postTacAPI("tacapi/v1/refresh-temp-files");
        await reload();
    } else {
        setTimeout(async () => {
            await reload();
        }, 2000);
    }
}

async function refreshEmbeddings() {
    await postTacAPI("tacapi/v1/refresh-embeddings", null);
    embeddings = [];
    await processQueue(QUEUE_FILE_LOAD, null);
    console.log("TAC: Refreshed embeddings");
}

function addAutocompleteToArea(area) {
    // Return if autocomplete is disabled for the current area type in config
    let textAreaId = getTextAreaIdentifier(area);
    if ((!TAC_CFG.activeIn.img2img && textAreaId.includes("img2img"))
        || (!TAC_CFG.activeIn.txt2img && textAreaId.includes("txt2img"))
        || (!TAC_CFG.activeIn.negativePrompts && textAreaId.includes("n"))
        || (!TAC_CFG.activeIn.thirdParty && textAreaId.includes("thirdParty"))) {
        return;
    }

    // Only add listeners once
    if (!area.classList.contains('autocomplete')) {
        // Add our new element
        var resultsDiv = createResultsDiv(area);
        area.parentNode.insertBefore(resultsDiv, area.nextSibling);
        // Hide by default so it doesn't show up on page load
        hideResults(area);

        // Debounced handlers per textarea to avoid shared timeout interference
        const autocompleteDelay = Math.min(TAC_CFG.delayTime, 50);
        const debouncedAutocomplete = debounce((generation) => {
            globalThis.TACJPFastSearchTiming?.mark("search_start");
            return autocomplete(area, area.value, null, generation);
        }, autocompleteDelay, {
            scheduled: timing => {
                globalThis.TACJPFastSearchTiming?.debounceScheduled(timing);
            },
            fired: timing => {
                globalThis.TACJPFastSearchTiming?.debounceFired(timing);
                globalThis.TACJPFastSearchTiming?.mark("debounce_end");
            },
        });
        const debouncedUpdateRuby = debounce(() => updateRuby(area, area.value), 300);

        // Add autocomplete event listener
        area.addEventListener('input', async (e) => {
            // Cancel autocomplete itself if the event has no inputType (e.g. because it was triggered by the updateInput() function)
            if (!e.inputType && !tacSelfTrigger) return;
            tacSelfTrigger = false;
            const generation = nextAutocompleteGeneration(area);
            hideResults(area);
            if (e.isComposing || tagWeightComposingAreas.has(area)) {
                debouncedAutocomplete.cancel();
                debouncedUpdateRuby.cancel();
                return;
            }
            globalThis.TACJPFastSearchTiming?.input();
            if (globalThis.TACJPFastSearchTiming?.enabled()) {
                queueMicrotask(() => {
                    globalThis.TACJPFastSearchTiming?.mark("input_event_end");
                });
                setTimeout(() => {
                    globalThis.TACJPFastSearchTiming?.mark("main_thread_available");
                }, 0);
            }

            const isDelete = e.inputType === 'deleteContentBackward' || e.inputType === 'deleteContentForward';

            // Skip heavy translation update on delete to prevent lag.
            // Run autocomplete immediately on delete (no debounce) so the dropdown
            // stays perfectly in sync while backspacing; the indexed search is fast
            // enough that this doesn't cause noticeable lag on modern devices.
            if (!isDelete) {
                debouncedUpdateRuby();
                await debouncedAutocomplete(generation);
            } else {
                debouncedAutocomplete.cancel();
                globalThis.TACJPFastSearchTiming?.mark("debounce_end");
                globalThis.TACJPFastSearchTiming?.mark("search_start");
                await autocomplete(area, area.value, null, generation);
            }
            checkKeywordInsertionUndo(area, e);
        });
        // Add focusout event listener
        area.addEventListener('focusout', debounce(() => {
            nextAutocompleteGeneration(area);
            if (!hideBlocked)
                hideResults(area);
        }, 400));
        // Add up and down arrow event listener
        area.addEventListener('keydown', (e) => {
            if (handleTagWeightKeydown(area, e)) return;
            navigateInList(area, e);
        });
        area.addEventListener(
            'wheel',
            (e) => handleTagWeightWheel(area, e),
            {passive: false},
        );
        area.addEventListener('compositionstart', () => {
            tagWeightComposingAreas.add(area);
            autocompleteCompositionKeyPending.delete(area);
            nextAutocompleteGeneration(area);
            debouncedAutocomplete.cancel();
            debouncedUpdateRuby.cancel();
            hideResults(area);
        });
        // CompositionEnd fires after the user has finished IME composing
        // We need to block hide here to prevent the enter key from insta-closing the results
        area.addEventListener('compositionend', () => {
            tagWeightComposingAreas.delete(area);
            const generation = nextAutocompleteGeneration(area);
            autocompleteCompositionKeyPending.set(area, generation);
            debouncedUpdateRuby();
            void debouncedAutocomplete(generation);
            hideBlocked = true;
            setTimeout(() => {
                hideBlocked = false;
                if (autocompleteCompositionKeyPending.get(area) === generation) {
                    autocompleteCompositionKeyPending.delete(area);
                }
            }, 100);
        });
        area.addEventListener('keyup', e => {
            if (!tagWeightComposingAreas.has(area) && (e.key === "Enter" || e.key === "Tab" || e.keyCode === 229)) {
                autocompleteCompositionKeyPending.delete(area);
            }
        });

        // Add class so we know we've already added the listeners
        area.classList.add('autocomplete');
    }
}

function bindTacApplySettingsButtons() {
    // Add event listener to apply settings button so we can mirror the changes to our internal config
    // Forge Neo and classic Forge use different settings button IDs.
    const applySettingsButtons = new Set([
        gradioApp().querySelector("#settings_submit"),
        gradioApp().querySelector("#settings > .save"),
        gradioApp().querySelector("#settings .save"),
    ].filter(Boolean));
    applySettingsButtons.forEach(applySettingsButton => {
        if (applySettingsButton.dataset.tacListener === "1") return;
        applySettingsButton.dataset.tacListener = "1";
        applySettingsButton.addEventListener("click", () => {
            // Wait for the WebUI to update the global opts object.
            setTimeout(async () => { await syncOptions(); }, 500);
        });
    });
}

function bindTacMountedUi() {
    if (!TAC_CFG || tacLoading) return;
    getTextAreas().forEach(addAutocompleteToArea);
    bindTacApplySettingsButtons();
}

const tacLazyUi = typeof onElementMounted === "function" && typeof onAfterUiUpdate === "function";
if (tacLazyUi) {
    onAfterUiUpdate(bindTacMountedUi);
}

// One-time setup, triggered from onUiUpdate
async function setup() {
    // Load external files needed by completion extensions (parallel for speed)
    await processQueueParallel(QUEUE_FILE_LOAD, null);

    // Find all textareas
    let textAreas = getTextAreas();

    // Add mutation observer to accordions inside a base that has onDemand set to true
    addOnDemandObservers(addAutocompleteToArea);

    bindTacApplySettingsButtons();
    // Add change listener to our quicksettings to change our internal config without the apply button for them
    let quicksettings = gradioApp().querySelector('#quicksettings');
    let commonQueryPart = "[id^=setting_tac] > label";
    quicksettings?.querySelectorAll(`${commonQueryPart} input, ${commonQueryPart} textarea, ${commonQueryPart} select`).forEach(e => {
        e.addEventListener("change", () => {
            setTimeout(async () => { 
                await syncOptions();
            }, 500);
        });
    });
    quicksettings?.querySelectorAll(`[id^=setting_tac].gradio-dropdown input`).forEach(e => {
        observeElement(e, "value", () => {
            setTimeout(async () => { 
                await syncOptions();
            }, 500);
        })
    });
    // Listener for internal temp files refresh button
    gradioApp().querySelector("#refresh_tac_refreshTempFiles")?.addEventListener("click", refreshTacTempFiles);

    // Also add listener for external network refresh button (plus triggering python code)
    let alreadyAdded = new Set();
    ["#img2img_extra_refresh", "#txt2img_extra_refresh", ".extra-network-control--refresh"].forEach(e => {
        const elems = gradioApp().querySelectorAll(e);
        elems.forEach(elem => {
            if (!elem || alreadyAdded.has(elem)) return;

            alreadyAdded.add(elem);
            elem.addEventListener("click", ()=>{
                refreshTacTempFiles(true);
            });
        });
    })

    // Add mutation observer for the model hash text to also allow hash-based blacklist again
    let modelHashText = gradioApp().querySelector("#sd_checkpoint_hash");
    updateModelName();
    if (modelHashText) {
        currentModelHash = modelHashText.title
        updateAnimaCheckpointStatus();
        let modelHashObserver = new MutationObserver((mutationList, observer) => {
            for (const mutation of mutationList) {
                if (mutation.type === "attributes" && mutation.attributeName === "title") {
                    currentModelHash = mutation.target.title;
                    updateModelName();
                    updateAnimaCheckpointStatus();
                    refreshEmbeddings();
                }
            }
        });
        modelHashObserver.observe(modelHashText, { attributes: true });
    }

    // Not found, we're on a page without prompt textareas
    if (textAreas.every(v => v === null || v === undefined)) return;
    // Already added or unnecessary to add
    if (gradioApp().querySelector('.autocompleteParent.p')) {
        if (gradioApp().querySelector('.autocompleteParent.n') || !TAC_CFG.activeIn.negativePrompts) {
            return;
        }
    } else if (!TAC_CFG.activeIn.txt2img && !TAC_CFG.activeIn.img2img) {
        return;
    }

    textAreas.forEach(area => addAutocompleteToArea(area));

    // Add style to dom
    let acStyle = document.createElement('style');
    let mode = (document.querySelector(".dark") || gradioApp().querySelector(".dark")) ? 0 : 1;
    // Check if we are on webkit
    let browser = navigator.userAgent.toLowerCase().indexOf('firefox') > -1 ? "firefox" : "other";

    let css = autocompleteCSS;
    // Replace vars with actual values (can't use actual css vars because of the way we inject the css)
    Object.keys(styleColors).forEach((key) => {
        css = css.replaceAll(`var(${key})`, styleColors[key][mode]);
    })
    Object.keys(browserVars).forEach((key) => {
        css = css.replaceAll(`var(${key})`, browserVars[key][browser]);
    })

    if (acStyle.styleSheet) {
        acStyle.styleSheet.cssText = css;
    } else {
        acStyle.appendChild(document.createTextNode(css));
    }
    document.head.appendChild(acStyle);

    // Callback
    await processQueue(QUEUE_AFTER_SETUP, null);

    // Tags are loaded lazily on first prompt interaction.
    createTacStatusDot();
    if (tagsLoaded) {
        updateTacStatusDot('ready');
    }
}

// ------------------------------------------------------------------
// Status dot inside the toolbar below Generate (right side, absolute)
// ------------------------------------------------------------------
let tacStatusDot = null;

function createTacStatusDot() {
    const toolbar = gradioApp().querySelector('#txt2img_tools');
    if (!toolbar || toolbar.querySelector('.tac-status-dot')) return;

    // Ensure toolbar is a positioning context
    if (getComputedStyle(toolbar).position === 'static') {
        toolbar.style.position = 'relative';
    }

    const dot = document.createElement('span');
    dot.className = 'tac-status-dot';
    dot.title = 'TagComplete Neo Multi-CSV: Loading tags...';
    dot.style.cssText = `
        position: absolute !important;
        right: 8px !important;
        top: 50% !important;
        transform: translateY(-50%) !important;
        width: 10px !important;
        height: 10px !important;
        min-width: 10px !important;
        max-width: 10px !important;
        border-radius: 50% !important;
        background: #f59e0b !important;
        box-shadow: 0 0 5px rgba(245,158,11,0.8) !important;
        border: 2px solid rgba(255,255,255,0.15) !important;
        transition: background 0.3s, box-shadow 0.3s !important;
        pointer-events: none !important;
        z-index: 10 !important;
        flex: none !important;
    `;
    toolbar.appendChild(dot);
    tacStatusDot = dot;
}

function updateTacStatusDot(state) {
    if (!tacStatusDot) return;
    switch (state) {
        case 'ready':
            tacStatusDot.style.background = '#22c55e';
            tacStatusDot.style.boxShadow = '0 0 5px rgba(34, 197, 94, 0.8)';
            tacStatusDot.title = 'TagComplete Neo Multi-CSV: Ready';
            break;
        case 'error':
            tacStatusDot.style.background = '#ef4444';
            tacStatusDot.style.boxShadow = '0 0 5px rgba(239, 68, 68, 0.8)';
            tacStatusDot.title = 'TagComplete Neo Multi-CSV: Error loading tags';
            break;
        default:
            tacStatusDot.style.background = '#f59e0b';
            tacStatusDot.style.boxShadow = '0 0 5px rgba(245, 158, 11, 0.8)';
            tacStatusDot.title = 'TagComplete Neo Multi-CSV: Loading tags...';
    }
}
var tacLoading = false;
onUiUpdate(async () => {
    if (tacLoading) return;
    if (Object.keys(opts).length === 0) return;
    // If TAC was already initialized but the DOM was cleared (e.g. after a Forge Neo server
    // restart where the browser reconnects without a full page reload), reset state so we
    // can re-initialize cleanly. Fixes: no init on 2nd WebUI launch (#328).
    // Gradio 6 can remove every prompt when switching tabs. Keep the loaded dictionaries.
    if (!tacLazyUi && TAC_CFG && !gradioApp().querySelector('.autocompleteParent')) {
        TAC_CFG = null;
        allTags = [];
        tagsLoaded = false;
        embeddings = [];
        loras = [];
        lycos = [];
    }
    if (TAC_CFG) return;
    tacLoading = true;
    // Get our tag base path from the temp file.
    // .trim() guards against any trailing whitespace/newline (#302 hardening).
    tagBasePath = (await readFile(`tmp/tagAutocompletePath.txt`))?.trim();
    // Load config from webui opts
    await syncOptions();
    // Await setup() so tacLoading stays true until fully done (#328).
    await setup();
    tacLoading = false;
});
