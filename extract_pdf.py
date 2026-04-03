from pypdf import PdfReader
import sys

def extract_text(pdf_path):
    try:
        reader = PdfReader(pdf_path)
        with open('requirements.txt', 'w', encoding='utf-8') as f:
            for page in reader.pages:
                text = page.extract_text()
                if text:
                    f.write(text + '\n')
        print("Extraction successful")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    extract_text('Python_FastAPI_Capstone_SMIT.pdf')
