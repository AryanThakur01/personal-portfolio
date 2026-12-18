import { useEffect } from 'react';

interface IPdfViewerProps {
  src: string;
  title: string;
}

// Full-screen PDF viewer so a document can live at a clean route
// (e.g. /resume) while its hashed asset URL keeps working on its own.
export function PdfViewer({ src, title }: IPdfViewerProps) {
  useEffect(() => {
    const prev = document.title;
    document.title = title;
    return () => {
      document.title = prev;
    };
  }, [title]);

  return (
    <iframe
      src={src}
      title={title}
      className="fixed inset-0 z-[10000000] h-screen w-screen border-0 bg-bg"
    />
  );
}
