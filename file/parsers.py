import pandas as pd


def read_lines(path, filename):
    name = filename.lower()

    if name.endswith((".csv", ".txt")):
        with open(path, encoding="utf-8") as f:
            return [line.strip() for line in f if line.strip()]

    if name.endswith((".xlsx", ".xls")):
        df = pd.read_excel(path, header=None, dtype=str).fillna("")
        lines = []
        for row in df.itertuples(index=False):
            line = " ".join(str(cell) for cell in row if str(cell).strip())
            if line:
                lines.append(line)
        return lines

    raise ValueError("Bu format hozircha qo'llab-quvvatlanmaydi")