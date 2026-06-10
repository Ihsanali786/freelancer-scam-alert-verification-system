const scamKeywords = [
  'advance payment', 'upfront fee', 'registration fee',
  'urgent', 'immediate payment', 'western union',
  'moneygram', 'gift cards', 'cryptocurrency payment',
  'outside platform', 'whatsapp', 'telegram',
  'fake check', 'overpayment', 'refund scam'
];

class ScamDetectionService {
  
  // Calculate risk score based on reports
  static calculateRiskScore(reports, reviews) {
    let score = 0;
    
    // Ensure reports and reviews are arrays
    const reportsArray = reports || [];
    const reviewsArray = reviews || [];
    
    // Factor 1: Number of reports (30% weight)
    if (reportsArray.length > 10) score += 30;
    else if (reportsArray.length > 5) score += 20;
    else if (reportsArray.length > 2) score += 15;
    else if (reportsArray.length > 0) score += 5;
    
    // Factor 2: Average rating (20% weight)
    const avgRating = this.calculateAverageRating(reviewsArray);
    if (avgRating < 1.5) score += 20;
    else if (avgRating < 2.5) score += 15;
    else if (avgRating < 3.5) score += 10;
    else if (avgRating < 4) score += 5;
    
    // Factor 3: Scam keywords in descriptions (25% weight)
    let keywordScore = 0;
    reportsArray.forEach(report => {
      const description = (report.description || '').toLowerCase();
      scamKeywords.forEach(keyword => {
        if (description.includes(keyword)) {
          keywordScore += 5;
        }
      });
    });
    score += Math.min(keywordScore, 25);
    
    // Factor 4: Scam type severity (25% weight)
    let scamTypeScore = 0;
    const severeTypes = ['Advance Payment', 'Identity Theft', 'Chargeback Fraud'];
    reportsArray.forEach(report => {
      const scamTypes = report.scamType || [];
      scamTypes.forEach(type => {
        if (severeTypes.includes(type)) {
          scamTypeScore += 8;
        } else {
          scamTypeScore += 4;
        }
      });
    });
    score += Math.min(scamTypeScore, 25);
    
    return Math.min(Math.round(score), 100);
  }
  
  // Determine risk level based on score
  static getRiskLevel(score) {
    if (score <= 30) return 'Safe';
    if (score <= 60) return 'Medium';
    return 'High';
  }
  
  // Calculate average rating
  static calculateAverageRating(reviews) {
    if (!reviews || reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + (review.rating || 0), 0);
    return sum / reviews.length;
  }
  
  // Get color based on risk level
  static getRiskColor(riskLevel) {
    switch(riskLevel) {
      case 'Safe': return '#10B981';
      case 'Medium': return '#F59E0B';
      case 'High': return '#EF4444';
      default: return '#6B7280';
    }
  }
  
  // Get emoji based on risk level
  static getRiskEmoji(riskLevel) {
    switch(riskLevel) {
      case 'Safe': return '🟢';
      case 'Medium': return '🟡';
      case 'High': return '🔴';
      default: return '⚪';
    }
  }
  
  // Analyze trending scams
  static analyzeTrendingScams(reports) {
    const scamTypeCount = {};
    const platformCount = {};
    
    (reports || []).forEach(report => {
      const scamTypes = report.scamType || [];
      scamTypes.forEach(type => {
        scamTypeCount[type] = (scamTypeCount[type] || 0) + 1;
      });
      platformCount[report.platform] = (platformCount[report.platform] || 0) + 1;
    });
    
    const trendingScams = Object.entries(scamTypeCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([type, count]) => ({ type, count }));
    
    const mostTargetedPlatform = Object.entries(platformCount)
      .sort((a, b) => b[1] - a[1])[0];
    
    return {
      trendingScams,
      mostTargetedPlatform: mostTargetedPlatform ? {
        platform: mostTargetedPlatform[0],
        count: mostTargetedPlatform[1]
      } : null,
      totalScams: (reports || []).length
    };
  }
}

module.exports = ScamDetectionService;