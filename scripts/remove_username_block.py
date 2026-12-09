from pathlib import Path
import re

path = Path(r"c:\Users\AlinyTech-Global Sol\OneDrive\Desktop\gonotb - u6 - Copy\signup.html")
text = path.read_text(encoding="utf-8")
pattern = r'\n<label\s+for="signupFullName"[\s\S]*?</div>\s*<!-- EMAIL -->'
new_text = re.sub(pattern, '\n<!-- EMAIL -->', text, count=1)
if new_text != text:
    path.write_text(new_text, encoding="utf-8")
    print('updated signup page')
else:
    print('no change made')
