"""models.json integrity check. Path resolved relative to this script; runs on any machine / CI."""
import collections
import json
from pathlib import Path

p = Path(__file__).resolve().parent / "models.json"
d = json.loads(p.read_text(encoding="utf-8"))
ms = d["models"]
print("JSON OK  models=%d" % len(ms))

ids = [m["model_id"] for m in ms]
dup = [k for k, v in collections.Counter(ids).items() if v > 1]
print("duplicate ids:", dup or "none")

valid_lic = set(d["license_legends"].keys())
valid_src = {"open_weights", "api_only", "research_code"}
valid_route = {"main", "lab", "internal-only"}
valid_tier = set(d["usability_tiers"].keys())
bad = []
for m in ms:
    if m["license"] not in valid_lic:
        bad.append((m["model_id"], "license", m["license"]))
    if m["source"] not in valid_src:
        bad.append((m["model_id"], "source", m["source"]))
    if m["product_route"] not in valid_route:
        bad.append((m["model_id"], "route", m["product_route"]))
    if m["usability_tier"] not in valid_tier:
        bad.append((m["model_id"], "tier", m["usability_tier"]))
    if not m.get("sources"):
        bad.append((m["model_id"], "sources", "empty"))
    for req in ("display_name", "org", "params", "capability", "domain",
                "deploy", "vram_estimate", "inference_stack", "confidence", "verified_on"):
        if req not in m:
            bad.append((m["model_id"], "missing-field", req))
print("violations:", bad or "none")

print()
print("--- license distribution ---")
for k, v in collections.Counter(m["license"] for m in ms).most_common():
    print("  %-16s %d" % (k, v))

print()
print("--- unverified (NOT for commercial decisions) ---")
for m in ms:
    if m["license"] == "unverified":
        print("  %-28s %s" % (m["model_id"], m["display_name"]))

print()
print("--- commercial_use = no ---")
for m in ms:
    if m["commercial_use"] == "no":
        print("  %-28s %s" % (m["model_id"], m.get("license_note", "")[:70]))

print()
print("--- tier A (self-deployable mainline) ---")
for m in ms:
    if m["usability_tier"] == "A":
        print("  %-28s %-8s %s" % (m["model_id"], m["license"], m["vram_estimate"][:36]))

print()
print("--- org distribution ---")
for k, v in collections.Counter(m["org"] for m in ms).most_common():
    print("  %-18s %d" % (k, v))
