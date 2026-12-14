"""End-to-end checks for the local Forma preview. Use a disposable database."""

import os
from hashlib import sha256
from pathlib import Path
from uuid import uuid4

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
WEB = "http://127.0.0.1:4331"
API = "http://127.0.0.1:4401"
PHOTO = ROOT / "web/public/designs/wall-panel.webp"
ENV = dict(
    line.strip().split("=", 1)
    for line in (ROOT / "api/.env").read_text(encoding="utf-8-sig").splitlines()
    if line.strip() and not line.startswith("#") and "=" in line
)
EMAIL = os.environ.get("ADMIN_EMAIL", ENV.get("ADMIN_EMAIL"))
PASSWORD = os.environ.get("ADMIN_PASSWORD", ENV.get("ADMIN_PASSWORD"))
assert EMAIL and PASSWORD, "Set the local administrator credentials first."


def ok(response):
    assert response.ok, f"{response.status}: {response.text()}"
    return response


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel="chrome")
    assert "localhost" in WEB or "127.0.0.1" in WEB
    admin = browser.new_page()
    admin.goto(f"{WEB}/admin", wait_until="networkidle")
    admin.get_by_label("Email").fill(EMAIL)
    admin.get_by_label("Password").fill(PASSWORD)
    admin.get_by_role("button", name="Sign in", exact=True).click()
    expect(admin.get_by_role("button", name="Sign out")).to_be_visible()
    admin.reload(wait_until="networkidle")
    expect(admin.get_by_role("button", name="Sign out")).to_be_visible()
    request = admin.context.request
    origin = {"Origin": WEB}
    anon = playwright.request.new_context(extra_http_headers=origin)
    assert anon.get(f"{API}/admin/dashboard").status == 401
    assert request.post(f"{API}/admin/categories", headers={"Origin": "http://localhost:1"}, data={}).status == 403

    run = uuid4().hex[:10]
    fixture = f"qa-{run}"
    uploaded = ok(request.post(f"{API}/admin/upload", headers=origin, multipart={
        "file": {"name": "concept.webp", "mimeType": "image/webp", "buffer": PHOTO.read_bytes()},
    })).json()["url"]
    invalid = request.post(f"{API}/admin/upload", headers=origin, multipart={
        "file": {"name": "not-an-image.png", "mimeType": "image/png", "buffer": b"invalid image bytes"},
    })
    assert invalid.status == 400
    uploaded_response = ok(anon.get(f"{API}{uploaded}"))
    digest = sha256(uploaded_response.body()).hexdigest()
    resource_ids = []

    def create(resource, payload):
        record = ok(request.post(f"{API}/admin/{resource}", headers=origin, data=payload)).json()
        resource_ids.append((resource, record["id"]))
        return record

    try:
        category = create("categories", {
            "slug": fixture, "name": f"Local QA {run}", "description": "Temporary local fixture.", "published": True,
        })
        project = create("projects", {
            "slug": fixture, "name": f"Local QA project {run}", "description": "Temporary local fixture.",
            "categoryId": category["id"], "coverUrl": uploaded, "coverAlt": "Sample wall panel for local QA",
            "published": True, "sample": True, "startingPrice": 150,
        })
        create("project-images", {"projectId": project["id"], "imageUrl": uploaded, "alt": "Temporary gallery sample"})
        create("faqs", {"question": f"Local QA draft {run}", "answer": "Temporary draft.", "published": True, "verified": False})
        create("reviews", {"name": f"Local QA review {run}", "city": "Test", "rating": 5, "text": "Temporary draft.", "reviewedAt": "2026-01-01T00:00:00.000Z", "published": True, "verified": False})
        pair = {
            "title": f"Local QA comparison fixture {run}", "category": "wall", "beforeUrl": uploaded,
            "afterUrl": "/designs/living-room.webp", "published": True, "sameSiteVerified": False,
        }
        comparison = create("comparisons", pair)
        homepage = ok(anon.get(f"{API}/home")).json()
        for key in ("comparisons", "reviews", "faqs"):
            assert all(run not in str(item) for item in homepage[key])
        demo = browser.new_page(viewport={"width": 1280, "height": 900}, reduced_motion="reduce")
        demo.goto(f"{WEB}/design/{fixture}", wait_until="networkidle")
        expect(demo.get_by_role("heading", name=f"Local QA project {run}")).to_be_visible()
        expect(demo.get_by_text("Starting ₹150 / sq ft")).to_be_visible()
        ok(request.put(f"{API}/admin/comparisons/{comparison['id']}", headers=origin, data={**pair, "sameSiteVerified": True}))
        demo.goto(WEB, wait_until="networkidle")
        slider = demo.get_by_role("slider", name="Compare before and after")
        slider.focus()
        slider.press("ArrowRight")
        expect(slider).to_have_value("51")
        slider.press("Home")
        expect(slider).to_have_value("0")
        demo.close()
        assert ok(anon.get(f"{API}/projects", params={"q": run})).json()["total"] == 1
        project_data = ok(anon.get(f"{API}/projects/{fixture}")).json()
        assert len(project_data["gallery"]) == 1
        ok(request.put(f"{API}/admin/projects/{project['id']}", headers=origin, data={
            "slug": fixture, "name": project["name"], "description": "Updated QA fixture.",
            "categoryId": category["id"], "coverUrl": uploaded, "coverAlt": "QA sample", "published": False,
        }))
        assert anon.get(f"{API}/projects/{fixture}").status == 404
    finally:
        for resource, record_id in reversed(resource_ids):
            ok(request.delete(f"{API}/admin/{resource}/{record_id}", headers=origin))
    print("Admin login, CORS, category/project CRUD, gallery upload, verified-only publishing, and comparison controls passed.", flush=True)

    enquiry_page = browser.new_page()
    enquiry_page.goto(f"{WEB}/quote?category=wall-panels", wait_until="networkidle")
    enquiry_name = f"Local QA {run}"
    enquiry_page.get_by_label("Name", exact=True).fill(enquiry_name)
    enquiry_page.get_by_label("Phone", exact=True).fill("2025550101")
    enquiry_page.get_by_label("City or locality").fill("Local QA")
    enquiry_page.get_by_label("Site photos", exact=False).set_input_files(str(PHOTO))
    enquiry_page.get_by_role("button", name="Send enquiry").click()
    expect(enquiry_page.get_by_role("status")).to_contain_text("Your enquiry has been received.")
    admin.get_by_role("button", name="Enquiries", exact=True).click()
    row = admin.get_by_role("article").filter(has_text=enquiry_name)
    expect(row).to_be_visible()
    row.get_by_label("Status").select_option("CONTACTED")
    expect(admin.get_by_text("Enquiry updated.")).to_be_visible()
    photo_link = row.get_by_role("link", name="Photo 1").get_attribute("href")
    assert photo_link and anon.get(photo_link).status == 401
    assert ok(request.get(photo_link)).headers["content-type"].startswith("image/webp")
    request_id = str(uuid4())
    form = {"requestId": request_id, "name": f"Local QA retry {run}", "phone": "2025550101", "city": "Local QA", "workType": "wall-panels"}
    assert anon.post(f"{API}/enquiries", multipart=form).status == 201
    assert anon.post(f"{API}/enquiries", multipart=form).status == 200
    lead_rows = ok(request.get(f"{API}/admin/enquiries")).json()
    assert sum(row["requestId"] == request_id for row in lead_rows) == 1
    print("Quote submission, private photo access, admin status change, and idempotent retry passed.", flush=True)

    for width in (390, 768, 1280, 1440):
        page = browser.new_page(viewport={"width": width, "height": 900}, reduced_motion="reduce")
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        ok(page.goto(WEB, wait_until="networkidle"))
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth"), width
        expect(page.get_by_role("heading", name="Top Trending Designs")).to_be_visible()
        expect(page.get_by_role("heading", name="Before & After")).to_have_count(0)
        expect(page.get_by_role("heading", name="Their Words, Our Pride")).to_have_count(0)
        if width in (390, 1280):
            page.evaluate("""async () => {
                for (const img of document.images) img.loading = "eager";
                await Promise.all(Array.from(document.images, img => img.decode()));
                await document.fonts.ready;
            }""")
            page.screenshot(path=str(ROOT / f"phase-8-home-{width}.png"), full_page=True)
        if width < 1024:
            if width == 390:
                page.get_by_role("button", name="Play concept reel").click()
                page.wait_for_function("() => { const video = document.querySelector('video'); return video.readyState >= 2 && !video.paused && video.currentTime > 0 }")
                page.get_by_role("button", name="Pause concept reel").click()
                page.wait_for_function("() => document.querySelector('video').paused")
            page.get_by_role("button", name="Open menu").click()
            drawer = page.get_by_role("dialog", name="Mobile menu")
            expect(drawer).to_be_visible()
            drawer.get_by_role("link", name="Wardrobes").click()
            expect(page.get_by_role("heading", name="Wardrobes", exact=True)).to_be_visible()
            page.goto(WEB, wait_until="networkidle")
        search = page.get_by_role("searchbox")
        search.fill("modular")
        page.get_by_label("Search results").get_by_role("link", name="Modular Kitchens").click()
        expect(page.get_by_role("heading", name="Modular Kitchens", exact=True)).to_be_visible()
        assert not errors, errors
        print(f"{width}px: homepage, navigation and catalog passed.", flush=True)
        page.close()

    for path in ("/", "/designs", "/work", "/about", "/contact", "/quote", "/privacy", "/reviews", "/admin", "/robots.txt", "/sitemap.xml", "/design/natural-oak-feature-wall"):
        ok(anon.get(f"{WEB}{path}"))
    assert anon.get(f"{WEB}/design/unknown-local-qa").status == 404
    print(f"PUBLIC_UPLOAD_FOR_RESTART {uploaded} {digest}", flush=True)
    print("Route, metadata endpoint and 404 checks passed.", flush=True)
    browser.close()
