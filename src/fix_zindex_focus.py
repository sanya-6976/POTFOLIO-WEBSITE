import re

style_path = r"c:\Users\Dell\Downloads\PORTFOLIO_WEBSITE (2)\src\style.css"

with open(style_path, 'r', encoding='utf-8') as f:
    css = f.read()

# 1. Update z-index for cube-section-overlay
css = re.sub(
    r'\.cube-section-overlay\s*\{[^}]*z-index:\s*150;[^}]*\}',
    '''.cube-section-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: none;
  z-index: 10001;
  opacity: 0;
  transition: opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}''',
    css, count=1
)

# 2. Update z-index for preview-hub-grid
css = re.sub(
    r'#preview-hub-grid\s*\{[^}]*z-index:\s*40;[^}]*\}',
    '''#preview-hub-grid {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: none;
  z-index: 10000;
  display: flex;
  flex-direction: column;
  padding: 2vh 5vw 3vh;
  box-sizing: border-box;
  gap: 0;
  opacity: 0;
  transition: opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
  transform: scale(0.98);
}''',
    css, count=1
)

# 3. Update focus mode selectors
old_focus = '''body.focus-mode .hero-name,
body.focus-mode .hero-title,
body.focus-mode .hero-subtitle,
body.focus-mode .hero-description,
body.focus-mode .hero-buttons,
body.focus-mode .hero-socials,
body.focus-mode .hero-location,
body.focus-mode .hero-status,
body.focus-mode .hero-social {'''

new_focus = '''body.focus-mode .origin-brand,
body.focus-mode .hero-header,
body.focus-mode .hero-footer,
body.focus-mode .nav-core-hud,
body.focus-mode .audio-control {'''

if old_focus in css:
    css = css.replace(old_focus, new_focus)
else:
    print("Could not find old focus selectors to replace!")

old_focus_trans = '''.hero-name, .hero-title, .hero-subtitle, .hero-description, .hero-buttons, .hero-socials, .hero-location, .hero-status, .hero-social {
  transition: all 0.45s ease;
}'''

new_focus_trans = '''.origin-brand, .hero-header, .hero-footer, .nav-core-hud, .audio-control {
  transition: all 0.45s ease;
}'''

if old_focus_trans in css:
    css = css.replace(old_focus_trans, new_focus_trans)
else:
    print("Could not find old focus transitions to replace!")

with open(style_path, 'w', encoding='utf-8') as f:
    f.write(css)

print("Applied z-index and focus fixes.")
