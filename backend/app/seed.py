from datetime import datetime, timedelta, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Answer, Form, Question, Response, generate_uuid


def seed_if_empty(db: Session) -> bool:
    """Seed realistic student and recruiter forms with logic jumps and responses if DB is empty."""
    existing = db.scalar(select(func.count(Form.id))) or 0
    if existing > 0:
        return False

    now = datetime.now(timezone.utc)

    # 1. Published: University Campus Dining & Outlet Feedback (4 logic rules, 3 responses)
    f1 = Form(
        id=generate_uuid(),
        title="University Campus Dining & Outlet Feedback",
        slug="university-campus-dining-demo",
        status="published",
        theme={},
        settings={
            "welcome": {
                "enabled": True,
                "title": "Help us improve campus dining",
                "description": "Takes 60 seconds. Questions adapt based on your rating.",
            },
            "thankYou": {
                "title": "Thanks for your campus dining feedback!",
                "description": "Shared directly with the campus student dining committee.",
            },
            "hiddenFields": ["source", "cohort"],
            "analytics": {"views": 4, "starts": 4},
        },
        created_at=now - timedelta(days=5),
        updated_at=now - timedelta(hours=2),
        published_at=now - timedelta(days=4),
    )
    db.add(f1)
    db.flush()

    f1_q1 = Question(
        id=generate_uuid(),
        form_id=f1.id,
        type="multiple_choice",
        title="Which campus dining outlet did you visit today?",
        required=True,
        position=0,
        settings={
            "choices": [
                {"id": "c1", "label": "Crust Corner"},
                {"id": "c2", "label": "Slice Station"},
                {"id": "c3", "label": "The Rice Bowl"},
                {"id": "c4", "label": "The Desi Kitchen"},
                {"id": "c5", "label": "Quick Bites"},
            ],
            "allowMultiple": False,
        },
    )
    f1_q2 = Question(
        id=generate_uuid(),
        form_id=f1.id,
        type="rating",
        title="How would you rate your meal quality at @q1?",
        required=True,
        position=1,
        settings={"steps": 5, "shape": "star"},
    )
    f1_q3 = Question(
        id=generate_uuid(),
        form_id=f1.id,
        type="long_text",
        title="Sorry to hear that — what went wrong with your order?",
        required=False,
        position=2,
        settings={"placeholder": "Taste, wait time, temperature, or portion size..."},
    )
    f1_q4 = Question(
        id=generate_uuid(),
        form_id=f1.id,
        type="multiple_choice",
        title="What stood out most about @q1?",
        required=False,
        position=3,
        settings={
            "choices": [
                {"id": "s1", "label": "Food taste"},
                {"id": "s2", "label": "Fast service"},
                {"id": "s3", "label": "Value for money"},
                {"id": "s4", "label": "Portion size"},
            ],
            "allowMultiple": False,
        },
    )
    f1_q5 = Question(
        id=generate_uuid(),
        form_id=f1.id,
        type="yes_no",
        title="Would you like a follow-up from Campus Dining?",
        required=True,
        position=4,
        settings={},
    )
    f1_q6 = Question(
        id=generate_uuid(),
        form_id=f1.id,
        type="email",
        title="Enter your university email for a 10% dining voucher",
        required=False,
        position=5,
        settings={"placeholder": "student@university.edu"},
    )
    db.add_all([f1_q1, f1_q2, f1_q3, f1_q4, f1_q5, f1_q6])
    db.flush()

    f1.settings = {
        **(f1.settings or {}),
        "logic": [
            {"id": "r1", "sourceQuestionId": f1_q2.id, "operator": "lt", "value": "3", "target": f1_q3.id},
            {"id": "r2", "sourceQuestionId": f1_q2.id, "operator": "gt", "value": "2", "target": f1_q4.id},
            {"id": "r3", "sourceQuestionId": f1_q3.id, "operator": "is_answered", "value": "", "target": f1_q5.id},
            {"id": "r4", "sourceQuestionId": f1_q5.id, "operator": "equals", "value": "No", "target": "__thank_you__"},
        ],
    }

    f1_samples = [
        {f1_q1.id: "c2", f1_q2.id: 5, f1_q4.id: "s1", f1_q5.id: False},
        {f1_q1.id: "c4", f1_q2.id: 4, f1_q4.id: "s3", f1_q5.id: True, f1_q6.id: "aarav@uni.edu"},
        {f1_q1.id: "c1", f1_q2.id: 2, f1_q3.id: "Pizza crust was cold after a 20-minute queue.", f1_q5.id: True, f1_q6.id: "maya@uni.edu"},
    ]
    for idx, ans_map in enumerate(f1_samples):
        ts = now - timedelta(hours=12 - idx * 3)
        resp = Response(
            id=generate_uuid(),
            form_id=f1.id,
            status="completed",
            started_at=ts - timedelta(seconds=22),
            submitted_at=ts,
        )
        db.add(resp)
        db.flush()
        db.add_all(
            [Answer(id=generate_uuid(), response_id=resp.id, question_id=qid, value=val) for qid, val in ans_map.items()]
        )

    # 2. Published: End-of-Semester Course & Lab Evaluation (4 logic rules, 2 responses)
    f2 = Form(
        id=generate_uuid(),
        title="End-of-Semester Course & Lab Evaluation",
        slug="course-lab-evaluation-demo",
        status="published",
        theme={},
        settings={
            "welcome": {
                "enabled": True,
                "title": "End-of-Semester Course Evaluation",
                "description": "Anonymous student feedback to improve lectures, labs, and TA support.",
            },
            "thankYou": {
                "title": "Evaluation submitted!",
                "description": "Thank you for helping improve academics on campus.",
            },
            "hiddenFields": ["source", "cohort"],
            "analytics": {"views": 2, "starts": 2},
        },
        created_at=now - timedelta(days=4),
        updated_at=now - timedelta(hours=4),
        published_at=now - timedelta(days=3),
    )
    db.add(f2)
    db.flush()

    f2_q1 = Question(
        id=generate_uuid(),
        form_id=f2.id,
        type="dropdown",
        title="Which department is this course in?",
        required=True,
        position=0,
        settings={
            "choices": [
                {"id": "d1", "label": "Computer Science"},
                {"id": "d2", "label": "Business & Economics"},
                {"id": "d3", "label": "Design & Media"},
                {"id": "d4", "label": "Mechanical Engineering"},
            ],
            "placeholder": "Select department",
        },
    )
    f2_q2 = Question(
        id=generate_uuid(),
        form_id=f2.id,
        type="nps",
        title="How likely are you to recommend this @q1 course to another student?",
        required=True,
        position=1,
        settings={"leftLabel": "Not likely", "rightLabel": "Extremely likely"},
    )
    f2_q3 = Question(
        id=generate_uuid(),
        form_id=f2.id,
        type="long_text",
        title="Which topics, lectures, or labs need clearer explanation?",
        required=False,
        position=2,
        settings={"placeholder": "Share specific modules or assignments..."},
    )
    f2_q4 = Question(
        id=generate_uuid(),
        form_id=f2.id,
        type="multiple_choice",
        title="What was the highlight of the course?",
        required=False,
        position=3,
        settings={
            "choices": [
                {"id": "h1", "label": "Lectures"},
                {"id": "h2", "label": "Hands-on projects"},
                {"id": "h3", "label": "TA office hours"},
                {"id": "h4", "label": "Guest speakers"},
            ],
            "allowMultiple": False,
        },
    )
    f2_q5 = Question(
        id=generate_uuid(),
        form_id=f2.id,
        type="yes_no",
        title="Are you interested in becoming a Teaching Assistant next term?",
        required=True,
        position=4,
        settings={},
    )
    f2_q6 = Question(
        id=generate_uuid(),
        form_id=f2.id,
        type="email",
        title="Share your student email so the instructor can reach out",
        required=False,
        position=5,
        settings={"placeholder": "you@university.edu"},
    )
    db.add_all([f2_q1, f2_q2, f2_q3, f2_q4, f2_q5, f2_q6])
    db.flush()

    f2.settings = {
        **(f2.settings or {}),
        "logic": [
            {"id": "r1", "sourceQuestionId": f2_q2.id, "operator": "lt", "value": "7", "target": f2_q3.id},
            {"id": "r2", "sourceQuestionId": f2_q2.id, "operator": "gt", "value": "6", "target": f2_q4.id},
            {"id": "r3", "sourceQuestionId": f2_q3.id, "operator": "is_answered", "value": "", "target": f2_q5.id},
            {"id": "r4", "sourceQuestionId": f2_q5.id, "operator": "equals", "value": "No", "target": "__thank_you__"},
        ],
    }

    for idx, ans_map in enumerate(
        [
            {f2_q1.id: "d1", f2_q2.id: 9, f2_q4.id: "h2", f2_q5.id: True, f2_q6.id: "rohan.cs@uni.edu"},
            {f2_q1.id: "d1", f2_q2.id: 5, f2_q3.id: "More walkthroughs on distributed locks before Lab 4.", f2_q5.id: False},
        ]
    ):
        ts = now - timedelta(hours=8 - idx * 2)
        resp = Response(
            id=generate_uuid(),
            form_id=f2.id,
            status="completed",
            started_at=ts - timedelta(seconds=30),
            submitted_at=ts,
        )
        db.add(resp)
        db.flush()
        db.add_all(
            [Answer(id=generate_uuid(), response_id=resp.id, question_id=qid, value=val) for qid, val in ans_map.items()]
        )

    # 3. Published: Software Engineer Candidate Application (File Upload + Groq AI extraction)
    f3 = Form(
        id=generate_uuid(),
        title="Software Engineer Candidate Application",
        slug="swe-candidate-application-demo",
        status="published",
        theme={},
        settings={
            "welcome": {
                "enabled": True,
                "title": "Apply for Software Engineering",
                "description": "2-minute conversational application. Upload your resume for instant AI summary.",
            },
            "thankYou": {
                "title": "Application received!",
                "description": "Our engineering hiring team reviews every submission within 48 hours.",
            },
            "hiddenFields": ["source", "cohort"],
            "analytics": {"views": 1, "starts": 1},
        },
        created_at=now - timedelta(days=3),
        updated_at=now - timedelta(hours=3),
        published_at=now - timedelta(days=2),
    )
    db.add(f3)
    db.flush()

    f3_q1 = Question(
        id=generate_uuid(),
        form_id=f3.id,
        type="short_text",
        title="What is your full name?",
        required=True,
        position=0,
        settings={"placeholder": "Jane Doe"},
    )
    f3_q2 = Question(
        id=generate_uuid(),
        form_id=f3.id,
        type="email",
        title="Nice to meet you, @q1! What is your email address?",
        required=True,
        position=1,
        settings={"placeholder": "jane@example.com"},
    )
    f3_q3 = Question(
        id=generate_uuid(),
        form_id=f3.id,
        type="dropdown",
        title="Which engineering track are you applying for?",
        required=True,
        position=2,
        settings={
            "choices": [
                {"id": "t1", "label": "Full-Stack (Next.js + Python)"},
                {"id": "t2", "label": "Backend & Distributed Systems"},
                {"id": "t3", "label": "Frontend & Design Systems"},
                {"id": "t4", "label": "AI / ML Engineering"},
            ],
            "placeholder": "Select track",
        },
    )
    f3_q4 = Question(
        id=generate_uuid(),
        form_id=f3.id,
        type="number",
        title="How many years of production engineering experience do you have?",
        required=True,
        position=3,
        settings={"min": 0, "max": 40, "integerOnly": True, "placeholder": "2"},
    )
    f3_q5 = Question(
        id=generate_uuid(),
        form_id=f3.id,
        type="website",
        title="Share your GitHub or portfolio URL",
        required=False,
        position=4,
        settings={"placeholder": "https://github.com/username"},
    )
    f3_q6 = Question(
        id=generate_uuid(),
        form_id=f3.id,
        type="file_upload",
        title="Upload your resume or CV (Groq AI will summarize key highlights)",
        required=True,
        position=5,
        settings={"accept": ".pdf,.txt,.csv,.png,.jpg,.jpeg", "maxSizeMb": 4, "analyzeWithAi": True},
    )
    f3_q7 = Question(
        id=generate_uuid(),
        form_id=f3.id,
        type="legal",
        title="Do you consent to us storing your application for hiring review?",
        required=True,
        position=6,
        settings={"acceptLabel": "I accept", "declineLabel": "I don't accept"},
    )
    db.add_all([f3_q1, f3_q2, f3_q3, f3_q4, f3_q5, f3_q6, f3_q7])
    db.flush()

    f3.settings = {
        **(f3.settings or {}),
        "logic": [
            {"id": "r1", "sourceQuestionId": f3_q4.id, "operator": "lt", "value": "1", "target": f3_q6.id},
        ],
    }

    resp3 = Response(
        id=generate_uuid(),
        form_id=f3.id,
        status="completed",
        started_at=now - timedelta(hours=5, seconds=45),
        submitted_at=now - timedelta(hours=5),
    )
    db.add(resp3)
    db.flush()
    db.add_all(
        [
            Answer(id=generate_uuid(), response_id=resp3.id, question_id=f3_q1.id, value="Priya Sharma"),
            Answer(id=generate_uuid(), response_id=resp3.id, question_id=f3_q2.id, value="priya.sharma@devmail.io"),
            Answer(id=generate_uuid(), response_id=resp3.id, question_id=f3_q3.id, value="t1"),
            Answer(id=generate_uuid(), response_id=resp3.id, question_id=f3_q4.id, value=3),
            Answer(id=generate_uuid(), response_id=resp3.id, question_id=f3_q5.id, value="https://github.com/priyasharma"),
            Answer(
                id=generate_uuid(),
                response_id=resp3.id,
                question_id=f3_q6.id,
                value={
                    "fileName": "Priya_Sharma_SWE_Resume.pdf",
                    "mimeType": "application/pdf",
                    "sizeBytes": 68400,
                    "extractedText": "3 yrs Full-Stack (Next.js, TypeScript, FastAPI, PostgreSQL). Led checkout latency reduction by 42%.",
                },
            ),
            Answer(id=generate_uuid(), response_id=resp3.id, question_id=f3_q7.id, value=True),
        ]
    )

    # 4. Published: Technical Interview & Candidate Experience Pulse (2 logic rules, 2 responses)
    f4 = Form(
        id=generate_uuid(),
        title="Technical Interview & Candidate Experience Pulse",
        slug="interview-experience-pulse-demo",
        status="published",
        theme={},
        settings={
            "welcome": {
                "enabled": True,
                "title": "How was your interview experience?",
                "description": "Quick 45-second pulse to help our recruiting team improve.",
            },
            "thankYou": {
                "title": "Thank you for your feedback!",
                "description": "We appreciate the time you spent interviewing with us.",
            },
            "hiddenFields": ["source", "cohort"],
            "analytics": {"views": 2, "starts": 2},
        },
        created_at=now - timedelta(days=2),
        updated_at=now - timedelta(hours=1),
        published_at=now - timedelta(days=1),
    )
    db.add(f4)
    db.flush()

    f4_q1 = Question(
        id=generate_uuid(),
        form_id=f4.id,
        type="multiple_choice",
        title="Which interview stage did you just complete?",
        required=True,
        position=0,
        settings={
            "choices": [
                {"id": "s1", "label": "Recruiter Screen"},
                {"id": "s2", "label": "Take-Home / Fullstack Assignment"},
                {"id": "s3", "label": "Live System Design"},
                {"id": "s4", "label": "Final Panel"},
            ],
            "allowMultiple": False,
        },
    )
    f4_q2 = Question(
        id=generate_uuid(),
        form_id=f4.id,
        type="rating",
        title="How clear were the expectations for your @q1?",
        required=True,
        position=1,
        settings={"steps": 5, "shape": "star"},
    )
    f4_q3 = Question(
        id=generate_uuid(),
        form_id=f4.id,
        type="long_text",
        title="What could have made this stage clearer or smoother?",
        required=False,
        position=2,
        settings={"placeholder": "Prompt clarity, scheduling, interviewer communication..."},
    )
    f4_q4 = Question(
        id=generate_uuid(),
        form_id=f4.id,
        type="nps",
        title="How likely are you to recommend interviewing with us to a peer?",
        required=True,
        position=3,
        settings={"leftLabel": "Not likely", "rightLabel": "Extremely likely"},
    )
    db.add_all([f4_q1, f4_q2, f4_q3, f4_q4])
    db.flush()

    f4.settings = {
        **(f4.settings or {}),
        "logic": [
            {"id": "r1", "sourceQuestionId": f4_q2.id, "operator": "gt", "value": "3", "target": f4_q4.id},
            {"id": "r2", "sourceQuestionId": f4_q2.id, "operator": "lt", "value": "4", "target": f4_q3.id},
        ],
    }

    for idx, ans_map in enumerate(
        [
            {f4_q1.id: "s2", f4_q2.id: 5, f4_q4.id: 10},
            {f4_q1.id: "s3", f4_q2.id: 3, f4_q3.id: "Would love 5 extra minutes for Q&A at the end.", f4_q4.id: 8},
        ]
    ):
        ts = now - timedelta(hours=3 - idx)
        resp = Response(
            id=generate_uuid(),
            form_id=f4.id,
            status="completed",
            started_at=ts - timedelta(seconds=18),
            submitted_at=ts,
        )
        db.add(resp)
        db.flush()
        db.add_all(
            [Answer(id=generate_uuid(), response_id=resp.id, question_id=qid, value=val) for qid, val in ans_map.items()]
        )

    db.commit()
    return True
