import {
  HydratedReceiptRecord,
  ReceiptListRecord,
  ReceiptType
} from '../shared/contracts';

export function inferReceiptType(
  contentType: string
): ReceiptType {
  const normalized = contentType.trim().toLowerCase();

  if (normalized.includes('image')) {
    return 'image';
  }

  if (
    normalized.includes('audio') ||
    normalized.includes('wav') ||
    normalized.includes('mp3') ||
    normalized.includes('m4a')
  ) {
    return 'audio';
  }

  if (normalized.includes('pdf')) {
    return 'pdf';
  }

  return 'link';
}

export function hydrateReceiptRecord(
  record: ReceiptListRecord
): HydratedReceiptRecord {
  return {
    ...record,
    receiptType:
      record.receiptType ??
      inferReceiptType(record.contentType),
    hasExtractedText:
      record.hasExtractedText === true,
    useInResponse:
      record.useInResponse === true
  };
}
