"""Fix non-ASCII chars in train_model.py that cause cp1252 errors on Windows."""
import re

with open("train_model.py", encoding="utf-8") as f:
    content = f.read()

# Replace all non-ASCII characters with ASCII equivalents
content = content.replace("\u2500", "-")   # ─ box drawing
content = content.replace("\u2550", "=")   # ═ double box
content = content.replace("\u2714", "OK")  # ✓ check
content = content.replace("\u2718", "X")   # ✗ cross
content = content.replace("\u221a", "OK")  # √

# Fix the specific broken f-string lines that have garbled chars
# e.g.  print(f"\n{'─'*60}")  ->  print("-"*60)
content = re.sub(r"print\(f\"\\n\{'.{1,5}'\*60\}\"\)", 'print("-"*60)', content)
content = re.sub(r"print\(f\"\{'.{1,5}'\*60\}\"\)", 'print("-"*60)', content)

# Also catch the garbled version (â"€ is UTF-8 for ─ misread as cp1252)
content = re.sub(r"'\S{1,6}'\*60", "'-'*60", content)

with open("train_model.py", "w", encoding="utf-8") as f:
    f.write(content)

print("Fixed train_model.py encoding issues")
