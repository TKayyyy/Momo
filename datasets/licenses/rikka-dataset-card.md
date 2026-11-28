---
dataset_info:
  features:
  - name: text
    dtype: string
  - name: label
    dtype: int64
  splits:
  - name: train
    num_bytes: 1005653
    num_examples: 6006
  - name: test
    num_bytes: 226530
    num_examples: 1276
  download_size: 600798
  dataset_size: 1232183
configs:
- config_name: default
  data_files:
  - split: train
    path: data/train-*
  - split: test
    path: data/test-*
license: mit
task_categories:
- text-classification
language:
- vi
- en
- zh
- fr
- de
- hi
- it
- ja
- pt
- es
- th
---