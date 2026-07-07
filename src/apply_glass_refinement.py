import re
import os

style_path = r"c:\Users\Dell\Downloads\PORTFOLIO_WEBSITE (2)\src\style.css"
main_path = r"c:\Users\Dell\Downloads\PORTFOLIO_WEBSITE (2)\src\main.js"
index_path = r"c:\Users\Dell\Downloads\PORTFOLIO_WEBSITE (2)\index.html"

# 1. Update style.css
with open(style_path, 'r', encoding='utf-8') as f:
    css = f.read()

# Replace .preview-glass-card base
css = re.sub(
    r'\.preview-glass-card\s*\{[^}]*transform:[^}]*\}',
    '''.preview-glass-card {
  width: 280px;
  max-width: 90vw;
  background: rgba(8, 12, 20, 0.84);
  backdrop-filter: blur(28px);
  -webkit-backdrop-filter: blur(28px);
  border: 1px solid rgba(255, 255, 255, 0.05);
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.42), 0 0 20px rgba(59, 130, 246, 0.08);
  border-radius: 16px;
  padding: 16px 20px;
  display: flex;
  opacity: 0;
  transform: translateY(15px) scale(0.96);
  transition: opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s, box-shadow 0.3s;
}''',
    css, count=1
)

# Replace .preview-glass-card hover
css = re.sub(
    r'\.preview-glass-card:hover\s*\{[^}]*\}',
    '''.preview-glass-card:hover {
  background: rgba(10, 15, 25, 0.90);
  border: 1px solid rgba(110, 182, 255, 0.14);
  transform: translateY(-4px) scale(1.02);
  box-shadow: 0 12px 48px rgba(0, 0, 0, 0.55), 0 0 24px rgba(59, 130, 246, 0.10);
}''',
    css, count=1
)

# Replace .preview-card-title
css = re.sub(
    r'\.preview-card-title\s*\{[^}]*\}',
    '''.preview-card-title {
  font-family: var(--font-sans);
  font-size: 14px;
  letter-spacing: 0.05em;
  color: #FFFFFF;
  opacity: 1;
}''',
    css, count=1
)

# Replace .preview-card-desc
css = re.sub(
    r'\.preview-card-desc\s*\{[^}]*\}',
    '''.preview-card-desc {
  font-family: var(--font-sans);
  font-size: 11px;
  line-height: 1.5;
  font-weight: 300;
  margin: 0;
  color: rgba(255, 255, 255, 0.78);
}''',
    css, count=1
)

# Replace .preview-card-tag
css = re.sub(
    r'\.preview-card-tag\s*\{[^}]*\}',
    '''.preview-card-tag {
  font-family: var(--font-mono);
  font-size: 8px;
  border: 1px solid rgba(0, 229, 255, 0.2);
  border-radius: 4px;
  padding: 2px 6px;
  background: rgba(110, 182, 255, 0.08);
}''',
    css, count=1
)

# Replace .overlay-content-panel
css = re.sub(
    r'\.overlay-content-panel\s*\{[^}]*transform:[^}]*\}',
    '''.overlay-content-panel {
  position: absolute;
  top: 0;
  left: 0;
  width: 44vw;
  height: 100vh;
  background: rgba(8, 12, 20, 0.88);
  backdrop-filter: blur(32px);
  -webkit-backdrop-filter: blur(32px);
  border-right: 1px solid rgba(255, 255, 255, 0.05); /* using right instead of left per layout */
  box-shadow: 20px 0 60px rgba(0, 0, 0, 0.55);
  padding: 120px 48px 48px 48px;
  display: flex;
  flex-direction: column;
  gap: 32px;
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
  transform: translateX(-100%);
}''',
    css, count=1
)

# Replace overlay typography and cards
if '.overlay-card {' in css:
    css = re.sub(r'\.overlay-card\s*\{[^}]*\}', '''.overlay-card {
  background: rgba(12, 18, 28, 0.82);
  border: 1px solid rgba(255, 255, 255, 0.05);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.25);
  border-radius: 12px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: transform 0.3s, border-color 0.3s, box-shadow 0.3s;
}''', css)
else:
    css += "\n.overlay-card { background: rgba(12, 18, 28, 0.82); border: 1px solid rgba(255, 255, 255, 0.05); box-shadow: 0 8px 30px rgba(0, 0, 0, 0.25); border-radius: 12px; padding: 24px; display: flex; flex-direction: column; gap: 12px; transition: transform 0.3s, border-color 0.3s, box-shadow 0.3s; }\n"

if '.overlay-card:hover {' in css:
    css = re.sub(r'\.overlay-card:hover\s*\{[^}]*\}', '''.overlay-card:hover {
  background: rgba(14, 22, 34, 0.88);
  border: 1px solid rgba(110, 182, 255, 0.14);
  transform: translateX(4px);
}''', css)
else:
    css += "\n.overlay-card:hover { background: rgba(14, 22, 34, 0.88); border: 1px solid rgba(110, 182, 255, 0.14); transform: translateX(4px); }\n"


css = re.sub(r'\.overlay-title\s*\{[^}]*\}', '''.overlay-title {
  font-family: var(--font-sans);
  font-size: 2.8rem;
  font-weight: 200;
  letter-spacing: 0.1em;
  line-height: 1.1;
  margin-bottom: 8px;
  color: #FFFFFF;
}''', css)

css = re.sub(r'\.overlay-subtitle\s*\{[^}]*\}', '''.overlay-subtitle {
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.2em;
  color: rgba(255, 255, 255, 0.72);
}''', css)

if '.overlay-skill-row' in css:
    css = re.sub(r'\.overlay-skill-row\s*\{[^}]*\}', '''.overlay-skill-row {
  display: flex;
  align-items: center;
  gap: 16px;
  background: rgba(255, 255, 255, 0.03);
  padding: 8px 12px;
  border-radius: 6px;
}''', css)
else:
    css += "\n.overlay-skill-row { display: flex; align-items: center; gap: 16px; background: rgba(255, 255, 255, 0.03); padding: 8px 12px; border-radius: 6px; }\n"

# Add focus mode CSS
focus_css = '''
/* FOCUS MODE TRANSITIONS */
.hero-name, .hero-title, .hero-subtitle, .hero-description, .hero-buttons, .hero-socials, .hero-location, .hero-status, .hero-social {
  transition: all 0.45s ease;
}

body.focus-mode .hero-name,
body.focus-mode .hero-title,
body.focus-mode .hero-subtitle,
body.focus-mode .hero-description,
body.focus-mode .hero-buttons,
body.focus-mode .hero-socials,
body.focus-mode .hero-location,
body.focus-mode .hero-status,
body.focus-mode .hero-social {
  opacity: 0.12;
  filter: blur(1.5px);
}

.focus-overlay {
  position: absolute;
  inset: 0;
  background: rgba(2, 6, 23, 0.45);
  opacity: 0;
  transition: 0.45s ease;
  pointer-events: none;
  z-index: 4;
}

body.focus-mode .focus-overlay {
  opacity: 1;
}
'''
if '/* FOCUS MODE TRANSITIONS */' not in css:
    css += focus_css

with open(style_path, 'w', encoding='utf-8') as f:
    f.write(css)


# 2. Update index.html
with open(index_path, 'r', encoding='utf-8') as f:
    html = f.read()

if '<div class="focus-overlay"></div>' not in html:
    html = html.replace('<div class="hero-content">', '<div class="focus-overlay"></div>\n      <div class="hero-content">')

with open(index_path, 'w', encoding='utf-8') as f:
    f.write(html)


# 3. Update main.js
with open(main_path, 'r', encoding='utf-8') as f:
    js = f.read()

if "document.body.classList.add('focus-mode');" not in js:
    # On hub open
    js = js.replace("hub.classList.add('visible');", "hub.classList.add('visible');\n      document.body.classList.add('focus-mode');")
    
    # On hub close
    js = js.replace("if (hub) hub.classList.remove('visible');", "if (hub) hub.classList.remove('visible');\n        document.body.classList.remove('focus-mode');")
    
    # On overlay open
    js = js.replace("isOverlayOpen = true;", "isOverlayOpen = true;\n  document.body.classList.add('focus-mode');")
    
    # On overlay close
    js = js.replace("isOverlayOpen = false;", "isOverlayOpen = false;\n  document.body.classList.remove('focus-mode');")

with open(main_path, 'w', encoding='utf-8') as f:
    f.write(js)

print("Applied final glass morphism updates.")
