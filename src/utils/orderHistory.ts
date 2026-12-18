import { formatDays, formatLKR } from '../data/pricing';
import type { BillLine } from '../data/pricing';

export const SAVED_ORDERS_STORAGE_KEY = 'pedit_lab_saved_orders_v1';
export const MAX_SAVED_ORDERS = 20;

export interface SavedOrderDocument {
  name: string;
  size: number;
  sizeLabel: string;
}

export interface SavedOrderRecord {
  id: string;
  createdAt: string;
  audience: 'student' | 'business';
  serviceId: string;
  serviceName: string;
  planId: string;
  planName: string;
  planPrice: number;
  lines: BillLine[];
  total: number;
  days: number;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  notes: string;
  figmaUrl: string;
  documents: SavedOrderDocument[];
  deliveryChannel: 'WhatsApp' | 'Email' | 'WhatsApp + Email';
  whatsappUrl: string;
  mailtoUrl?: string;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

export function toSavedOrderDocuments(files: File[]): SavedOrderDocument[] {
  return files.map((file) => ({
    name: file.name,
    size: file.size,
    sizeLabel: formatFileSize(file.size),
  }));
}

export interface OrderMessageInput {
  orderRef: string;
  audience: 'student' | 'business';
  serviceName: string;
  planName: string;
  planPrice: number;
  lines: BillLine[];
  total: number;
  days: number;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  notes: string;
  figmaUrl: string;
  documents: SavedOrderDocument[];
}

export function buildOrderWhatsAppMessage(input: OrderMessageInput): string {
  const addonLines =
    input.lines
      .slice(1)
      .map((l) => `- ${l.label} (${formatLKR(l.amount)})`)
      .join('\n') || 'No add-ons selected';

  const title =
    input.audience === 'student'
      ? 'New University Support Request'
      : 'New Order Request';

  const parts = [
    `*${title}!* (${input.orderRef})`,
    '',
    `*Client:* ${input.clientName}`,
    `*Email:* ${input.clientEmail}`,
    `*Phone:* ${input.clientPhone}`,
    '',
    `*Service:* ${input.serviceName}`,
    `*Plan:* ${input.planName} (${formatLKR(input.planPrice)})`,
    '',
    `*Add-ons:*\n${addonLines}`,
    '',
    `*Total:* ${formatLKR(input.total)}`,
    `*Estimated Duration:* ${formatDays(input.days)}`,
    '',
    `*Project Brief:* ${input.notes || 'N/A'}`,
    `*Figma / Design Link:* ${input.figmaUrl || 'N/A'}`,
  ];

  if (input.documents.length > 0) {
    const docLines = input.documents
      .map((doc, idx) => `${idx + 1}. ${doc.name} (${doc.sizeLabel})`)
      .join('\n');
    const fileNoun = input.documents.length === 1 ? 'file' : 'files';
    parts.push(
      '',
      `*Attached Documents (${input.documents.length}):*\n${docLines}`,
      `_(Please attach these ${input.documents.length} ${fileNoun} directly in this WhatsApp chat.)_`
    );
  }

  return parts.join('\n');
}

export function buildOrderWhatsAppUrl(whatsappNumber: string, input: OrderMessageInput): string {
  const digits = whatsappNumber.replace(/[^\d]/g, '');
  const text = buildOrderWhatsAppMessage(input);
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function buildOrderEmailBody(input: OrderMessageInput): string {
  const addonLines =
    input.lines
      .slice(1)
      .map((l) => `- ${l.label} (${formatLKR(l.amount)})`)
      .join('\n') || 'No add-ons selected';

  const title =
    input.audience === 'student'
      ? 'New University Support Request'
      : 'New Order Request';

  const parts = [
    `${title} (${input.orderRef})`,
    '',
    `Client: ${input.clientName}`,
    `Email: ${input.clientEmail}`,
    `Phone / WhatsApp: ${input.clientPhone}`,
    '',
    `Service: ${input.serviceName}`,
    `Plan: ${input.planName} (${formatLKR(input.planPrice)})`,
    '',
    `Add-ons:\n${addonLines}`,
    '',
    `Total: ${formatLKR(input.total)}`,
    `Estimated Duration: ${formatDays(input.days)}`,
    '',
    `Project Brief: ${input.notes || 'N/A'}`,
    `Figma / Design Link: ${input.figmaUrl || 'N/A'}`,
  ];

  if (input.documents.length > 0) {
    const docLines = input.documents
      .map((doc, idx) => `${idx + 1}. ${doc.name} (${doc.sizeLabel})`)
      .join('\n');
    const fileNoun = input.documents.length === 1 ? 'file' : 'files';
    parts.push(
      '',
      `Attached Documents (${input.documents.length}):\n${docLines}`,
      `Please attach these ${input.documents.length} ${fileNoun} directly to this email before sending.`
    );
  }

  return parts.join('\n');
}

export function buildOrderMailtoUrl(companyEmail: string, input: OrderMessageInput): string {
  const prefix = input.audience === 'student' ? 'University Support Request' : 'Order Request';
  const subject = `${prefix} ${input.orderRef}: ${input.serviceName} (${input.clientName})`;
  const body = buildOrderEmailBody(input);
  return `mailto:${companyEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildPlainOrderSummary(order: SavedOrderRecord): string {
  const addonLines =
    order.lines
      .slice(1)
      .map((l) => `- ${l.label} (${formatLKR(l.amount)})`)
      .join('\n') || 'No add-ons selected';

  const dateLabel = formatOrderTimestamp(order.createdAt);
  const parts = [
    `Order Reference: ${order.id}`,
    `Submitted: ${dateLabel}`,
    `Type: ${order.audience === 'student' ? 'University Project Support' : 'Service Package'}`,
    `Client: ${order.clientName}`,
    `Email: ${order.clientEmail}`,
    `WhatsApp: ${order.clientPhone}`,
    `Service: ${order.serviceName}`,
    `Plan: ${order.planName} (${formatLKR(order.planPrice)})`,
    `Add-ons:\n${addonLines}`,
    `Total Estimate: ${formatLKR(order.total)}`,
    `Estimated Duration: ${formatDays(order.days)}`,
    `Delivery Channel: ${order.deliveryChannel}`,
    `Project Brief: ${order.notes || 'N/A'}`,
    `Figma / Design Link: ${order.figmaUrl || 'N/A'}`,
  ];

  if (order.documents.length > 0) {
    const docLines = order.documents
      .map((doc, idx) => `${idx + 1}. ${doc.name} (${doc.sizeLabel})`)
      .join('\n');
    parts.push(`Attached Documents (${order.documents.length}):\n${docLines}`);
  }

  return parts.join('\n');
}

export function formatOrderTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-LK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function isValidOrderRecord(item: unknown): item is SavedOrderRecord {
  if (!item || typeof item !== 'object') return false;
  const r = item as Record<string, unknown>;
  return (
    typeof r.id === 'string' &&
    typeof r.createdAt === 'string' &&
    (r.audience === 'student' || r.audience === 'business') &&
    typeof r.serviceName === 'string' &&
    typeof r.planName === 'string' &&
    typeof r.total === 'number' &&
    typeof r.days === 'number' &&
    typeof r.clientName === 'string' &&
    Array.isArray(r.lines) &&
    Array.isArray(r.documents)
  );
}

export function loadSavedOrders(): SavedOrderRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SAVED_ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidOrderRecord).slice(0, MAX_SAVED_ORDERS);
  } catch {
    return [];
  }
}

export function saveOrderRecord(record: SavedOrderRecord): SavedOrderRecord[] {
  const existing = loadSavedOrders().filter((item) => item.id !== record.id);
  const next = [record, ...existing].slice(0, MAX_SAVED_ORDERS);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SAVED_ORDERS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota or storage restriction errors so checkout never fails.
    }
  }
  return next;
}

export function deleteSavedOrder(id: string): SavedOrderRecord[] {
  const next = loadSavedOrders().filter((item) => item.id !== id);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SAVED_ORDERS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage restriction errors.
    }
  }
  return next;
}
