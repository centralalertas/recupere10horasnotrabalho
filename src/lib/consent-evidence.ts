import type { Choice, Purpose } from "./consent";

const EVIDENCE_KEY = "cookie_consent_evidence";
const CONVERSION_KEY = "meta_conversion_consent";
const NOTICE_VERSION = "2026-12-18";

type ConsentEvidence = {
  id: string;
  at: number;
  actor: "visitor";
  noticeVersion: string;
  choices: Partial<Record<Purpose, Choice>>;
  region: "consent_or_unresolved" | "not_required";
  recipients: ["Lovable", "Meta"];
};

function readEvidence(): ConsentEvidence[] {
  try {
    const value = JSON.parse(localStorage.getItem(EVIDENCE_KEY) ?? "[]");
    return Array.isArray(value) ? (value as ConsentEvidence[]) : [];
  } catch {
    return [];
  }
}

export function saveConsentEvidence(
  choices: Partial<Record<Purpose, Choice>>,
  region: ConsentEvidence["region"],
) {
  const evidence: ConsentEvidence = {
    id: `consent-${Date.now()}`,
    at: Date.now(),
    actor: "visitor",
    noticeVersion: NOTICE_VERSION,
    choices,
    region,
    recipients: ["Lovable", "Meta"],
  };
  try {
    localStorage.setItem(EVIDENCE_KEY, JSON.stringify([...readEvidence(), evidence].slice(-50)));
  } catch {
    // The consent module still applies the visitor's choice if evidence storage is unavailable.
  }
}

export function recordMetaEventConsent(eventName: string, eventID?: string) {
  try {
    const latest = readEvidence().at(-1);
    const previous = JSON.parse(localStorage.getItem(CONVERSION_KEY) ?? "[]");
    const log = Array.isArray(previous) ? previous : [];
    log.push({
      eventName,
      ...(eventID ? { eventID } : {}),
      at: Date.now(),
      consentReference: latest?.id ?? "regional-permission",
      region: latest?.region ?? "not_required",
      noticeVersion: latest?.noticeVersion ?? NOTICE_VERSION,
    });
    localStorage.setItem(CONVERSION_KEY, JSON.stringify(log.slice(-50)));
  } catch {
    // Conversion tracking must not break checkout when local storage is unavailable.
  }
}
