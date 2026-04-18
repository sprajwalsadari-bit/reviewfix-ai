import { Review } from "../types";

/**
 * Calculates an authenticity score for a review based on verified status 
 * and helpfulness consensus.
 */
export function calculateReviewAuthenticity(review: Review): number {
  // Verified status is a strong indicator of authenticity
  const baseScore = review.verified ? 60 : 30;
  
  // Helpfulness ratio (helpful vs not helpful)
  const helpful = review.helpful || 0;
  const notHelpful = review.notHelpful || 0;
  
  // Laplace smoothing to handle low vote counts gracefully
  const helpfulWeight = ((helpful + 1) / (helpful + notHelpful + 2)) * 40;
  
  return Math.min(100, Math.round(baseScore + helpfulWeight));
}

/**
 * Returns a human-readable trust level based on the authenticity score.
 */
export function getTrustLevel(score: number): 'Low' | 'Medium' | 'High' {
  if (score >= 80) return 'High';
  if (score >= 50) return 'Medium';
  return 'Low';
}
