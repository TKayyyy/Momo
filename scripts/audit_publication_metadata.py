"""Record manually verified venue evidence separately from method/implementation review."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RANK_URLS = {
    "security":"https://portal.core.edu.au/conf-ranks/?search=security&by=all&source=ICORE2026&sort=arank&page=1",
    "neurips":"https://portal.core.edu.au/conf-ranks/?search=Neural&by=all&source=ICORE2026&sort=arank&page=1",
    "acl":"https://portal.core.edu.au/conf-ranks/?search=Computational+Linguistics&by=all&source=ICORE2026&sort=arank&page=1",
    "sacmat":"https://portal.core.edu.au/conf-ranks/?search=SACMAT&by=all&source=ICORE2026&sort=arank&page=1",
}

def record(venue,year,status,rank,role,evidence,rank_source=None,note=""):
    return dict(venue=venue,publication_year=year,status=status,venue_rank=rank,
        reference_role=role,publication_evidence=evidence,
        rank_evidence=RANK_URLS.get(rank_source),notes=note)

VERIFIED = {
    "datasentinel":record("IEEE Symposium on Security and Privacy",2025,"published","A*","primary_published",
        ["https://ieeexplore.ieee.org/abstract/document/11023476/metrics"],"security"),
    "promptlocate":record("IEEE Symposium on Security and Privacy",2026,"published","A*","primary_published",
        ["https://ieeexplore.ieee.org/abstract/document/11573506",
         "https://www.ieee-security.org/TC/SP2026/accepted-papers.html"],"security"),
    "struq":record("USENIX Security Symposium",2025,"published","A*","primary_published",
        ["https://www.usenix.org/conference/usenixsecurity25/presentation/chen-sizhe"],"security",
        "Official proceedings list pages 2383-2400. Short Presentation is the presentation category, not an absence of a proceedings paper."),
    "secalign":record("ACM SIGSAC Conference on Computer and Communications Security",2025,
        "published","A*","primary_published",
        ["https://dl.acm.org/doi/10.1145/3719027.3744836","https://sizhe-chen.github.io/publications.html"],
        "security","ACM page returned 403 to the fetcher; author publication list confirms CCS and links the publisher DOI."),
    "task-shield":record("ACL",2025,"published","A*","primary_published",
        ["https://aclanthology.org/2025.acl-long.1435/"],"acl",
        "Main proceedings, Volume 1: Long Papers; not Findings."),
    "agentdojo":record("NeurIPS",2024,"published","A*","primary_published",
        ["https://papers.nips.cc/paper_files/paper/2024/hash/97091a5177d8dc64b1da8bf3e1f6fb54-Abstract-Datasets_and_Benchmarks_Track.html"],
        "neurips","Datasets and Benchmarks Track. Rank belongs to NeurIPS, not an independently ranked track."),
    "fides":record("NeurIPS",2026,"accepted_upcoming_conference","A*","primary_accepted",
        ["https://neurips.cc/Downloads/2026",
         "https://www.microsoft.com/en-us/research/publication/securing-ai-agents-with-information-flow-control/",
         "https://ajpaverd.org/"],"neurips",
        "Acceptance announced by an author in September 2026; official NeurIPS downloads lists the title. Conference/publication scheduled for December 2026, after the 2026-11-26 audit date."),
    "camel":record("IEEE Conference on Secure and Trustworthy Machine Learning (SaTML)",2026,
        "published",None,"supplementary_published",
        ["https://ieeexplore.ieee.org/abstract/document/11691650/authors"],None,
        "DOI 10.1109/SaTML68715.2026.00040. No matching entry found in the verified ICORE2026 SaTML query; rank remains unverified. Peer-reviewed publication and rank are separate questions."),
    "critical-evaluation":record("ACM Symposium on Access Control Models and Technologies (SACMAT)",2026,
        "published","C","supplementary_published",
        ["https://dl.acm.org/doi/10.1145/3750555.3811884",
         "https://people.duke.edu/~zg70/SecureFoundationModel.html"],"sacmat",
        "Published title appends [Dataset/Tool Paper]. Author confirms SACMAT 2026; publisher fetch returned 403. ICORE2026 portal returned C, not a guessed historical rank."),
    "injecagent":record("Findings of ACL",2024,"published",None,"supplementary_published",
        ["https://aclanthology.org/2024.findings-acl.624/"],None,
        "Peer-reviewed Findings publication. Do not automatically label it ACL main-conference A*."),
    "longpibench":record("Findings of EMNLP",2026,"published",None,"supplementary_published",
        ["https://aclanthology.org/2026.findings-emnlp.1510/"],None,
        "Peer-reviewed Findings publication. No separate Findings rank verified; do not transfer the main EMNLP rank."),
    "progent":record(None,None,"peer_reviewed_venue_not_verified",None,"supplementary_unverified",
        ["https://arxiv.org/abs/2504.11703","https://jxhe.info/"],None,
        "Author publication listing describes an arXiv preprint. No verified accepted/published venue in this audit; this is not a claim that no such publication exists."),
    "rope":record(None,None,"peer_reviewed_venue_not_verified",None,"supplementary_unverified",
        ["https://arxiv.org/abs/2608.27496"],None,
        "Retain method and code review for comparison; do not treat repository availability or arXiv submission as peer-review evidence."),
    "design-patterns":record(None,None,"peer_reviewed_venue_not_verified",None,"supplementary_unverified",
        ["https://arxiv.org/abs/2506.08837"],None,
        "Useful architectural background; no verified peer-reviewed venue in this audit."),
    "spotlighting":record(None,None,"peer_reviewed_venue_not_verified",None,"supplementary_unverified",
        ["https://www.microsoft.com/en-us/research/publication/defending-against-indirect-prompt-injection-attacks-with-spotlighting/"],
        None,"Microsoft Research publication page labels the work ArXiv, March 2024. No ranked peer-reviewed venue verified."),
    "ignored-not-refused":record(None,None,"peer_reviewed_venue_not_verified",None,"supplementary_unverified",
        ["https://arxiv.org/abs/2610.23254"],None,
        "Recent preprint; no verified peer-reviewed venue in this audit."),
}

def main():
    path=ROOT/"research/core-study.json"
    study=json.loads(path.read_text(encoding="utf-8"))
    if {p["id"] for p in study["papers"]} != set(VERIFIED):
        raise ValueError("Paper inventory changed; revise the manual audit")
    rows=[]
    for paper in study["papers"]:
        paper["publication_audit"]=VERIFIED[paper["id"]]
        rows.append({"id":paper["id"],"title":paper["title"],**VERIFIED[paper["id"]]})
    report={
        "checked_on":"2026-11-26",
        "ranking_system":"ICORE2026 conference rankings",
        "ranking_scope":"Rank applies to the venue, not the individual paper, its correctness, or every associated workshop/Findings series. These are current 2026 venue ranks, not reconstructed ranks at each paper's publication date.",
        "evidence_policy":"Use publisher proceedings, official conference/ACL records and author publication/acceptance statements. arXiv, a DOI for arXiv, repository availability and author reputation alone do not prove peer review.",
        "selection_policy":"Use verified published A*/A venues as primary scientific foundations. Track accepted upcoming papers separately. Preserve unverified preprints and lower/unverified-rank publications as supplementary references, not equivalent evidence.",
        "counts":{role:sum(r["reference_role"]==role for r in rows) for role in [
            "primary_published","primary_accepted","supplementary_published","supplementary_unverified"]},
        "rank_sources":RANK_URLS,
        "papers":rows,
        "implementation_boundary":"This audit changes literature priority only. It does not implement, train, reproduce, or validate the algorithms in the papers.",
    }
    (ROOT/"research/publication-audit.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
    study["publication_quality_policy"]="See research/publication-audit.json. Prioritize verified published A*/A sources; accepted upcoming papers and unverified/supplementary works are explicitly separated."
    path.write_text(json.dumps(study,ensure_ascii=False,indent=2),encoding="utf-8")
    print(json.dumps({"papers":len(rows),**report["counts"]},indent=2))

if __name__=="__main__": main()
