"""Build src/packs/en-es.json from openly licensed sources.

Sources (both CC BY-SA 4.0, see NOTICE):
  - English frequency: hermitdave/FrequencyWords, content/2018/en/en_50k.txt
  - English <-> Spanish translations: WikDict en-es and es-en (Wiktionary via DBnary)

Usage: python3 scripts/build_pack.py <en_50k.txt> <en-es.sqlite3> <es-en.sqlite3>
Download the sqlite files from https://download.wikdict.com/dictionaries/sqlite/2/
"""
import json, re, sqlite3, sys
from collections import defaultdict

BANDS = [300, 300, 500, 700, 900, 1300]  # words per level, most frequent first
KEEP_POS = {"Noun", "Adjective"}  # verbs and function words break sentences when swapped alone
WORD = re.compile(r"^[a-z]{3,}$")
TARGET = re.compile(r"^[a-záéíóúüñ]{2,}$")
# Function and modal words that Wiktionary also lists as nouns ("will", "even").
STOP = {"will", "even", "well", "may", "might", "can", "must", "shall", "like", "just", "still", "mean", "kind", "sort", "pretty", "fine", "sure", "lot", "bit", "okay", "yes", "hey", "too", "own"}


# The frequency list comes from film subtitles; keep swaps safe for any page.
PROFANITY = {"fucked", "fuck", "shit", "bitch", "damn", "bloody", "ass", "bastard", "dick", "cock", "pussy", "whore", "slut", "crap", "hell", "piss", "screwed"}


def round_trips(back, target, word):
    """The Spanish word must translate back to the English word as a first sense."""
    rows = back.execute(
        "SELECT trans_list FROM translation WHERE written_rep = ? AND is_good = 1", (target,)
    ).fetchall()
    return any(r[0].split(" | ")[0].strip() == word for r in rows)


def best_translation(db, back, word):
    if word in STOP or word in PROFANITY or word.endswith("ing"):
        return None
    rows = db.execute(
        "SELECT lexentry, trans_list, score, importance FROM translation"
        " WHERE written_rep = ? AND is_good = 1",
        (word,),
    ).fetchall()
    if not rows:
        return None
    importance = defaultdict(float)
    for lex, _, _, imp in rows:
        importance[lex] = max(importance[lex], imp or 0)
    ranked = sorted(importance.items(), key=lambda kv: -kv[1])
    top_lex, top_imp = ranked[0]
    pos = top_lex.split("__")[1] if "__" in top_lex else ""
    if pos not in KEEP_POS or (word.endswith("ed") and pos != "Adjective"):
        return None
    # Skip words whose other parts of speech are nearly as common ("light", "left").
    if len(ranked) > 1 and ranked[1][1] * 2 > top_imp:
        return None
    votes = defaultdict(float)
    for lex, trans, score, _ in rows:
        if lex != top_lex:
            continue
        for rank, t in enumerate(trans.split(" | ")):
            votes[t.strip()] += (score or 0) / (rank + 1)
    target = max(votes, key=votes.get)
    ok = TARGET.match(target) and target != word and round_trips(back, target, word)
    return target if ok else None


def main(freq_path, db_path, back_path):
    db, back = sqlite3.connect(db_path), sqlite3.connect(back_path)
    entries, total = [], sum(BANDS)
    with open(freq_path, encoding="utf-8") as f:
        for line in f:
            word = line.split(" ")[0]
            if not WORD.match(word):
                continue
            target = best_translation(db, back, word)
            if target:
                entries.append((word, target))
            if len(entries) == total:
                break
    out, i = [], 0
    for band, size in enumerate(BANDS, start=1):
        for source, target in entries[i : i + size]:
            out.append({"source": source, "target": target, "level": band})
        i += size
    json.dump(out, open("src/packs/en-es.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(f"wrote {len(out)} entries")


if __name__ == "__main__":
    main(*sys.argv[1:])
