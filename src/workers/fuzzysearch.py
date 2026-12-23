"""Stand-in for fuzzysearch (only needed by quran_transcript's text search, which this app does not use)."""
def find_near_matches(*a, **k):
    raise NotImplementedError("fuzzysearch is not available in the browser build")

