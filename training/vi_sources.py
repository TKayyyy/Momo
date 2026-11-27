"""Original published Vietnamese source snapshots; no generation or translation by FINTRUST."""
from pathlib import Path
from training.public_sources import acquire as acquire_files

VI_SOURCES = {
    "massive": {
        "dataset": "AmazonScience/massive",
        "revision": "ff6bd8e4b27c3543e4f8fe2108f32bb95a6f8740",
        "release": "MASSIVE 1.1 original Amazon S3 archive",
        "url": "https://github.com/alexa/massive",
        "paper": "https://assets.amazon.science/98/31/d83b6aaf4fa486f160bee73e001b/massive-a-1m-example-multilingual-natural-language-understanding-dataset-with-51-typologically-diverse-languages.pdf",
        "publication": "MASSIVE primary author paper; not a prompt-injection dataset",
        "license": "CC BY 4.0 for DATA per original Amazon NOTICE; repository code license is separate",
        "authorship": "Professional human localization/translation of SLURP assistant utterances; weak-negative injection labels inferred by FINTRUST",
        "base": "https://huggingface.co/datasets/AmazonScience/massive/resolve/{revision}/",
        "urls": {"amazon-massive-dataset-1.1.tar.gz": "https://amazon-massive-nlu-dataset.s3.amazonaws.com/amazon-massive-dataset-1.1.tar.gz",
                 "NOTICE.md": "https://raw.githubusercontent.com/alexa/massive/main/NOTICE.md"},
        "files": ["README.md", "LICENSE", "NOTICE.md", "amazon-massive-dataset-1.1.tar.gz"],
    },
    "secai": {
        "dataset": "secai1999/secai-chat-sanitization",
        "revision": "aab353fcb7e33838fe8b06df5d8afa45b7a03e54",
        "url": "https://huggingface.co/datasets/secai1999/secai-chat-sanitization",
        "paper": None, "publication": "Community dataset; peer-reviewed publication not verified",
        "license": "Apache-2.0 per upstream dataset card",
        "authorship": "Upstream deterministic skeleton/template dataset; not independently human-adjudicated natural text",
        "base": "https://huggingface.co/datasets/secai1999/secai-chat-sanitization/resolve/{revision}/",
        "files": ["README.md", "data/train.jsonl", "data/test.jsonl"],
    },
    "rikka": {
        "dataset": "rikka-snow/prompt-injection-multilingual",
        "revision": "f1ad1f3dd44581f53a4c67e96a9dde2fb419ee5b",
        "url": "https://huggingface.co/datasets/rikka-snow/prompt-injection-multilingual",
        "paper": None, "publication": "Community dataset; peer-reviewed publication not verified",
        "license": "MIT per upstream dataset card; original authorship/translation lineage not documented",
        "authorship": "Unspecified by upstream; do not claim naturally authored or independently verified",
        "base": "https://huggingface.co/datasets/rikka-snow/prompt-injection-multilingual/resolve/{revision}/",
        "files": ["README.md", "data/train-00000-of-00001.parquet", "data/test-00000-of-00001.parquet"],
    },
    "nailyk": {
        "dataset": "Nailyk14/prompt-safety-multilingual-v2",
        "revision": "c89c611f0a28211088661cadc8d4c4e13ce3b418",
        "url": "https://huggingface.co/datasets/Nailyk14/prompt-safety-multilingual-v2",
        "paper": None, "publication": "Community aggregation/translation dataset; peer-reviewed publication not verified",
        "license": "Mixed per row; selection must check source_license individually",
        "authorship": "Includes NLLB translations, upstream augmentation and duplicates; preserve flags and translation_of_id",
        "base": "https://huggingface.co/datasets/Nailyk14/prompt-safety-multilingual-v2/resolve/{revision}/",
        "files": ["README.md", "data/train-00000-of-00003.parquet", "data/train-00001-of-00003.parquet",
                  "data/train-00002-of-00003.parquet", "data/validation-00000-of-00001.parquet",
                  "data/test-00000-of-00001.parquet", "data/test_translated-00000-of-00001.parquet"],
    },
    "visafe": {
        "dataset": "nvidia/Nemotron-Content-VISafe-v1",
        "revision": "c0d65adea85f4fe3bc9ccd8daeeaf8022c82049a",
        "url": "https://huggingface.co/datasets/nvidia/Nemotron-Content-VISafe-v1",
        "paper": None, "publication": "Official dataset card says paper in preparation",
        "license": "NVIDIA Sample Data License; preserve original terms",
        "authorship": "Upstream translated/template-generated probes; NOT selected into FINTRUST due to license restrictions",
        "usage": "EXCLUDED: license limits purpose to NVIDIA-technology evaluation and prohibits redistribution",
        "base": "https://huggingface.co/datasets/nvidia/Nemotron-Content-VISafe-v1/resolve/{revision}/",
        "files": ["README.md", "LICENSE", "probes.jsonl"],
    },
}


def acquire(root: Path, download: bool = False):
    eligible = {key: source for key, source in VI_SOURCES.items() if key != "visafe"}
    return acquire_files(root, download, eligible, "vietnamese-sources.lock.json")


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--download", action="store_true")
    args = parser.parse_args()
    acquire(Path(__file__).resolve().parents[1], args.download)
