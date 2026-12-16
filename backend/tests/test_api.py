def test_health(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}


def test_form_lifecycle_and_validation(client):
    # 1. Create form
    res = client.post("/api/forms", json={"title": "Test Survey"})
    assert res.status_code == 201
    form = res.json()
    fid = form["id"]
    assert form["status"] == "draft"
    assert form["slug"] is None

    # 2. Cannot publish empty form
    pub_empty = client.post(f"/api/forms/{fid}/publish")
    assert pub_empty.status_code == 422
    assert pub_empty.json()["error"]["code"] == "NOT_PUBLISHABLE"

    # 3. Add questions (email, number, rating, multiple_choice)
    q_email = client.post(
        f"/api/forms/{fid}/questions",
        json={"type": "email", "title": "Email?", "required": True},
    ).json()
    q_num = client.post(
        f"/api/forms/{fid}/questions",
        json={
            "type": "number",
            "title": "Age?",
            "required": True,
            "settings": {"min": 18, "max": 99, "integerOnly": True},
        },
    ).json()
    q_rate = client.post(
        f"/api/forms/{fid}/questions",
        json={"type": "rating", "title": "Score?", "required": True, "settings": {"steps": 5, "shape": "star"}},
    ).json()
    q_mc = client.post(
        f"/api/forms/{fid}/questions",
        json={
            "type": "multiple_choice",
            "title": "Plan?",
            "required": True,
            "settings": {"choices": [{"id": "c1", "label": "Free"}, {"id": "c2", "label": "Pro"}], "allowMultiple": False},
        },
    ).json()

    # 4. Reorder questions
    new_order = [q_mc["id"], q_email["id"], q_num["id"], q_rate["id"]]
    order_res = client.put(f"/api/forms/{fid}/questions/order", json={"ordered_ids": new_order})
    assert order_res.status_code == 200
    loaded = client.get(f"/api/forms/{fid}").json()
    assert [q["id"] for q in loaded["questions"]] == new_order

    # 5. Publish
    pub = client.post(f"/api/forms/{fid}/publish")
    assert pub.status_code == 200
    slug = pub.json()["slug"]
    assert slug.startswith("test-survey-")

    # 6. Public GET works
    pub_form = client.get(f"/api/public/forms/{slug}")
    assert pub_form.status_code == 200

    # 7. Server-side validation rejects invalid answers (including bool-as-int trap)
    bad = client.post(
        f"/api/public/forms/{slug}/responses",
        json={
            "answers": {
                q_email["id"]: "not-an-email",
                q_num["id"]: True,
                q_rate["id"]: 6,
                q_mc["id"]: "invalid-choice",
            }
        },
    )
    assert bad.status_code == 422
    fields = bad.json()["error"]["fields"]
    assert set(fields.keys()) == {q_email["id"], q_num["id"], q_rate["id"], q_mc["id"]}

    # 8. Valid submission succeeds
    ok = client.post(
        f"/api/public/forms/{slug}/responses",
        json={
            "answers": {
                q_email["id"]: "user@example.com",
                q_num["id"]: 25,
                q_rate["id"]: 5,
                q_mc["id"]: "c2",
            }
        },
    )
    assert ok.status_code == 201

    # 9. Stats & CSV export reflect submission
    stats = client.get(f"/api/forms/{fid}/stats").json()
    assert stats["total_responses"] == 1
    csv_res = client.get(f"/api/forms/{fid}/responses/export.csv")
    assert csv_res.status_code == 200
    assert "user@example.com" in csv_res.text

    # 10. Unpublish hides public form with 404
    client.post(f"/api/forms/{fid}/unpublish")
    assert client.get(f"/api/public/forms/{slug}").status_code == 404


def test_ai_requires_groq_key(client, monkeypatch):
    from app.core.config import settings

    monkeypatch.setattr(settings, "groq_api_key", "")
    res = client.post("/api/ai/generate-form", json={"prompt": "Customer feedback survey"})
    assert res.status_code == 503
    assert res.json()["error"]["code"] == "AI_NOT_CONFIGURED"


def test_file_upload_stats(client):
    form = client.post("/api/forms", json={"title": "Resume Drop"}).json()
    fid = form["id"]
    q_file = client.post(
        f"/api/forms/{fid}/questions",
        json={"type": "file_upload", "title": "Upload CV", "required": True},
    ).json()
    slug = client.post(f"/api/forms/{fid}/publish").json()["slug"]
    sub = client.post(
        f"/api/public/forms/{slug}/responses",
        json={
            "answers": {
                q_file["id"]: {
                    "fileName": "cv.pdf",
                    "mimeType": "application/pdf",
                    "sizeBytes": 1024,
                    "extractedText": "5 years Python experience",
                }
            }
        },
    )
    assert sub.status_code == 201
    stats_res = client.get(f"/api/forms/{fid}/stats")
    assert stats_res.status_code == 200
    stats = stats_res.json()
    assert stats["total_responses"] == 1
    assert "cv.pdf — 5 years Python experience" in stats["questions"][0]["samples"]

