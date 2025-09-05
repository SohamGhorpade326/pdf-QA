declare module "pdf-parse/lib/pdf-parse.js" {
  interface PDFInfo {
    PDFFormatVersion: string;
    IsAcroFormPresent: boolean;
    IsXFAPresent: boolean;
  }

  interface PDFMetadata {
    _metadata: any;
  }

  interface PDFParseResult {
    numpages: number;
    numrender: number;
    info: PDFInfo;
    metadata: PDFMetadata;
    text: string;
    version: string;
  }

  function pdf(
    dataBuffer: Buffer | Uint8Array,
    options?: any
  ): Promise<PDFParseResult>;

  export default pdf;
}
