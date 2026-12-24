#!/usr/bin/env python3
"""Draw divergence cards so ideation does not collapse to the model's defaults.

Models cannot be random on request; this script is the external source of variety.
Print the seed in the brief so a draw can be reproduced.

Usage:
  python3 -I seed.py                              # fresh random draw
  python3 -I seed.py --seed 4127                  # reproduce a draw
  python3 -I seed.py --matrix "sculpt,frame,curate,place" [--surfaces 10]
  python3 -I seed.py --domains 4 --lenses 3 --constraints 2 --operators 3 --tensions 1
"""
import argparse, json, os, random, secrets

HERE = os.path.dirname(os.path.abspath(__file__))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--seed", type=int, default=None)
    ap.add_argument("--domains", type=int, default=3)
    ap.add_argument("--lenses", type=int, default=3)
    ap.add_argument("--constraints", type=int, default=2)
    ap.add_argument("--operators", type=int, default=3)
    ap.add_argument("--tensions", type=int, default=1)
    ap.add_argument("--matrix", default="", help="comma-separated brand verbs to cross with shuffled surfaces")
    ap.add_argument("--surfaces", type=int, default=8, help="how many surfaces go into the matrix")
    a = ap.parse_args()

    decks = json.load(open(os.path.join(HERE, "decks.json"), encoding="utf-8"))
    seed = a.seed if a.seed is not None else secrets.randbits(31)
    rng = random.Random(seed)

    def draw(name, n):
        pool = decks[name]
        return rng.sample(pool, min(max(n, 0), len(pool)))

    out = [f"# Seed pack · seed {seed}", "",
           "Use every card for one round of ideas. A card may be rejected only with a written reason.", ""]
    sections = [("Distant domains: \"how would a [domain] expert present our verb?\"", "domains", a.domains),
                ("Lenses: questions to ask about the brand", "lenses", a.lenses),
                ("Constraints: obey for one full round", "constraints", a.constraints),
                ("Operators: apply to your three best cells", "operators", a.operators),
                ("Tension to dramatise", "tensions", a.tensions)]
    for title, deck, n in sections:
        cards = draw(deck, n)
        if cards:
            out += [f"## {title}"] + [f"- {c}" for c in cards] + [""]

    verbs = [v.strip() for v in a.matrix.split(",") if v.strip()]
    if verbs:
        surfaces = draw("surfaces", a.surfaces)  # shuffled order on purpose: do not start with the hero
        out += [f"## Verb × Surface matrix ({len(verbs)} × {len(surfaces)} = {len(verbs) * len(surfaces)} cells)",
                "Fill every cell literally: \"<surface> <verb>s using <material/shape>\". Score later, not now.", "",
                "| Surface | " + " | ".join(verbs) + " |",
                "|---|" + "---|" * len(verbs)]
        out += [f"| {s} | " + " | ".join("…" for _ in verbs) + " |" for s in surfaces]
        out.append("")
    print("\n".join(out))


if __name__ == "__main__":
    main()
