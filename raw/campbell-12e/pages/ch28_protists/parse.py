import re
import json

with open('/Users/fang/projects/biobloom/raw/campbell-12e/pages/ch28_protists_all.md', 'r') as f:
    text = f.read()

# I will write the whole file to a new one but without pdf lines, etc.
