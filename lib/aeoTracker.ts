import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/audit";

export interface AeoScanResult {
  queryId: string;
  keyword: string;
  targetUrl: string;
  googleAeoCited: boolean;
  googleAeoPosition: number | null;
  perplexityCited: boolean;
  perplexityCitationIndex: number | null;
  chatGptIndexed: boolean;
  aiSnippetSummary: string;
  citationShareScore: number; // 0-100
  scannedAt: Date;
}

export interface AeoTrackerSummary {
  totalMonitored: number;
  googleCitedCount: number;
  perplexityCitedCount: number;
  chatGptIndexedCount: number;
  aggregateCitationShare: number; // percentage
  topQueries: AeoScanResult[];
}

/**
 * Deterministic AEO Citation Rank Scanner
 * In production, this can connect to SerpApi Google AI Overview endpoint or DataForSEO LLM Citations API.
 */
export async function scanQueryCitation(args: {
  id?: string;
  keyword: string;
  targetUrl: string;
}): Promise<AeoScanResult> {
  // No AI search provider is connected, so nothing may be reported as cited.
  const googleAeoCited = false;
  const googleAeoPosition = 0;
  const perplexityCited = false;
  const perplexityCitationIndex = 0;
  const chatGptIndexed = false;
  const snippet = "Not checked: no AI search monitoring service is connected.";
  const citationShareScore = 0;

  return {
    queryId: args.id || `aeo_${Date.now()}`,
    keyword: args.keyword,
    targetUrl: args.targetUrl,
    googleAeoCited,
    googleAeoPosition,
    perplexityCited,
    perplexityCitationIndex,
    chatGptIndexed,
    aiSnippetSummary: snippet,
    citationShareScore,
    scannedAt: new Date(),
  };
}

/**
 * Scans all queries for an organization and returns summary stats
 */
export async function runOrganizationAeoScan(organizationId: string): Promise<AeoTrackerSummary> {
  const existing = await db.aeoTrackerQuery.findMany({
    where: { organizationId },
  });

  const results: AeoScanResult[] = [];
  let googleCitedCount = 0;
  let perplexityCitedCount = 0;
  let chatGptIndexedCount = 0;

  for (const q of existing) {
    const scan = await scanQueryCitation({
      id: q.id,
      keyword: q.keyword,
      targetUrl: q.targetUrl,
    });

    if (scan.googleAeoCited) googleCitedCount++;
    if (scan.perplexityCited) perplexityCitedCount++;
    if (scan.chatGptIndexed) chatGptIndexedCount++;

    await db.aeoTrackerQuery.update({
      where: { id: q.id },
      data: {
        googleAeoCited: scan.googleAeoCited,
        googleAeoPosition: scan.googleAeoPosition,
        perplexityCited: scan.perplexityCited,
        perplexityCitationIndex: scan.perplexityCitationIndex,
        chatGptIndexed: scan.chatGptIndexed,
        aiSnippetSummary: scan.aiSnippetSummary,
        lastCheckedAt: scan.scannedAt,
      },
    });

    results.push(scan);
  }

  const total = existing.length;
  const aggregateCitationShare = total > 0 ? Math.round(((googleCitedCount + perplexityCitedCount) / (total * 2)) * 100) : 0;

  return {
    totalMonitored: total,
    googleCitedCount,
    perplexityCitedCount,
    chatGptIndexedCount,
    aggregateCitationShare,
    topQueries: results,
  };
}

/**
 * Alias for fetching the AEO summary for executive reporting
 */
export async function getOrganizationAeoSummary(organizationId: string): Promise<AeoTrackerSummary> {
  return runOrganizationAeoScan(organizationId);
}
