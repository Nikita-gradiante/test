# PDF Vectorization Script

This script converts PDF documents into FAISS vector embeddings for use in the case study system.

## Prerequisites

Make sure you have the following packages installed in your virtual environment:

```bash
pip install PyPDF2 langchain langchain-openai langchain-community faiss-cpu openai
```

## Directory Structure

```
backend/
├── vectorize_pdf.py          # Main vectorization script
├── uploads/                  # Place your PDF files here
└── vector_indexes/           # Vector embeddings will be saved here
    └── <pdf_filename>/       # Each PDF gets its own folder
        ├── index.faiss       # FAISS index file
        └── index.pkl         # Metadata pickle file
```

## Usage

### Method 1: Command Line Argument

```bash
# From backend folder
python vectorize_pdf.py uploads/my_case_study.pdf
```

### Method 2: Interactive Mode

```bash
# Run without arguments
python vectorize_pdf.py

# It will prompt you to enter the PDF path
Enter PDF file path: uploads/my_case_study.pdf
```

## Example Workflow

1. **Upload your PDF to the uploads folder:**
   ```
   backend/uploads/deloitte_case_study.pdf
   ```

2. **Run the vectorization script:**
   ```bash
   cd backend
   python vectorize_pdf.py uploads/deloitte_case_study.pdf
   ```

3. **Output will be created at:**
   ```
   backend/vector_indexes/deloitte_case_study/
   ├── index.faiss
   └── index.pkl
   ```

## Process Details

The script performs the following steps:

1. **Read PDF**: Extracts text from all pages using PyPDF2
2. **Split Text**: Chunks text using RecursiveCharacterTextSplitter
   - Chunk size: 300 characters
   - Chunk overlap: 100 characters
3. **Clean Chunks**: Splits oversized chunks into smaller ones
4. **Embed**: Creates embeddings using OpenAI's `text-embedding-3-small` model
5. **Store**: Saves FAISS vector index to disk
6. **Output**: Displays success message with statistics

## Configuration

Default settings (matching gradinate_chatbot):
- **Embedding Model**: `text-embedding-3-small`
- **Chunk Size**: 300 characters
- **Chunk Overlap**: 100 characters
- **Splitter**: RecursiveCharacterTextSplitter

To modify these, edit the constants at the top of `vectorize_pdf.py`.

## Troubleshooting

### Error: "PDF file not found"
- Check the file path is correct
- Use forward slashes `/` or double backslashes `\\` in paths
- Use absolute or relative paths from the backend folder

### Error: "No text could be extracted"
- The PDF might be image-based (scanned)
- Try using OCR to convert images to text first

### Error: "Failed to embed test string"
- Check your OpenAI API key is valid
- Ensure you have internet connection
- Verify API key has sufficient credits

## Notes

- The script uses the same OpenAI API key as the main application
- Vector indexes are saved locally (not in database)
- Each PDF gets a separate folder in `vector_indexes/`
- Existing vector indexes will be overwritten if you re-run the same PDF
