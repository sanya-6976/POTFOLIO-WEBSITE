import re

style_path = r"c:\Users\Dell\Downloads\PORTFOLIO_WEBSITE (2)\src\style.css"

with open(style_path, 'r', encoding='utf-8') as f:
    css = f.read()

roots = [
    'skills-experience-root',
    'achievements-root',
    'projects-root',
    'about-root',
    'contact-root',
    'finale-root'
]

for root in roots:
    # Use regex to find the block for the root and replace z-index
    # We look for #{root} { ... z-index: <number>; ... }
    pattern = r'(#' + root + r'\s*\{[^}]*z-index:\s*)\d+([^}]*\})'
    
    # We only want to replace the first occurrence (the main definition, not media queries if any, 
    # but even if it replaces all, it's fine since we want them all to be 10001)
    css = re.sub(pattern, r'\g<1>10001\2', css)

with open(style_path, 'w', encoding='utf-8') as f:
    f.write(css)

print("Updated all roots to z-index 10001")
