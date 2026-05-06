import argparse
import sys
from getpass import getpass
from pathlib import Path

from sqlalchemy import select

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from app.db import SessionLocal
from app.models import User
from app.security import hash_password


def parse_args():
    parser = argparse.ArgumentParser(
        description="Create an operator account for Gossector Portal."
    )
    parser.add_argument("--full-name", dest="full_name")
    parser.add_argument("--email")
    parser.add_argument("--iin")
    parser.add_argument("--password")
    return parser.parse_args()


def prompt_if_missing(value: str | None, prompt_text: str, secret: bool = False) -> str:
    if value:
        return value.strip()
    if secret:
        return getpass(prompt_text).strip()
    return input(prompt_text).strip()


def main():
    args = parse_args()

    full_name = prompt_if_missing(args.full_name, "Full name: ")
    email = prompt_if_missing(args.email, "Email: ")
    iin = prompt_if_missing(args.iin, "IIN: ")
    password = prompt_if_missing(args.password, "Password: ", secret=True)

    if not full_name or not email or not iin or not password:
        raise SystemExit("All fields are required.")

    db = SessionLocal()
    try:
        existing_user = db.scalar(
            select(User).where((User.email == email) | (User.iin == iin))
        )
        if existing_user:
            raise SystemExit("User with this email or IIN already exists.")

        operator = User(
            full_name=full_name,
            email=email,
            iin=iin,
            password_hash=hash_password(password),
            role="operator",
        )
        db.add(operator)
        db.commit()
        db.refresh(operator)

        print(
            f"Operator created successfully: id={operator.id}, email={operator.email}"
        )
    finally:
        db.close()


if __name__ == "__main__":
    main()
