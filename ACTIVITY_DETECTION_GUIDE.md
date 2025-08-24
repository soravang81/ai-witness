# Advanced Activity Detection Guide

## Overview

This guide explains how to implement comprehensive activity detection for legal-grade evidence collection. The system captures detailed user interactions, analyzes intent, and provides tamper-proof evidence.

## Current Implementation

### What's Already Working

✅ **Basic Activity Detection**
- Click events with element details
- Input events with form data
- Focus/blur events
- Scroll events
- Copy/paste operations
- Form submissions
- File uploads

✅ **Context Capture**
- Page URL and title
- Viewport size and scroll position
- Mouse coordinates
- Element details (tag, id, class, text, value)
- Form field information

✅ **Legal Metadata**
- Chain of custody tracking
- Integrity hashing
- Tamper-proof evidence
- Jurisdiction compliance

✅ **AI Analysis**
- Intent detection (form submission, authentication, destructive actions)
- Workflow analysis (data entry, security, financial)
- Risk level assessment (low, medium, high)
- Compliance scoring
- Keyword extraction
- Sentiment analysis

## Enhanced Features to Implement

### 1. Screenshot Capture

**Install html2canvas:**
```bash
npm install html2canvas
```

**Implementation:**
```typescript
import html2canvas from 'html2canvas';

private async captureScreenshot(): Promise<string> {
  try {
    const canvas = await html2canvas(document.body, {
      useCORS: true,
      allowTaint: true,
      scale: 1,
      logging: false
    });
    return canvas.toDataURL('image/png', 0.8);
  } catch (error) {
    console.error('Screenshot capture failed:', error);
    return '';
  }
}
```

### 2. AI-Powered Intent Analysis

**Install OpenAI or similar:**
```bash
npm install openai
```

**Implementation:**
```typescript
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.NEXT_PUBLIC_OPENAI_API_KEY
});

async function analyzeUserIntent(activity: ActivityEvent): Promise<any> {
  const prompt = `
    Analyze this user activity for legal evidence purposes:
    
    Activity: ${activity.type}
    Element: ${activity.element?.tagName} - ${activity.element?.textContent}
    Context: ${activity.context?.pageTitle}
    
    Provide analysis in JSON format:
    {
      "intent": "user's likely intention",
      "workflow": "current workflow stage",
      "riskLevel": "low|medium|high",
      "complianceScore": 0-100,
      "keywords": ["relevant", "keywords"],
      "sentiment": "positive|negative|neutral",
      "legalImplications": "any legal considerations"
    }
  `;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3
    });

    return JSON.parse(completion.choices[0].message.content || '{}');
  } catch (error) {
    console.error('AI analysis failed:', error);
    return null;
  }
}
```

### 3. Real-time Network Monitoring

**Implementation:**
```typescript
private setupNetworkMonitoring() {
  // Monitor fetch requests
  const originalFetch = window.fetch;
  window.fetch = async (...args) => {
    const startTime = Date.now();
    const url = args[0];
    const method = args[1]?.method || 'GET';
    
    try {
      const response = await originalFetch(...args);
      
      this.recordActivity({
        type: ActivityType.NETWORK_REQUEST,
        category: ActivityCategory.SYSTEM_EVENT,
        confidence: 95,
        context: this.getCurrentContext(),
        evidence: {
          networkRequests: [{
            url: url.toString(),
            method,
            status: response.status,
            duration: Date.now() - startTime,
            timestamp: new Date().toISOString()
          }]
        },
        legalMetadata: this.generateLegalMetadata()
      });
      
      return response;
    } catch (error) {
      // Record failed requests
      this.recordActivity({
        type: ActivityType.ERROR,
        category: ActivityCategory.SYSTEM_EVENT,
        confidence: 90,
        context: this.getCurrentContext(),
        evidence: {
          networkRequests: [{
            url: url.toString(),
            method,
            status: 'error',
            duration: Date.now() - startTime,
            timestamp: new Date().toISOString(),
            error: error.message
          }]
        },
        legalMetadata: this.generateLegalMetadata()
      });
      
      throw error;
    }
  };
}
```

### 4. Advanced Form Analysis

**Implementation:**
```typescript
private analyzeFormContext(form: HTMLFormElement): any {
  const formData = new FormData(form);
  const fields: any[] = [];
  
  // Analyze each form field
  for (const [name, value] of formData.entries()) {
    const field = form.querySelector(`[name="${name}"]`) as HTMLInputElement;
    if (field) {
      fields.push({
        name,
        type: field.type,
        required: field.required,
        pattern: field.pattern,
        placeholder: field.placeholder,
        value: field.type === 'password' ? '[REDACTED]' : value
      });
    }
  }
  
  // Determine form purpose
  const action = form.action.toLowerCase();
  const formText = form.textContent?.toLowerCase() || '';
  
  let purpose = 'general';
  let riskLevel: 'low' | 'medium' | 'high' = 'low';
  
  if (action.includes('login') || action.includes('signin') || formText.includes('login')) {
    purpose = 'authentication';
    riskLevel = 'medium';
  } else if (action.includes('payment') || action.includes('checkout') || formText.includes('payment')) {
    purpose = 'financial';
    riskLevel = 'high';
  } else if (action.includes('register') || action.includes('signup')) {
    purpose = 'registration';
    riskLevel = 'medium';
  }
  
  return {
    purpose,
    riskLevel,
    fields,
    fieldCount: fields.length,
    hasSensitiveData: fields.some(f => f.type === 'password' || f.name.includes('credit')),
    complianceScore: riskLevel === 'high' ? 85 : 95
  };
}
```

### 5. Behavioral Analysis

**Implementation:**
```typescript
private analyzeUserBehavior(): any {
  const activities = this.getActivities();
  const recentActivities = activities.slice(-10); // Last 10 activities
  
  // Analyze patterns
  const clickPattern = recentActivities.filter(a => a.type === ActivityType.CLICK).length;
  const inputPattern = recentActivities.filter(a => a.type === ActivityType.INPUT).length;
  const navigationPattern = recentActivities.filter(a => a.type === ActivityType.NAVIGATION).length;
  
  // Detect suspicious behavior
  const suspiciousPatterns = [];
  
  if (clickPattern > 5) {
    suspiciousPatterns.push('rapid_clicking');
  }
  
  if (inputPattern > 3) {
    suspiciousPatterns.push('rapid_input');
  }
  
  if (navigationPattern > 2) {
    suspiciousPatterns.push('rapid_navigation');
  }
  
  // Calculate behavior score
  const behaviorScore = Math.max(0, 100 - (suspiciousPatterns.length * 20));
  
  return {
    behaviorScore,
    suspiciousPatterns,
    activityRate: activities.length / (Date.now() - activities[0]?.timestamp.getTime() || 1) * 1000,
    riskLevel: behaviorScore < 60 ? 'high' : behaviorScore < 80 ? 'medium' : 'low'
  };
}
```

### 6. Legal Compliance Scoring

**Implementation:**
```typescript
private calculateComplianceScore(activity: ActivityEvent): number {
  let score = 100;
  
  // Deduct points for various factors
  if (activity.aiAnalysis?.riskLevel === 'high') {
    score -= 20;
  }
  
  if (activity.element?.type === 'password') {
    score -= 10; // Sensitive data handling
  }
  
  if (activity.formData?.fieldType === 'submit') {
    score -= 5; // Form submission
  }
  
  if (activity.type === ActivityType.FILE_UPLOAD) {
    score -= 15; // File operations
  }
  
  // Add points for good practices
  if (activity.legalMetadata.tamperProof) {
    score += 10;
  }
  
  if (activity.legalMetadata.jurisdictionCompliant) {
    score += 10;
  }
  
  return Math.max(0, Math.min(100, score));
}
```

## Integration with AI Services

### Option 1: OpenAI GPT-4
- **Best for:** Intent analysis, natural language processing
- **Cost:** ~$0.03 per 1K tokens
- **Use cases:** Activity intent, form purpose analysis, behavioral patterns

### Option 2: Google Cloud Vision API
- **Best for:** Screenshot analysis, OCR
- **Cost:** ~$1.50 per 1K images
- **Use cases:** Text extraction, visual element detection

### Option 3: AWS Rekognition
- **Best for:** Image analysis, content moderation
- **Cost:** ~$1.00 per 1K images
- **Use cases:** Screenshot analysis, content detection

### Option 4: Local AI Models
- **Best for:** Privacy, cost control
- **Options:** TensorFlow.js, ONNX.js
- **Use cases:** Basic intent classification, pattern recognition

## Recommended Implementation Steps

### Phase 1: Enhanced Context (Week 1)
1. Implement screenshot capture with html2canvas
2. Add network request monitoring
3. Enhance form analysis
4. Improve element context capture

### Phase 2: AI Integration (Week 2)
1. Set up OpenAI API integration
2. Implement intent analysis
3. Add behavioral pattern detection
4. Create compliance scoring system

### Phase 3: Advanced Features (Week 3)
1. Add real-time alerts for suspicious activity
2. Implement automated report generation
3. Create dashboard for activity analysis
4. Add export functionality for legal reports

### Phase 4: Optimization (Week 4)
1. Performance optimization
2. Privacy enhancements
3. Compliance auditing
4. User experience improvements

## Privacy and Compliance Considerations

### Data Protection
- **Encryption:** All sensitive data should be encrypted
- **Anonymization:** Personal data should be anonymized where possible
- **Retention:** Implement data retention policies
- **Consent:** Ensure user consent for data collection

### Legal Compliance
- **GDPR:** Implement right to be forgotten
- **CCPA:** Provide data access and deletion
- **HIPAA:** If handling medical data
- **SOX:** For financial compliance

### Security Measures
- **Tamper Detection:** Cryptographic signatures for evidence
- **Access Control:** Role-based access to evidence
- **Audit Logging:** Complete audit trail
- **Secure Storage:** Encrypted storage with access controls

## Cost Optimization

### AI Service Costs
- **OpenAI GPT-4:** ~$0.03 per activity analysis
- **Screenshot Analysis:** ~$0.001 per screenshot
- **Monthly Cost:** ~$50-200 depending on usage

### Optimization Strategies
1. **Batch Processing:** Analyze activities in batches
2. **Caching:** Cache similar analysis results
3. **Selective Analysis:** Only analyze high-value activities
4. **Local Processing:** Use local models for basic analysis

## Monitoring and Analytics

### Key Metrics
- **Activity Volume:** Number of activities per session
- **Risk Distribution:** Percentage of high/medium/low risk activities
- **Compliance Score:** Average compliance score
- **AI Accuracy:** Validation of AI predictions
- **Performance:** Response times and resource usage

### Dashboard Features
- **Real-time Activity Feed**
- **Risk Level Distribution**
- **Compliance Score Trends**
- **Suspicious Activity Alerts**
- **Export and Reporting Tools**

This enhanced activity detection system will provide comprehensive, legal-grade evidence collection with AI-powered analysis, making your SaaS platform truly valuable for legal and compliance purposes. 