"""
PDF Vectorization Script for Case Studies
==========================================

This standalone script converts PDF documents into FAISS vector embeddings.
It uses the same approach as gradinate_chatbot for consistency.

Usage:
    python vectorize_pdf.py <pdf_file_path>
    
Example:
    python vectorize_pdf.py uploads/my_case_study.pdf

Output:
    - Creates vector index in: vector_indexes/<pdf_filename>/
    - Stores FAISS index and pickle files for retrieval
"""

import os
import sys
from dotenv import load_dotenv

load_dotenv()
from PyPDF2 import PdfReader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import FAISS
from langchain_openai import OpenAIEmbeddings

# ===== Configuration =====
# OpenAI API Key (same as gradinate_chatbot)
API_KEY = os.getenv("OPENAI_API_KEY")

# Embedding model configuration
EMBEDDING_MODEL = "text-embedding-3-small"
CHUNK_SIZE = 300
CHUNK_OVERLAP = 100

# Directories
UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), "uploads")
VECTOR_FOLDER = os.path.join(os.path.dirname(__file__), "vector_indexes")

# Create directories if they don't exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(VECTOR_FOLDER, exist_ok=True)


def split_large_chunks(chunks, max_size=300, overlap=100):
    """
    Split chunks that exceed max_size into smaller chunks.
    This ensures all chunks are within the desired size limit.
    """
    new_chunks = []
    for chunk in chunks:
        if len(chunk) > max_size:
            print(f"  - Splitting large chunk of size {len(chunk)}")
            sub_splitter = RecursiveCharacterTextSplitter(
                separators=[" ", ""],
                chunk_size=max_size,
                chunk_overlap=overlap,
                length_function=len
            )
            sub_chunks = sub_splitter.split_text(chunk)
            new_chunks.extend(sub_chunks)
        else:
            new_chunks.append(chunk)
    return new_chunks


def vectorize_pdf(pdf_path):
    """
    Vectorize a PDF file and create FAISS index.
    
    Args:
        pdf_path (str): Path to the PDF file
        
    Returns:
        str: Success or error message
    """
    print("=" * 80)
    print("PDF VECTORIZATION PROCESS")
    print("=" * 80)
    
    # Validate PDF file exists
    if not os.path.exists(pdf_path):
        error_msg = f"Error: PDF file not found at: {pdf_path}"
        print(error_msg)
        return error_msg
    
    print(f"\n[1/6] Reading PDF file: {pdf_path}")
    
    # Read PDF and extract text
    try:
        pdf_reader = PdfReader(pdf_path)
        text = ""
        
        print(f"      Total pages: {len(pdf_reader.pages)}")
        
        for i, page in enumerate(pdf_reader.pages):
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
                print(f"      Page {i+1}: {len(page_text)} characters extracted")
            else:
                print(f"      Warning: Page {i+1} had no extractable text.")
        
        if not text.strip():
            error_msg = "Error: No text could be extracted from the PDF."
            print(error_msg)
            return error_msg
            
        print(f"\n      Total text extracted: {len(text)} characters")
        
    except Exception as e:
        error_msg = f"Error reading PDF: {str(e)}"
        print(error_msg)
        return error_msg
    
    # Split text into chunks
    print(f"\n[2/6] Splitting text into chunks...")
    print(f"      Chunk size: {CHUNK_SIZE}")
    print(f"      Chunk overlap: {CHUNK_OVERLAP}")
    
    try:
        text_splitter = RecursiveCharacterTextSplitter(
            separators=["\n\n", "\n", " ", ""],
            chunk_size=CHUNK_SIZE,
            chunk_overlap=CHUNK_OVERLAP,
            length_function=len
        )
        chunks = text_splitter.split_text(text)
        print(f"      Initial chunks created: {len(chunks)}")
        
    except Exception as e:
        error_msg = f"Error splitting text: {str(e)}"
        print(error_msg)
        return error_msg
    
    # Clean and validate chunks
    print(f"\n[3/6] Cleaning chunks (handling oversized chunks)...")
    
    try:
        cleaned_chunks = split_large_chunks(chunks, max_size=CHUNK_SIZE, overlap=CHUNK_OVERLAP)
        print(f"      Final chunks after cleaning: {len(cleaned_chunks)}")
        
        if not cleaned_chunks:
            error_msg = "Error: No chunks created. Check the PDF content."
            print(error_msg)
            return error_msg
        
        # Show chunk size statistics
        chunk_sizes = [len(chunk) for chunk in cleaned_chunks]
        print(f"      Average chunk size: {sum(chunk_sizes) / len(chunk_sizes):.1f} characters")
        print(f"      Min chunk size: {min(chunk_sizes)} characters")
        print(f"      Max chunk size: {max(chunk_sizes)} characters")
        
    except Exception as e:
        error_msg = f"Error cleaning chunks: {str(e)}"
        print(error_msg)
        return error_msg
    
    # Prepare output directory
    # Prepare output directory
    filename = os.path.splitext(os.path.basename(pdf_path))[0]
    
    # Sanitize filename for directory creation (remove non-ascii, keep alphanumeric, spaces, hyphens, underscores)
    safe_chars = set("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ._-")
    sanitized_filename = "".join([c for c in filename if c in safe_chars]).strip()
    
    index_folder = os.path.join(VECTOR_FOLDER, sanitized_filename)
    
    print(f"\n[4/6] Preparing vector index folder...")
    print(f"      Output folder: {index_folder}")
    
    try:
        os.makedirs(index_folder, exist_ok=True)
        print(f"      Folder created/verified successfully")
    except Exception as e:
        error_msg = f"Error creating index folder: {str(e)}"
        print(error_msg)
        return error_msg
    
    # Initialize embedding model
    print(f"\n[5/6] Initializing embedding model...")
    print(f"      Model: {EMBEDDING_MODEL}")
    
    try:
        embedding_model = OpenAIEmbeddings(
            model=EMBEDDING_MODEL,
            api_key=API_KEY,
        )
        
        # Test embedding model
        test_text = "Test embedding"
        embedding_model.embed_query(test_text)
        print(f"      Embedding model initialized successfully")
        
    except Exception as e:
        error_msg = f"Error initializing embedding model: {str(e)}"
        print(error_msg)
        return error_msg
    
    # Create and save FAISS vector store
    print(f"\n[6/6] Creating FAISS vector store...")
    print(f"      Processing {len(cleaned_chunks)} chunks...")
    
    try:
        vector_store = FAISS.from_texts(cleaned_chunks, embedding_model)
        print(f"      Vector store created successfully")
        
        # Save to disk
        vector_store.save_local(index_folder)
        print(f"      Vector store saved to: {index_folder}")
        
        success_msg = f"\n{'=' * 80}\nSUCCESS!\n{'=' * 80}\nVector store created and saved successfully!\n\nPDF: {os.path.basename(pdf_path)}\nChunks: {len(cleaned_chunks)}\nOutput: {index_folder}\n{'=' * 80}"
        print(success_msg)
        return success_msg
        
    except Exception as e:
        error_msg = f"Error creating/saving vector store: {str(e)}"
        print(error_msg)
        return error_msg


def main():
    """
    Main function - entry point for the script
    """
    print("\n" + "=" * 80)
    print("PDF TO FAISS VECTORIZATION SCRIPT")
    print("=" * 80)
    
    # Check command line arguments
    if len(sys.argv) < 2:
        print("\nUsage: python vectorize_pdf.py <pdf_file_path>")
        print("\nExample:")
        print("  python vectorize_pdf.py uploads/deloitte_case_study.pdf")
        print("\nOr you can enter the path now:")
        
        pdf_path = input("\nEnter PDF file path: ").strip()
        if not pdf_path:
            print("Error: No PDF path provided. Exiting.")
            sys.exit(1)
    else:
        pdf_path = sys.argv[1]
    
    # Normalize path (handle relative paths)
    if not os.path.isabs(pdf_path):
        pdf_path = os.path.abspath(pdf_path)
    
    print(f"\nPDF Path: {pdf_path}")
    
    # Run vectorization
    result = vectorize_pdf(pdf_path)
    
    # Exit with appropriate code
    if "Error" in result or "Failed" in result:
        print("\n❌ VECTORIZATION FAILED")
        sys.exit(1)
    else:
        print("\n✅ VECTORIZATION COMPLETED SUCCESSFULLY")
        sys.exit(0)


if __name__ == "__main__":
    main()
