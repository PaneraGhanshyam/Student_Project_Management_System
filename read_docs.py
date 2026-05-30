import docx
import os

files = [
    r"Project documentation\week1.docx",
    r"Project documentation\week2.docx",
    r"Project documentation\week3.docx",
    r"Project Description with Timeline\9_Student_Project_Docs.docx"
]

for file in files:
    try:
        doc = docx.Document(file)
        text = "\n".join([para.text for para in doc.paragraphs])
        out_file = file.replace(".docx", ".txt")
        with open(out_file, "w", encoding="utf-8") as f:
            f.write(text)
        print(f"Extracted {file} to {out_file}")
    except Exception as e:
        print(f"Error reading {file}: {e}")
