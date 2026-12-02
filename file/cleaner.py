import re

EMAIL_RE = re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+")
PHONE_RE = re.compile(r"(?:\+?998)?[\s-]?\(?\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}")

COLUMNS = ["Ism", "Telefon", "Email"]


def clean_line(line):
    email = ""
    m = EMAIL_RE.search(line)
    if m:
        email = m.group()
        line = line.replace(email, " ")

    phone = ""
    m = PHONE_RE.search(line)
    if m:
        d = re.sub(r"\D", "", m.group())[-9:]
        phone = f"+998 {d[:2]} {d[2:5]} {d[5:7]} {d[7:]}"
        line = line.replace(m.group(), " ")

    name = " ".join(line.split())
    return [name, phone, email]


def clean_lines(lines):
    return COLUMNS, [clean_line(line) for line in lines]