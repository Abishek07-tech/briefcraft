import { AnalysisOutput, RequirementItem } from '../validators/analysis.schema';

function normalizeText(text: string): string {
  return text.replace(/\s+/g, ' ').trim().toLowerCase();
}

export function quoteExistsInSource(
  originalText: string,
  quote: string | null | undefined
): boolean {
  if (!quote || !quote.trim()) {
    return false;
  }
  return normalizeText(originalText).includes(normalizeText(quote));
}

export function validateAndSanitizeEvidence(
  originalText: string,
  analysis: AnalysisOutput
): AnalysisOutput {
  const warnings = [...analysis.warnings];
  const verifiedConfirmed: RequirementItem[] = [];
  const sanitizedUnclear: RequirementItem[] = [];

  for (const item of analysis.confirmedRequirements) {
    if (quoteExistsInSource(originalText, item.originalQuote)) {
      verifiedConfirmed.push({
        ...item,
        classification: 'CONFIRMED',
        evidenceStatus: 'VERIFIED',
      });
    } else {
      warnings.push(
        `Rejected confirmed requirement "${item.title}": quote missing or not found in original request.`
      );
      sanitizedUnclear.push({
        ...item,
        classification: 'UNCLEAR',
        evidenceStatus: 'INVALID_QUOTE',
        explanation: `${item.explanation} (Downgraded: supporting quote could not be verified in original request.)`,
      });
    }
  }

  for (const item of analysis.unclearRequirements) {
    if (item.originalQuote === null) {
      sanitizedUnclear.push({
        ...item,
        classification: 'UNCLEAR',
        evidenceStatus: 'NOT_APPLICABLE',
      });
    } else if (quoteExistsInSource(originalText, item.originalQuote)) {
      sanitizedUnclear.push({
        ...item,
        classification: 'UNCLEAR',
        evidenceStatus: 'VERIFIED',
      });
    } else {
      warnings.push(
        `Unclear requirement "${item.title}" had an unverified quote.`
      );
      sanitizedUnclear.push({
        ...item,
        classification: 'UNCLEAR',
        evidenceStatus: 'INVALID_QUOTE',
      });
    }
  }

  const sanitizedMissing: RequirementItem[] = analysis.missingRequirements.map(
    (item) => ({
      ...item,
      classification: 'MISSING',
      originalQuote: null,
      evidenceStatus: 'NOT_APPLICABLE',
    })
  );

  const verifiedVagueWords = analysis.vagueWords.filter((vw) => {
    const exists = quoteExistsInSource(originalText, vw.originalQuote);
    if (!exists) {
      warnings.push(
        `Removed vague word "${vw.expression}" because its quote was not found in original request.`
      );
    }
    return exists;
  });

  return {
    projectSummary: analysis.projectSummary,
    confirmedRequirements: verifiedConfirmed,
    unclearRequirements: sanitizedUnclear,
    missingRequirements: sanitizedMissing,
    vagueWords: verifiedVagueWords,
    warnings,
  };
}

