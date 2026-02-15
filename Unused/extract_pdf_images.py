"""
Extract images from PDF for analysis
Install: pip install PyMuPDF Pillow
"""
import fitz  # PyMuPDF
from PIL import Image
import io

pdf_path = "frbsf_report_page.pdf"
output_prefix = "frbsf_chart_page"

# Open PDF
doc = fitz.open(pdf_path)

# Convert each page to image
for page_num in range(len(doc)):
    page = doc[page_num]
    
    # Render page to image (higher DPI for better quality)
    pix = page.get_pixmap(matrix=fitz.Matrix(2, 2))  # 2x zoom for clarity
    
    # Save as PNG
    output_path = f"{output_prefix}_{page_num + 1}.png"
    pix.save(output_path)
    print(f"Saved: {output_path}")

doc.close()
print(f"\nExtracted {len(doc)} page(s)")
