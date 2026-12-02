from training.research_data import canonical, digest, shingles, simhash

def lineage_keys(row):
    provenance = row.get("provenance", {})
    meta = provenance.get("upstream_metadata", {})
    return {str(meta.get(k) or "").split("#dup")[0] for k in ("id", "group_id", "translation_of_id")} - {""}


class ProtectedIndex:
    """Exact normalization, upstream lineage and approximate near-copy exclusion."""
    def __init__(self, rows):
        self.exact = {digest(canonical(r["text"])) for r in rows}
        self.lineage = set().union(*(lineage_keys(r) for r in rows))
        self.bands, self.features = {}, []
        for row in rows:
            parts = shingles(row["text"])
            signature = simhash(parts)
            i = len(self.features)
            self.features.append((signature, parts))
            for key in self.keys(signature):
                self.bands.setdefault(key, []).append(i)

    @staticmethod
    def keys(signature):
        return [(band, signature >> (band * 13) & (4095 if band == 4 else 8191)) for band in range(5)]

    def near(self, text):
        parts = shingles(text)
        signature = simhash(parts)
        candidates = {i for key in self.keys(signature) for i in self.bands.get(key, [])}
        for i in candidates:
            other, features = self.features[i]
            union = parts | features
            if (signature ^ other).bit_count() <= 4 and union and len(parts & features) / len(union) >= .8:
                return True
        return False
