// Enterprise-Grade AI Legal Analyzer
// This system provides advanced AI-powered analysis for legal evidence collection

import OpenAI from 'openai';

export interface LegalAnalysis {
  // Core Analysis
  intent: string;
  workflow: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  complianceScore: number;
  
  // Legal Classification
  legalCategory: 'contract_formation' | 'fraud_detection' | 'compliance_violation' | 'data_breach' | 'financial_misconduct' | 'hr_incident' | 'intellectual_property' | 'regulatory_violation' | 'general';
  jurisdiction: string;
  applicableLaws: string[];
  
  // Behavioral Analysis
  userBehavior: {
    pattern: string;
    anomalies: string[];
    redFlags: string[];
    trustScore: number;
  };
  
  // Evidence Quality
  evidenceStrength: number;
  admissibilityFactors: string[];
  chainOfCustody: string;
  
  // AI Insights
  aiInsights: {
    keywords: string[];
    sentiment: 'positive' | 'negative' | 'neutral' | 'suspicious';
    context: string;
    recommendations: string[];
    precedents: string[];
  };
  
  // Compliance & Regulatory
  compliance: {
    gdpr: boolean;
    hipaa: boolean;
    sox: boolean;
    pci: boolean;
    iso27001: boolean;
    violations: string[];
  };
  
  // Financial Analysis
  financialImpact?: {
    estimatedLoss: number;
    currency: string;
    riskFactors: string[];
  };
  
  // Timeline Analysis
  timeline: {
    criticalEvents: any[];
    sequenceAnalysis: string;
    causality: string[];
  };
}

export interface AdvancedActivityEvent {
  id: string;
  timestamp: Date;
  type: string;
  category: string;
  confidence: number;
  activity: string;
  
  // Enhanced Element Data
  element?: {
    tagName: string;
    id: string;
    className: string;
    textContent: string;
    value: string;
    href: string;
    placeholder: string;
    type: string;
    name: string;
    role: string;
    ariaLabel: string;
    dataAttributes: Record<string, string>;
    computedStyles: Record<string, string>;
  };
  
  // Enhanced Context
  context?: {
    pageUrl: string;
    pageTitle: string;
    viewportSize: { width: number; height: number };
    mousePosition: { x: number; y: number };
    scrollPosition: { x: number; y: number };
    focusedElement: string;
    previousElement: string;
    userAgent: string;
    sessionDuration: number;
    pageLoadTime: number;
  };
  
  // Form Analysis
  formData?: {
    formId: string;
    fieldName: string;
    fieldType: string;
    oldValue: string;
    newValue: string;
    validationState: string;
    sensitiveData: boolean;
    dataClassification: 'public' | 'internal' | 'confidential' | 'restricted';
  };
  
  // Network Analysis
  networkData?: {
    requests: any[];
    responses: any[];
    errors: any[];
    performance: any;
  };
  
  // Screenshot Evidence
  evidence?: {
    screenshot: string;
    domSnapshot: string;
    consoleLogs: string[];
    errorLogs: string[];
  };
  
  // Legal Metadata
  legalMetadata: {
    chainOfCustody: string;
    integrityHash: string;
    tamperProof: boolean;
    admissible: boolean;
    jurisdictionCompliant: boolean;
    encryptionLevel: string;
  };
  
  // AI Analysis
  aiAnalysis?: LegalAnalysis;
}

class AILegalAnalyzer {
  private openai: OpenAI | null = null;
  private sessionId: string;
  private activities: AdvancedActivityEvent[] = [];
  private analysisCache: Map<string, LegalAnalysis> = new Map();
  
  constructor(sessionId: string) {
    this.sessionId = sessionId;
    this.initializeAI();
  }
  
  private initializeAI() {
    try {
      const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;
      if (apiKey) {
        this.openai = new OpenAI({
          apiKey,
          dangerouslyAllowBrowser: true
        });
        console.log('🤖 AI Legal Analyzer initialized with OpenAI');
      } else {
        console.log('⚠️ OpenAI API key not found, using fallback analysis');
      }
    } catch (error) {
      console.error('❌ Failed to initialize AI:', error);
    }
  }
  
  public async analyzeActivity(activity: AdvancedActivityEvent): Promise<LegalAnalysis> {
    // Check cache first
    const cacheKey = this.generateCacheKey(activity);
    if (this.analysisCache.has(cacheKey)) {
      return this.analysisCache.get(cacheKey)!;
    }
    
    let analysis: LegalAnalysis;
    
    if (this.openai) {
      analysis = await this.performAIAnalysis(activity);
    } else {
      analysis = await this.performFallbackAnalysis(activity);
    }
    
    // Cache the result
    this.analysisCache.set(cacheKey, analysis);
    
    return analysis;
  }
  
  private async performAIAnalysis(activity: AdvancedActivityEvent): Promise<LegalAnalysis> {
    try {
      const prompt = this.buildAnalysisPrompt(activity);
      
      const response = await this.openai!.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: `You are an expert legal analyst specializing in digital evidence and compliance. Analyze the provided user activity for legal implications, compliance issues, and risk assessment. Provide detailed, professional analysis suitable for legal proceedings.`
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 2000
      });
      
      const analysisText = response.choices[0]?.message?.content || '';
      return this.parseAIAnalysis(analysisText, activity);
      
    } catch (error) {
      console.error('❌ AI analysis failed:', error);
      return this.performFallbackAnalysis(activity);
    }
  }
  
  private buildAnalysisPrompt(activity: AdvancedActivityEvent): string {
    const context = {
      activity: activity.activity,
      type: activity.type,
      category: activity.category,
      element: activity.element,
      formData: activity.formData,
      context: activity.context,
      timestamp: activity.timestamp.toISOString(),
      sessionId: this.sessionId
    };
    
    return `Analyze this user activity for legal implications:

Activity: ${JSON.stringify(context, null, 2)}

Provide analysis in the following JSON format:
{
  "intent": "Brief description of user intent",
  "workflow": "Workflow or process being followed",
  "riskLevel": "low|medium|high|critical",
  "complianceScore": 0-100,
  "legalCategory": "contract_formation|fraud_detection|compliance_violation|data_breach|financial_misconduct|hr_incident|intellectual_property|regulatory_violation|general",
  "jurisdiction": "Applicable jurisdiction",
  "applicableLaws": ["List of applicable laws"],
  "userBehavior": {
    "pattern": "Behavioral pattern identified",
    "anomalies": ["List of anomalies"],
    "redFlags": ["List of red flags"],
    "trustScore": 0-100
  },
  "evidenceStrength": 0-100,
  "admissibilityFactors": ["Factors affecting admissibility"],
  "chainOfCustody": "Chain of custody status",
  "aiInsights": {
    "keywords": ["Key terms identified"],
    "sentiment": "positive|negative|neutral|suspicious",
    "context": "Contextual analysis",
    "recommendations": ["Legal recommendations"],
    "precedents": ["Relevant legal precedents"]
  },
  "compliance": {
    "gdpr": true/false,
    "hipaa": true/false,
    "sox": true/false,
    "pci": true/false,
    "iso27001": true/false,
    "violations": ["Compliance violations"]
  }
}`;
  }
  
  private async parseAIAnalysis(analysisText: string, activity: AdvancedActivityEvent): Promise<LegalAnalysis> {
    try {
      // Extract JSON from AI response
      const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          ...parsed,
          financialImpact: this.assessFinancialImpact(activity),
          timeline: this.analyzeTimeline(activity)
        };
      }
    } catch (error) {
      console.error('❌ Failed to parse AI analysis:', error);
    }
    
    // Fallback to basic analysis
    return await this.performFallbackAnalysis(activity);
  }
  
  private async performFallbackAnalysis(activity: AdvancedActivityEvent): Promise<LegalAnalysis> {
    // Advanced rule-based analysis when AI is not available
    const analysis: LegalAnalysis = {
      intent: this.detectIntent(activity),
      workflow: this.identifyWorkflow(activity),
      riskLevel: this.assessRiskLevel(activity),
      complianceScore: this.calculateComplianceScore(activity),
      legalCategory: this.classifyLegalCategory(activity),
      jurisdiction: 'Global',
      applicableLaws: this.identifyApplicableLaws(activity),
      userBehavior: this.analyzeUserBehavior(activity),
      evidenceStrength: this.calculateEvidenceStrength(activity),
      admissibilityFactors: this.assessAdmissibility(activity),
      chainOfCustody: 'Maintained',
      aiInsights: this.generateInsights(activity),
      compliance: this.checkCompliance(activity),
      financialImpact: this.assessFinancialImpact(activity),
      timeline: this.analyzeTimeline(activity)
    };
    
    return analysis;
  }
  
  private detectIntent(activity: AdvancedActivityEvent): string {
    const { type, element, formData } = activity;
    
    if (type === 'input' && formData) {
      if (formData.fieldName.toLowerCase().includes('password')) return 'Authentication';
      if (formData.fieldName.toLowerCase().includes('email')) return 'Communication';
      if (formData.fieldName.toLowerCase().includes('amount') || formData.fieldName.toLowerCase().includes('price')) return 'Financial Transaction';
      if (formData.fieldName.toLowerCase().includes('contract') || formData.fieldName.toLowerCase().includes('agreement')) return 'Contract Formation';
      return 'Data Entry';
    }
    
    if (type === 'click') {
      if (element?.textContent?.toLowerCase().includes('delete')) return 'Destructive Action';
      if (element?.textContent?.toLowerCase().includes('submit')) return 'Form Submission';
      if (element?.textContent?.toLowerCase().includes('download')) return 'Data Export';
      if (element?.textContent?.toLowerCase().includes('upload')) return 'Data Import';
      return 'Navigation';
    }
    
    return 'General Interaction';
  }
  
  private identifyWorkflow(activity: AdvancedActivityEvent): string {
    const { type, element, formData } = activity;
    
    if (formData?.fieldName?.toLowerCase().includes('payment')) return 'Financial Processing';
    if (formData?.fieldName?.toLowerCase().includes('personal')) return 'Data Collection';
    if (element?.textContent?.toLowerCase().includes('login')) return 'Authentication';
    if (element?.textContent?.toLowerCase().includes('sign')) return 'Document Signing';
    if (element?.textContent?.toLowerCase().includes('approve')) return 'Approval Process';
    
    return 'General Workflow';
  }
  
  private assessRiskLevel(activity: AdvancedActivityEvent): 'low' | 'medium' | 'high' | 'critical' {
    const { type, element, formData } = activity;
    
    // Critical risk indicators
    if (element?.textContent?.toLowerCase().includes('delete') && 
        element?.textContent?.toLowerCase().includes('account')) return 'critical';
    if (formData?.fieldName?.toLowerCase().includes('ssn') || 
        formData?.fieldName?.toLowerCase().includes('social')) return 'critical';
    if (formData?.fieldName?.toLowerCase().includes('credit') && 
        formData?.fieldName?.toLowerCase().includes('card')) return 'critical';
    
    // High risk indicators
    if (formData?.fieldName?.toLowerCase().includes('password')) return 'high';
    if (element?.textContent?.toLowerCase().includes('delete')) return 'high';
    if (formData?.fieldName?.toLowerCase().includes('amount') && 
        parseFloat(formData.newValue) > 10000) return 'high';
    
    // Medium risk indicators
    if (formData?.fieldName?.toLowerCase().includes('email')) return 'medium';
    if (formData?.fieldName?.toLowerCase().includes('phone')) return 'medium';
    if (element?.textContent?.toLowerCase().includes('download')) return 'medium';
    
    return 'low';
  }
  
  private calculateComplianceScore(activity: AdvancedActivityEvent): number {
    let score = 100;
    
    // Deduct points for compliance violations
    if (activity.formData?.sensitiveData) score -= 20;
    if (activity.aiAnalysis?.riskLevel === 'critical') score -= 30;
    if (activity.aiAnalysis?.riskLevel === 'high') score -= 15;
    if (activity.aiAnalysis?.riskLevel === 'medium') score -= 10;
    
    // Add points for good practices
    if (activity.legalMetadata.encryptionLevel === 'AES-256') score += 10;
    if (activity.legalMetadata.tamperProof) score += 15;
    if (activity.legalMetadata.admissible) score += 20;
    
    return Math.max(0, Math.min(100, score));
  }
  
  private classifyLegalCategory(activity: AdvancedActivityEvent): LegalAnalysis['legalCategory'] {
    const { type, element, formData } = activity;
    
    if (formData?.fieldName?.toLowerCase().includes('contract')) return 'contract_formation';
    if (formData?.fieldName?.toLowerCase().includes('ssn') || 
        formData?.fieldName?.toLowerCase().includes('social')) return 'fraud_detection';
    if (element?.textContent?.toLowerCase().includes('delete') && 
        element?.textContent?.toLowerCase().includes('data')) return 'data_breach';
    if (formData?.fieldName?.toLowerCase().includes('amount') && 
        parseFloat(formData.newValue) > 10000) return 'financial_misconduct';
    if (element?.textContent?.toLowerCase().includes('employee') || 
        element?.textContent?.toLowerCase().includes('hr')) return 'hr_incident';
    
    return 'general';
  }
  
  private identifyApplicableLaws(activity: AdvancedActivityEvent): string[] {
    const laws: string[] = [];
    
    if (activity.formData?.fieldName?.toLowerCase().includes('personal')) {
      laws.push('GDPR', 'CCPA', 'PIPEDA');
    }
    
    if (activity.formData?.fieldName?.toLowerCase().includes('health')) {
      laws.push('HIPAA');
    }
    
    if (activity.formData?.fieldName?.toLowerCase().includes('financial')) {
      laws.push('SOX', 'GLBA', 'PCI-DSS');
    }
    
    if (activity.formData?.fieldName?.toLowerCase().includes('ssn')) {
      laws.push('Identity Theft Protection Act');
    }
    
    return laws;
  }
  
  private analyzeUserBehavior(activity: AdvancedActivityEvent): LegalAnalysis['userBehavior'] {
    const anomalies: string[] = [];
    const redFlags: string[] = [];
    
    // Detect anomalies
    if (activity.context?.sessionDuration && activity.context.sessionDuration > 3600000) {
      anomalies.push('Extended session duration');
    }
    
    if (activity.type === 'input' && activity.formData?.oldValue && 
        activity.formData.oldValue.length > 100) {
      anomalies.push('Large data input');
    }
    
    // Detect red flags
    if (activity.element?.textContent?.toLowerCase().includes('delete')) {
      redFlags.push('Destructive action attempted');
    }
    
    if (activity.formData?.fieldName?.toLowerCase().includes('ssn')) {
      redFlags.push('Sensitive data access');
    }
    
    const trustScore = Math.max(0, 100 - (anomalies.length * 10) - (redFlags.length * 20));
    
    return {
      pattern: this.identifyBehaviorPattern(activity),
      anomalies,
      redFlags,
      trustScore
    };
  }
  
  private identifyBehaviorPattern(activity: AdvancedActivityEvent): string {
    // Analyze behavior patterns
    if (activity.type === 'input' && activity.formData?.fieldType === 'password') {
      return 'Authentication Pattern';
    }
    
    if (activity.type === 'click' && activity.element?.textContent?.toLowerCase().includes('submit')) {
      return 'Form Submission Pattern';
    }
    
    if (activity.type === 'input' && activity.formData?.fieldName?.toLowerCase().includes('amount')) {
      return 'Financial Transaction Pattern';
    }
    
    return 'General Interaction Pattern';
  }
  
  private calculateEvidenceStrength(activity: AdvancedActivityEvent): number {
    let strength = 50; // Base strength
    
    // Add strength for good evidence
    if (activity.evidence?.screenshot) strength += 20;
    if (activity.evidence?.domSnapshot) strength += 15;
    if (activity.legalMetadata.tamperProof) strength += 15;
    if (activity.legalMetadata.admissible) strength += 10;
    
    // Reduce strength for weak evidence
    if (!activity.context?.pageUrl) strength -= 10;
    if (!activity.timestamp) strength -= 15;
    if (!activity.element) strength -= 5;
    
    return Math.max(0, Math.min(100, strength));
  }
  
  private assessAdmissibility(activity: AdvancedActivityEvent): string[] {
    const factors: string[] = [];
    
    if (activity.legalMetadata.tamperProof) {
      factors.push('Evidence integrity maintained');
    } else {
      factors.push('Evidence integrity compromised');
    }
    
    if (activity.legalMetadata.chainOfCustody) {
      factors.push('Chain of custody established');
    } else {
      factors.push('Chain of custody broken');
    }
    
    if (activity.timestamp) {
      factors.push('Timestamp verified');
    } else {
      factors.push('Timestamp missing');
    }
    
    if (activity.evidence?.screenshot) {
      factors.push('Visual evidence available');
    } else {
      factors.push('No visual evidence');
    }
    
    return factors;
  }
  
  private generateInsights(activity: AdvancedActivityEvent): LegalAnalysis['aiInsights'] {
    const keywords: string[] = [];
    const recommendations: string[] = [];
    
    // Extract keywords
    if (activity.element?.textContent) {
      keywords.push(...activity.element.textContent.split(' ').slice(0, 5));
    }
    
    if (activity.formData?.fieldName) {
      keywords.push(activity.formData.fieldName);
    }
    
    // Generate recommendations
    if (activity.aiAnalysis?.riskLevel === 'critical') {
      recommendations.push('Immediate legal review required');
      recommendations.push('Consider legal action');
      recommendations.push('Document all related activities');
    }
    
    if (activity.aiAnalysis?.riskLevel === 'high') {
      recommendations.push('Enhanced monitoring recommended');
      recommendations.push('Review compliance procedures');
    }
    
    const sentiment = this.analyzeSentiment(activity);
    const context = this.generateContext(activity);
    const precedents = this.identifyPrecedents(activity);
    
    return {
      keywords: [...new Set(keywords)],
      sentiment,
      context,
      recommendations,
      precedents
    };
  }
  
  private analyzeSentiment(activity: AdvancedActivityEvent): 'positive' | 'negative' | 'neutral' | 'suspicious' {
    const { type, element, formData } = activity;
    
    if (element?.textContent?.toLowerCase().includes('delete') || 
        element?.textContent?.toLowerCase().includes('remove')) {
      return 'suspicious';
    }
    
    if (formData?.fieldName?.toLowerCase().includes('ssn') || 
        formData?.fieldName?.toLowerCase().includes('password')) {
      return 'suspicious';
    }
    
    if (element?.textContent?.toLowerCase().includes('submit') || 
        element?.textContent?.toLowerCase().includes('save')) {
      return 'positive';
    }
    
    if (element?.textContent?.toLowerCase().includes('cancel') || 
        element?.textContent?.toLowerCase().includes('error')) {
      return 'negative';
    }
    
    return 'neutral';
  }
  
  private generateContext(activity: AdvancedActivityEvent): string {
    const context = [];
    
    if (activity.context?.pageTitle) {
      context.push(`Page: ${activity.context.pageTitle}`);
    }
    
    if (activity.formData?.fieldName) {
      context.push(`Field: ${activity.formData.fieldName}`);
    }
    
    if (activity.element?.textContent) {
      context.push(`Element: ${activity.element.textContent.substring(0, 50)}`);
    }
    
    return context.join(' | ');
  }
  
  private identifyPrecedents(activity: AdvancedActivityEvent): string[] {
    const precedents: string[] = [];
    
    if (activity.formData?.fieldName?.toLowerCase().includes('ssn')) {
      precedents.push('Identity theft cases');
      precedents.push('Data breach litigation');
    }
    
    if (activity.formData?.fieldName?.toLowerCase().includes('amount') && 
        parseFloat(activity.formData.newValue) > 10000) {
      precedents.push('Financial fraud cases');
      precedents.push('Money laundering investigations');
    }
    
    if (activity.element?.textContent?.toLowerCase().includes('delete')) {
      precedents.push('Data destruction cases');
      precedents.push('Spoliation of evidence');
    }
    
    return precedents;
  }
  
  private checkCompliance(activity: AdvancedActivityEvent): LegalAnalysis['compliance'] {
    const violations: string[] = [];
    
    // Check GDPR compliance
    const gdpr = !activity.formData?.fieldName?.toLowerCase().includes('personal') || 
                 activity.formData?.dataClassification === 'public';
    
    // Check HIPAA compliance
    const hipaa = !activity.formData?.fieldName?.toLowerCase().includes('health') || 
                  activity.formData?.dataClassification === 'confidential';
    
    // Check SOX compliance
    const sox = !activity.formData?.fieldName?.toLowerCase().includes('financial') || 
                activity.legalMetadata.encryptionLevel === 'AES-256';
    
    // Check PCI compliance
    const pci = !activity.formData?.fieldName?.toLowerCase().includes('credit') || 
                activity.legalMetadata.encryptionLevel === 'AES-256';
    
    // Check ISO27001 compliance
    const iso27001 = activity.legalMetadata.tamperProof && 
                     activity.legalMetadata.chainOfCustody;
    
    // Record violations
    if (!gdpr) violations.push('GDPR violation - Personal data handling');
    if (!hipaa) violations.push('HIPAA violation - Health data exposure');
    if (!sox) violations.push('SOX violation - Financial data security');
    if (!pci) violations.push('PCI violation - Payment data security');
    if (!iso27001) violations.push('ISO27001 violation - Information security');
    
    return {
      gdpr: !!gdpr,
      hipaa: !!hipaa,
      sox: !!sox,
      pci: !!pci,
      iso27001: !!iso27001,
      violations
    };
  }
  
  private assessFinancialImpact(activity: AdvancedActivityEvent): LegalAnalysis['financialImpact'] {
    if (!activity.formData?.fieldName?.toLowerCase().includes('amount')) {
      return undefined;
    }
    
    const amount = parseFloat(activity.formData.newValue);
    if (isNaN(amount)) return undefined;
    
    let estimatedLoss = 0;
    const riskFactors: string[] = [];
    
    if (amount > 100000) {
      estimatedLoss = amount * 0.1; // 10% risk
      riskFactors.push('High-value transaction');
    } else if (amount > 10000) {
      estimatedLoss = amount * 0.05; // 5% risk
      riskFactors.push('Medium-value transaction');
    } else {
      estimatedLoss = amount * 0.01; // 1% risk
      riskFactors.push('Low-value transaction');
    }
    
    if (activity.aiAnalysis?.riskLevel === 'critical') {
      estimatedLoss *= 2;
      riskFactors.push('Critical risk level');
    }
    
    return {
      estimatedLoss: Math.round(estimatedLoss),
      currency: 'USD',
      riskFactors
    };
  }
  
  private analyzeTimeline(activity: AdvancedActivityEvent): LegalAnalysis['timeline'] {
    const criticalEvents = [{
      timestamp: activity.timestamp,
      event: activity.activity,
      significance: activity.aiAnalysis?.riskLevel || 'low'
    }];
    
    const sequenceAnalysis = `Activity occurred at ${activity.timestamp.toISOString()}`;
    const causality = ['Direct user action'];
    
    return {
      criticalEvents,
      sequenceAnalysis,
      causality
    };
  }
  
  private generateCacheKey(activity: AdvancedActivityEvent): string {
    return `${activity.type}_${activity.element?.tagName}_${activity.formData?.fieldName}_${activity.timestamp.getTime()}`;
  }
  
  public getAnalysisSummary(): any {
    const analyses = Array.from(this.analysisCache.values());
    
    const riskDistribution = analyses.reduce((acc, analysis) => {
      acc[analysis.riskLevel] = (acc[analysis.riskLevel] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const averageComplianceScore = analyses.reduce((acc, analysis) => acc + analysis.complianceScore, 0) / analyses.length;
    
    const legalCategories = analyses.reduce((acc, analysis) => {
      acc[analysis.legalCategory] = (acc[analysis.legalCategory] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return {
      totalAnalyses: analyses.length,
      riskDistribution,
      averageComplianceScore: Math.round(averageComplianceScore),
      legalCategories,
      criticalIssues: analyses.filter(a => a.riskLevel === 'critical').length,
      complianceViolations: analyses.filter(a => a.compliance.violations.length > 0).length
    };
  }
}

export default AILegalAnalyzer; 