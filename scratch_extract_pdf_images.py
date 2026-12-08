import os
import re

pdf_path = r"C:\Users\abdul\Downloads\pizza.pdf"
output_dir = r"t:\Code\pizza\extracted_pdf_images"
os.makedirs(output_dir, exist_ok=True)

with open(pdf_path, "rb") as f:
    content = f.read()

# Look for embedded JPEGs
jpg_starts = [m.start() for m in re.finditer(b"\xff\xd8\xff", content)]
print(f"Found {len(jpg_starts)} potential JPEG markers in PDF")

for i, start in enumerate(jpg_starts):
    end = content.find(b"\xff\xd9", start)
    if end != -1:
        jpg_data = content[start:end+2]
        if len(jpg_data) > 1000:
            out_file = os.path.join(output_dir, f"pdf_img_{i}.jpg")
            with open(out_file, "wb") as out:
                out.write(jpg_data)
            print(f"Saved: {out_file} ({len(jpg_data)} bytes)")
