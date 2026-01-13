# Images → PDF

Web application for converting images (JPG/PNG) to PDF file.

## Features

- ✅ Upload multiple images (JPG/PNG)
- ✅ Preview uploaded images
- ✅ Change image order (Up/Down buttons)
- ✅ Remove individual images
- ✅ Convert all images to a single PDF file
- ✅ Each image becomes a separate PDF page
- ✅ Automatic download of result (images.pdf)

## Technologies

- **React 19** - UI library
- **Vite** - build tool and dev server
- **pdf-lib** - PDF library

## Installation and Running

```bash
# Install dependencies
npm install

# Run dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── components/
│   └── ImageToPdf/
│       ├── ImageToPdf.jsx    # Main component
│       └── ImageToPdf.css    # Component styles
├── lib/
│   ├── files.ts              # File utilities
│   └── pdf.ts                # PDF utilities
├── App.jsx                   # Root component
├── App.css                   # Global styles
├── index.css                 # Base styles
└── main.jsx                  # Entry point
```

## Implementation Features

- **Minimal dependencies**: only uses `pdf-lib` for PDF work
- **No memory leaks**: proper resource cleanup via `revokeObjectURL`
- **Error handling**: try/catch blocks and user error display
- **Disabled states**: button blocking during conversion
- **File validation**: only JPG and PNG images are accepted

## Usage

1. Click the "Select Images (JPG/PNG)" button
2. Select one or more images
3. Preview uploaded images
4. Change order if needed using ↑/↓ buttons
5. Remove unwanted images with × button
6. Click "Convert to PDF" to create PDF file
7. The `images.pdf` file will be automatically downloaded

## Лицензия

MIT
