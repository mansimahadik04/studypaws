import base64, re

images = {
    "cat_original.png":        "cat_original.png",
    "studying_cat.png":        "studying_cat.png",
    "break_page.png":          "break_page.png",
    "to_do_list_page.png":     "to_do_list_page.png",
    "progress_tracker_page.png": "progress_tracker_page.png",
}

with open("index.html", "r") as f:
    html = f.read()
    
with open("styles.css", "r") as f:
    css = f.read()
    
with open("app.js", "r") as f:
    js = f.read()
    
# Inline CSS and JS
html = html.replace('<link rel="stylesheet" href="styles.css">',f"<style>{css}</style>")
html = html.replace('<script src="app.js"></script>', f"<script>{js}</script>")

# Embed images as base64
for filename in images:
    with open(filename, "rb") as f:
        b64 = base64.b64encode(f.read()).decode()
    html = html.replace(f"url('{filename}')", f"url('data:image/png;base64,{b64}')")
    html = html.replace(f"src('{filename}')", f"src('data:image/png;base64,{b64}')")
    
with open("final.html", "w") as f:
    f.write(html)
    
print("✅ final.html built successfully!")