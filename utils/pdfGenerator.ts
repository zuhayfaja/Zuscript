import { jsPDF } from "jspdf";

export const generatePdf = (title: string, content: string, sourceUrl: string, isExact: boolean = true) => {
  const doc = new jsPDF();
  
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - (margin * 2);
  
  // Set Metadata
  doc.setProperties({
    title: title,
    subject: `Transcript for ${sourceUrl}`,
    author: 'TubeScript PDF',
    creator: 'TubeScript using Google Gemini'
  });

  let cursorY = 0;

  // --- Header Section ---
  // Background Header
  doc.setFillColor(79, 70, 229); // Indigo-600
  doc.rect(0, 0, pageWidth, 40, 'F');
  
  cursorY += 15;

  // App Name
  doc.setFontSize(10);
  doc.setTextColor(224, 231, 255); // Indigo-100
  doc.setFont("helvetica", "bold");
  doc.text("TUBESCRIPT PDF", margin, cursorY);

  cursorY += 10;

  // Title (White)
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255); // White
  // Truncate title in header if too long to avoid overflow out of blue box
  let displayTitle = title;
  if (displayTitle.length > 60) displayTitle = displayTitle.substring(0, 57) + "...";
  doc.text(displayTitle, margin, cursorY);

  cursorY = 55; // Reset cursor for body content

  // --- Metadata Section ---
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139); // Slate-500
  doc.setFont("helvetica", "normal");
  
  // Source Link
  const dateStr = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  doc.text(`Generated on: ${dateStr}`, margin, cursorY);
  
  cursorY += 5;
  
  // URL (clickable if supported, but simple text for now)
  const urlText = `Source: ${sourceUrl}`;
  const urlLines = doc.splitTextToSize(urlText, contentWidth);
  doc.text(urlLines, margin, cursorY);
  
  cursorY += (urlLines.length * 5) + 5;

  // Type Badge (simulated)
  if (!isExact) {
    doc.setTextColor(220, 38, 38); // Red-600
    doc.setFont("helvetica", "bold");
    doc.text("[ Summary Only - Exact Transcript Not Found ]", margin, cursorY);
    doc.setFont("helvetica", "normal");
    cursorY += 10;
  }

  // Separator
  doc.setDrawColor(226, 232, 240); // Slate-200
  doc.setLineWidth(0.5);
  doc.line(margin, cursorY, pageWidth - margin, cursorY);
  
  cursorY += 15;

  // --- Content Section ---
  doc.setFontSize(11);
  doc.setTextColor(30, 41, 59); // Slate-800
  doc.setFont("helvetica", "normal");

  const lines = doc.splitTextToSize(content, contentWidth);
  const lineHeight = 7;
  
  lines.forEach((line: string) => {
    // Check for page break
    if (cursorY + lineHeight > pageHeight - margin - 15) { // -15 for footer space
      // Footer before new page
      addFooter(doc, pageWidth, pageHeight, margin);
      
      doc.addPage();
      cursorY = margin + 10; // Start slightly lower on subsequent pages
    }
    doc.text(line, margin, cursorY);
    cursorY += lineHeight;
  });
  
  // Add footer to the last page
  addFooter(doc, pageWidth, pageHeight, margin);

  // Clean filename
  const filename = `${title.replace(/[^a-z0-9]/gi, '_').substring(0, 50).toLowerCase()}_transcript.pdf`;
  doc.save(filename);
};

const addFooter = (doc: jsPDF, pageWidth: number, pageHeight: number, margin: number) => {
  const pageCount = doc.getNumberOfPages();
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184); // Slate-400
  doc.text(`Page ${pageCount}`, pageWidth - margin - 10, pageHeight - 10);
  doc.text("TubeScript PDF Extract", margin, pageHeight - 10);
};