"""
Seed script - populates the database with test users for local development.

Usage (from project root):
    docker-compose exec backend python -m app.seed

Creates 1 admin account (admin@sonder.app / Test1234!) and 8 regular users,
all email-verified and payment-complete for immediate login/matching tests.
"""

import asyncio
import random
from sqlalchemy import select
from app.core.database import async_session_factory
from app.core.security import hash_password
from app.models.user import User
from app.models.profile import UserProfile, ValueEntry

VALUE_DIMENSIONS = [
    "family", "career", "spirituality", "adventure", "creativity",
    "community", "health", "education", "loyalty", "humour",
    "independence", "security", "authenticity", "compassion",
]

SEED_USERS = [
    dict(email="admin@sonder.app", password="Test1234!",
         name="Alex (Dev)", age=30, gender="non-binary", pref="any",
         city="Nairobi", country="Kenya",
         O=82, C=74, E=55, A=78, N=30, anx=22, avo=18,
         conflict="engage", directness="direct", repair="high", criticism="behaviour-focused",
         wants_children=None, rel_structure="monogamous", religiosity=1,
         top5=["authenticity","creativity","adventure","education","humour"],
         dealbreakers=["dishonesty","cruelty"],
         bio=["Building things that matter.","Debugging code or reading philosophy.","Someone who says what they mean."]),
    dict(email="amara@sonder.app", password="Test1234!",
         name="Amara", age=27, gender="female", pref="male",
         city="Nairobi", country="Kenya",
         O=88, C=65, E=72, A=85, N=28, anx=25, avo=20,
         conflict="engage", directness="direct", repair="high", criticism="behaviour-focused",
         wants_children=True, rel_structure="monogamous", religiosity=2,
         top5=["family","compassion","creativity","adventure","authenticity"],
         dealbreakers=["smoking","dishonesty"],
         bio=["Storytelling and travel.","Out with friends or at a gallery.","Emotional availability."]),
    dict(email="brian@sonder.app", password="Test1234!",
         name="Brian", age=31, gender="male", pref="female",
         city="Nairobi", country="Kenya",
         O=60, C=88, E=45, A=70, N=35, anx=30, avo=35,
         conflict="withdraw", directness="indirect", repair="medium", criticism="behaviour-focused",
         wants_children=True, rel_structure="monogamous", religiosity=3,
         top5=["security","family","loyalty","health","career"],
         dealbreakers=["infidelity","financial irresponsibility"],
         bio=["Financial stability for my family.","Cooking and watching football.","Consistency and reliability."]),
    dict(email="chloe@sonder.app", password="Test1234!",
         name="Chloe", age=26, gender="female", pref="female",
         city="Cape Town", country="South Africa",
         O=91, C=55, E=80, A=76, N=40, anx=45, avo=15,
         conflict="engage", directness="direct", repair="high", criticism="behaviour-focused",
         wants_children=False, rel_structure="open", religiosity=0,
         top5=["adventure","independence","creativity","humour","authenticity"],
         dealbreakers=["rigidity","homophobia"],
         bio=["Surfing poetry and loud concerts.","Spontaneous road trip or hosting dinner.","Makes me laugh until it hurts."]),
    dict(email="daniel@sonder.app", password="Test1234!",
         name="Daniel", age=34, gender="male", pref="any",
         city="Lagos", country="Nigeria",
         O=70, C=78, E=60, A=65, N=45, anx=40, avo=42,
         conflict="mixed", directness="direct", repair="medium", criticism="character-focused",
         wants_children=None, rel_structure="monogamous", religiosity=2,
         top5=["career","education","community","health","loyalty"],
         dealbreakers=["laziness","lack of ambition"],
         bio=["Building businesses and mentoring youth.","Reading or networking.","Drive and self-awareness."]),
    dict(email="elena@sonder.app", password="Test1234!",
         name="Elena", age=29, gender="female", pref="male",
         city="Nairobi", country="Kenya",
         O=75, C=82, E=50, A=90, N=22, anx=18, avo=15,
         conflict="engage", directness="direct", repair="high", criticism="behaviour-focused",
         wants_children=True, rel_structure="monogamous", religiosity=3,
         top5=["compassion","family","spirituality","loyalty","security"],
         dealbreakers=["cruelty","substance abuse"],
         bio=["Faith family and quiet spaces.","Home-cooked meal with loved ones.","Kindness even when it costs something."]),
    dict(email="felix@sonder.app", password="Test1234!",
         name="Felix", age=28, gender="male", pref="female",
         city="Kampala", country="Uganda",
         O=65, C=60, E=85, A=72, N=50, anx=55, avo=20,
         conflict="engage", directness="indirect", repair="medium", criticism="behaviour-focused",
         wants_children=True, rel_structure="monogamous", religiosity=2,
         top5=["humour","adventure","community","health","authenticity"],
         dealbreakers=["negativity","dishonesty"],
         bio=["Making people feel welcome and heard.","Futsal or live music.","Someone who laughs easily."]),
    dict(email="grace@sonder.app", password="Test1234!",
         name="Grace", age=32, gender="female", pref="male",
         city="Nairobi", country="Kenya",
         O=55, C=90, E=40, A=68, N=30, anx=20, avo=50,
         conflict="withdraw", directness="indirect", repair="low", criticism="behaviour-focused",
         wants_children=False, rel_structure="monogamous", religiosity=1,
         top5=["independence","career","education","security","creativity"],
         dealbreakers=["neediness","poor hygiene"],
         bio=["Research data and long walks.","Alone with a book or documentary.","Respects my need for space."]),
    dict(email="henry@sonder.app", password="Test1234!",
         name="Henry", age=35, gender="male", pref="female",
         city="Mombasa", country="Kenya",
         O=72, C=68, E=65, A=80, N=38, anx=32, avo=28,
         conflict="engage", directness="direct", repair="high", criticism="behaviour-focused",
         wants_children=True, rel_structure="monogamous", religiosity=2,
         top5=["family","loyalty","adventure","health","compassion"],
         dealbreakers=["dishonesty","excessive social media"],
         bio=["The ocean and the people I love.","Beach run then barbecue.","Shows up when it matters."]),
]


async def seed():
    async with async_session_factory() as session:
        async with session.begin():
            for u in SEED_USERS:
                existing = (await session.execute(
                    select(User).where(User.email == u["email"])
                )).scalar_one_or_none()
                if existing:
                    print(f"  skip (exists): {u[\"email\"]}")
                    continue

                user = User(
                    email=u["email"],
                    hashed_password=hash_password(u["password"]),
                    is_email_verified=True,
                    is_active=True,
                    has_paid=True,
                    has_completed_assessment=True,
                )
                session.add(user)
                await session.flush()

                profile = UserProfile(
                    user_id=user.id,
                    display_name=u["name"],
                    age=u["age"],
                    gender=u["gender"],
                    gender_preference=u["pref"],
                    city=u["city"],
                    country=u["country"],
                    ocean_openness=u["O"],
                    ocean_conscientiousness=u["C"],
                    ocean_extraversion=u["E"],
                    ocean_agreeableness=u["A"],
                    ocean_neuroticism=u["N"],
                    attachment_anxiety=u["anx"],
                    attachment_avoidance=u["avo"],
                    conflict_response=u["conflict"],
                    communication_directness=u["directness"],
                    repair_tendency=u["repair"],
                    criticism_pattern=u["criticism"],
                    relationship_structure=u["rel_structure"],
                    wants_children=u["wants_children"],
                    has_children=False,
                    open_to_relocation=True,
                    religiosity=u["religiosity"],
                    relationship_pace="moderate",
                    living_style="urban",
                    geographic_preference="open",
                    values_ranked_top5=u["top5"],
                    dealbreakers=u["dealbreakers"],
                    lifestyle_dealbreakers={},
                    bio_responses={
                        "meaningful_to_you": u["bio"][0],
                        "friday_night": u["bio"][1],
                        "green_flag": u["bio"][2],
                    },
                    profile_confidence=1.0,
                )
                session.add(profile)
                await session.flush()

                top5 = u["top5"]
                for dim in VALUE_DIMENSIONS:
                    in_top5 = dim in top5
                    self_imp = random.uniform(2.5, 4.0) if in_top5 else random.uniform(0.5, 2.5)
                    partner_imp = random.uniform(2.5, 4.0) if in_top5 else random.uniform(0.5, 2.0)
                    rank = top5.index(dim) + 1 if in_top5 else None
                    session.add(ValueEntry(
                        profile_id=profile.id,
                        dimension=dim,
                        self_importance=round(self_imp, 2),
                        partner_importance=round(partner_imp, 2),
                        rank_position=rank,
                    ))

                print(f"  created: {u[\"email\"]}")

    print("\nSeed complete.")
    print("Credentials (all passwords: Test1234!):")
    for u in SEED_USERS:
        print(f"  {u[\"email\"]}")


if __name__ == "__main__":
    asyncio.run(seed())

