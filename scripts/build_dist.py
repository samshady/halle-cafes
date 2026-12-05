#!/usr/bin/env python3
"""
Assembles a clean, minimal static dist/ directory for Cloudflare Workers Static Assets,
keeping raw scraping artifacts, scripts, tests, and audit screenshots out of production.
"""
import os
import shutil

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST_DIR = os.path.join(BASE_DIR, "dist")

if os.path.exists(DIST_DIR):
    shutil.rmtree(DIST_DIR)
os.makedirs(DIST_DIR, exist_ok=True)

FILES = ["index.html", "manifest.webmanifest", "sw.js"]
DIRS = ["css", "js", "assets"]

for fname in FILES:
    src = os.path.join(BASE_DIR, fname)
    if os.path.exists(src):
        shutil.copy2(src, os.path.join(DIST_DIR, fname))

for dname in DIRS:
    src = os.path.join(BASE_DIR, dname)
    if os.path.exists(src):
        shutil.copytree(src, os.path.join(DIST_DIR, dname))

headers_content = """/*
  X-Robots-Tag: noindex, nofollow
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: no-referrer
  Permissions-Policy: interest-cohort=(), camera=(), microphone=(), geolocation=(self)
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://unpkg.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://unpkg.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; worker-src 'self' blob:; connect-src 'self' https://tiles.openfreemap.org https://fonts.googleapis.com https://fonts.gstatic.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'
  Cache-Control: public, max-age=300, stale-while-revalidate=86400

/sw.js
  Cache-Control: no-cache, no-store, must-revalidate

/assets/*
  Cache-Control: public, max-age=2592000, stale-while-revalidate=86400
"""
with open(os.path.join(DIST_DIR, "_headers"), "w", encoding="utf-8") as f:
    f.write(headers_content)

with open(os.path.join(DIST_DIR, "robots.txt"), "w", encoding="utf-8") as f:
    f.write("User-agent: *\nDisallow: /\n")

print(f"SUCCESS: Built clean Halle Cafes bundle in {DIST_DIR}")
