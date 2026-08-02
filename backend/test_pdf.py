from utils.pdf_reader import extract_text

pdf_file = "uploads/sample_report1.pdf"   # Change this to your uploaded PDF filename

text = extract_text(pdf_file)

print(text)
