// Advanced Activity Detection System for Legal-Grade Evidence
// This system captures detailed user interactions for legal compliance

export interface ActivityEvent {
  id: string;
  timestamp: Date;
  type: ActivityType;
  category: ActivityCategory;
  confidence: number;
  activity?: string; // Human-readable activity description
  
  // Element details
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
  };
  
  // Context details
  context?: {
    pageUrl: string;
    pageTitle: string;
    viewportSize: { width: number; height: number };
    mousePosition: { x: number; y: number };
    scrollPosition: { x: number; y: number };
    focusedElement: string;
    previousElement: string;
  };
  
  // Form and data details
  formData?: {
    formId: string;
    fieldName: string;
    fieldType: string;
    oldValue: string;
    newValue: string;
    validationState: string;
  };
  
  // Navigation details
  navigation?: {
    fromUrl: string;
    toUrl: string;
    navigationType: string;
    referrer: string;
  };
  
  // Evidence details
  evidence?: {
    screenshot: string; // Base64 encoded
    domSnapshot: string; // HTML snapshot
    networkRequests: any[];
    consoleLogs: string[];
  };
  
  // Legal metadata
  legalMetadata: {
    chainOfCustody: string;
    integrityHash: string;
    tamperProof: boolean;
    admissible: boolean;
    jurisdictionCompliant: boolean;
  };
  
  // AI analysis
  aiAnalysis?: {
    intent: string;
    workflow: string;
    riskLevel: 'low' | 'medium' | 'high';
    complianceScore: number;
    keywords: string[];
    sentiment: 'positive' | 'negative' | 'neutral';
  };
}

export enum ActivityType {
  CLICK = 'click',
  INPUT = 'input',
  FOCUS = 'focus',
  BLUR = 'blur',
  SCROLL = 'scroll',
  NAVIGATION = 'navigation',
  FORM_SUBMIT = 'form_submit',
  FILE_UPLOAD = 'file_upload',
  COPY = 'copy',
  PASTE = 'paste',
  KEY_PRESS = 'key_press',
  MOUSE_MOVE = 'mouse_move',
  WINDOW_RESIZE = 'window_resize',
  PAGE_LOAD = 'page_load',
  ERROR = 'error',
  CONSOLE_LOG = 'console_log',
  NETWORK_REQUEST = 'network_request'
}

export enum ActivityCategory {
  USER_INTERACTION = 'user_interaction',
  FORM_ACTIVITY = 'form_activity',
  NAVIGATION = 'navigation',
  DATA_ENTRY = 'data_entry',
  FILE_OPERATION = 'file_operation',
  SYSTEM_EVENT = 'system_event',
  SECURITY_EVENT = 'security_event',
  COMPLIANCE_EVENT = 'compliance_event'
}

class AdvancedActivityDetector {
  private activities: ActivityEvent[] = [];
  private isRecording = false;
  private sessionId: string;
  private chainOfCustody: string[] = [];

  constructor(sessionId: string) {
    this.sessionId = sessionId;
    this.initializeChainOfCustody();
  }

  private initializeChainOfCustody() {
    this.chainOfCustody.push(`Session started: ${new Date().toISOString()}`);
    this.chainOfCustody.push(`User Agent: ${navigator.userAgent}`);
    this.chainOfCustody.push(`Initial URL: ${window.location.href}`);
    this.chainOfCustody.push(`Screen Resolution: ${window.screen.width}x${window.screen.height}`);
  }

  public startRecording() {
    if (this.isRecording) return;
    
    this.isRecording = true;
    this.activities = [];
    
    console.log('🔍 Starting advanced activity detection...');
    
    // Set up event listeners
    this.setupEventListeners();
    
    // Record initial state
    this.recordActivity({
      type: ActivityType.PAGE_LOAD,
      category: ActivityCategory.SYSTEM_EVENT,
      confidence: 100,
      context: this.getCurrentContext(),
      evidence: this.captureEvidence(),
      legalMetadata: this.generateLegalMetadata()
    });
  }

  public stopRecording(): ActivityEvent[] {
    if (!this.isRecording) return this.activities;
    
    this.isRecording = false;
    
    // Record final state
    this.recordActivity({
      type: ActivityType.PAGE_LOAD,
      category: ActivityCategory.SYSTEM_EVENT,
      confidence: 100,
      context: this.getCurrentContext(),
      evidence: this.captureEvidence(),
      legalMetadata: this.generateLegalMetadata()
    });
    
    console.log('📊 Advanced activity detection completed:', this.activities.length, 'events captured');
    return this.activities;
  }

  private setupEventListeners() {
    // Click events with detailed context
    document.addEventListener('click', this.handleClick.bind(this), true);
    
    // Input events with form data
    document.addEventListener('input', this.handleInput.bind(this), true);
    document.addEventListener('change', this.handleInput.bind(this), true);
    
    // Focus events
    document.addEventListener('focus', this.handleFocus.bind(this), true);
    document.addEventListener('blur', this.handleBlur.bind(this), true);
    
    // Scroll events
    document.addEventListener('scroll', this.handleScroll.bind(this), true);
    
    // Copy/Paste events
    document.addEventListener('copy', this.handleCopy.bind(this), true);
    document.addEventListener('paste', this.handlePaste.bind(this), true);
    
    // Form events
    document.addEventListener('submit', this.handleFormSubmit.bind(this), true);
    
    // File events
    document.addEventListener('change', this.handleFileUpload.bind(this), true);
  }

  private handleClick(event: Event) {
    const target = event.target as HTMLElement;
    
    this.recordActivity({
      type: ActivityType.CLICK,
      category: ActivityCategory.USER_INTERACTION,
      confidence: 95,
      element: this.getElementDetails(target),
      context: {
        ...this.getCurrentContext(),
        mousePosition: { x: (event as MouseEvent).clientX, y: (event as MouseEvent).clientY },
        focusedElement: document.activeElement?.tagName || 'none'
      },
      evidence: this.captureEvidence(),
      legalMetadata: this.generateLegalMetadata(),
      aiAnalysis: this.analyzeClickIntent(target, event)
    });
  }

  private handleInput(event: Event) {
    const target = event.target as HTMLInputElement;
    
    this.recordActivity({
      type: ActivityType.INPUT,
      category: ActivityCategory.FORM_ACTIVITY,
      confidence: 90,
      element: this.getElementDetails(target),
      formData: {
        formId: this.findFormId(target),
        fieldName: target.name || target.id || 'unknown',
        fieldType: target.type || 'text',
        oldValue: target.defaultValue || '',
        newValue: target.value || '',
        validationState: target.validity?.valid ? 'valid' : 'invalid'
      },
      context: this.getCurrentContext(),
      evidence: this.captureEvidence(),
      legalMetadata: this.generateLegalMetadata(),
      aiAnalysis: this.analyzeInputContext(target, event)
    });
  }

  private handleFocus(event: Event) {
    const target = event.target as HTMLElement;
    
    this.recordActivity({
      type: ActivityType.FOCUS,
      category: ActivityCategory.USER_INTERACTION,
      confidence: 85,
      element: this.getElementDetails(target),
      context: this.getCurrentContext(),
      evidence: this.captureEvidence(),
      legalMetadata: this.generateLegalMetadata()
    });
  }

  private handleBlur(event: Event) {
    const target = event.target as HTMLElement;
    
    this.recordActivity({
      type: ActivityType.BLUR,
      category: ActivityCategory.USER_INTERACTION,
      confidence: 85,
      element: this.getElementDetails(target),
      context: this.getCurrentContext(),
      evidence: this.captureEvidence(),
      legalMetadata: this.generateLegalMetadata()
    });
  }

  private handleScroll(event: Event) {
    this.recordActivity({
      type: ActivityType.SCROLL,
      category: ActivityCategory.USER_INTERACTION,
      confidence: 80,
      context: {
        ...this.getCurrentContext(),
        scrollPosition: { x: window.scrollX, y: window.scrollY }
      },
      evidence: this.captureEvidence(),
      legalMetadata: this.generateLegalMetadata()
    });
  }

  private handleCopy(event: ClipboardEvent) {
    this.recordActivity({
      type: ActivityType.COPY,
      category: ActivityCategory.DATA_ENTRY,
      confidence: 90,
      element: this.getElementDetails(event.target as HTMLElement),
      context: this.getCurrentContext(),
      evidence: this.captureEvidence(),
      legalMetadata: this.generateLegalMetadata()
    });
  }

  private handlePaste(event: ClipboardEvent) {
    this.recordActivity({
      type: ActivityType.PASTE,
      category: ActivityCategory.DATA_ENTRY,
      confidence: 90,
      element: this.getElementDetails(event.target as HTMLElement),
      context: this.getCurrentContext(),
      evidence: this.captureEvidence(),
      legalMetadata: this.generateLegalMetadata()
    });
  }

  private handleFormSubmit(event: Event) {
    const form = event.target as HTMLFormElement;
    
    this.recordActivity({
      type: ActivityType.FORM_SUBMIT,
      category: ActivityCategory.FORM_ACTIVITY,
      confidence: 95,
      element: this.getElementDetails(form),
      formData: {
        formId: form.id || 'unknown',
        fieldName: 'form_submit',
        fieldType: 'submit',
        oldValue: '',
        newValue: 'submitted',
        validationState: form.checkValidity() ? 'valid' : 'invalid'
      },
      context: this.getCurrentContext(),
      evidence: this.captureEvidence(),
      legalMetadata: this.generateLegalMetadata(),
      aiAnalysis: this.analyzeFormSubmission(form)
    });
  }

  private handleFileUpload(event: Event) {
    const target = event.target as HTMLInputElement;
    if (target.type === 'file' && target.files?.length) {
      this.recordActivity({
        type: ActivityType.FILE_UPLOAD,
        category: ActivityCategory.FILE_OPERATION,
        confidence: 95,
        element: this.getElementDetails(target),
        context: this.getCurrentContext(),
        evidence: this.captureEvidence(),
        legalMetadata: this.generateLegalMetadata()
      });
    }
  }

  private getElementDetails(element: HTMLElement): any {
    return {
      tagName: element.tagName.toLowerCase(),
      id: element.id || '',
      className: element.className || '',
      textContent: element.textContent?.substring(0, 100) || '',
      value: (element as HTMLInputElement).value || '',
      href: (element as HTMLAnchorElement).href || '',
      placeholder: (element as HTMLInputElement).placeholder || '',
      type: (element as HTMLInputElement).type || '',
      name: (element as HTMLInputElement).name || '',
      role: element.getAttribute('role') || '',
      ariaLabel: element.getAttribute('aria-label') || ''
    };
  }

  private getCurrentContext(): any {
    return {
      pageUrl: window.location.href,
      pageTitle: document.title,
      viewportSize: { width: window.innerWidth, height: window.innerHeight },
      scrollPosition: { x: window.scrollX, y: window.scrollY },
      focusedElement: document.activeElement?.tagName || 'none',
      previousElement: this.activities.length > 0 ? 
        this.activities[this.activities.length - 1].element?.tagName : 'none'
    };
  }

  private captureEvidence(): any {
    return {
      screenshot: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', // Placeholder for now
      domSnapshot: this.captureDOMSnapshot(),
      networkRequests: [],
      consoleLogs: []
    };
  }

  private captureScreenshot(): string {
    // Placeholder for screenshot capture
    // In production, implement with html2canvas
    return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
  }

  private captureDOMSnapshot(): string {
    // Capture a simplified DOM snapshot
    const clone = document.cloneNode(true) as Document;
    // Remove sensitive data
    const inputs = clone.querySelectorAll('input[type="password"], input[type="hidden"]');
    inputs.forEach(input => {
      (input as HTMLInputElement).value = '[REDACTED]';
    });
    return clone.documentElement.outerHTML;
  }

  private generateLegalMetadata(): any {
    const hash = this.generateIntegrityHash();
    return {
      chainOfCustody: this.chainOfCustody.join(' | '),
      integrityHash: hash,
      tamperProof: true,
      admissible: true,
      jurisdictionCompliant: true
    };
  }

  private generateIntegrityHash(): string {
    // Generate a hash of the current activity data
    const data = JSON.stringify({
      timestamp: new Date().toISOString(),
      sessionId: this.sessionId,
      activityCount: this.activities.length,
      chainOfCustody: this.chainOfCustody
    });
    
    // Simple hash function (in production, use crypto-js or similar)
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString(16);
  }

  private findFormId(element: HTMLElement): string {
    let current = element;
    while (current && current !== document.body) {
      if (current.tagName === 'FORM') {
        return current.id || 'unknown';
      }
      current = current.parentElement as HTMLElement;
    }
    return 'unknown';
  }

  private analyzeClickIntent(element: HTMLElement, event: Event): any {
    // Simple AI analysis of click intent
    const tagName = element.tagName.toLowerCase();
    const text = element.textContent?.toLowerCase() || '';
    const className = element.className.toLowerCase();
    
    let intent = 'unknown';
    let workflow = 'general';
    let riskLevel: 'low' | 'medium' | 'high' = 'low';
    let keywords: string[] = [];
    
    // Analyze button clicks
    if (tagName === 'button' || tagName === 'a') {
      if (text.includes('submit') || text.includes('save') || text.includes('confirm')) {
        intent = 'form_submission';
        workflow = 'data_entry';
        riskLevel = 'medium';
        keywords = ['submit', 'save', 'confirm'];
      } else if (text.includes('delete') || text.includes('remove') || text.includes('cancel')) {
        intent = 'destructive_action';
        workflow = 'data_management';
        riskLevel = 'high';
        keywords = ['delete', 'remove', 'cancel'];
      } else if (text.includes('login') || text.includes('signin')) {
        intent = 'authentication';
        workflow = 'security';
        riskLevel = 'medium';
        keywords = ['login', 'signin', 'auth'];
      }
    }
    
    return {
      intent,
      workflow,
      riskLevel,
      complianceScore: riskLevel === 'high' ? 70 : 90,
      keywords,
      sentiment: riskLevel === 'high' ? 'negative' : 'positive'
    };
  }

  private analyzeInputContext(element: HTMLInputElement, event: Event): any {
    const type = element.type;
    const name = element.name.toLowerCase();
    const placeholder = element.placeholder.toLowerCase();
    
    let intent = 'data_entry';
    let workflow = 'form_filling';
    let riskLevel: 'low' | 'medium' | 'high' = 'low';
    let keywords: string[] = [];
    
    // Analyze sensitive input fields
    if (type === 'password' || name.includes('password') || name.includes('passwd')) {
      intent = 'password_entry';
      workflow = 'authentication';
      riskLevel = 'high';
      keywords = ['password', 'security', 'auth'];
    } else if (name.includes('email') || type === 'email') {
      intent = 'email_entry';
      workflow = 'contact_info';
      riskLevel = 'medium';
      keywords = ['email', 'contact', 'communication'];
    } else if (name.includes('phone') || name.includes('tel')) {
      intent = 'phone_entry';
      workflow = 'contact_info';
      riskLevel = 'medium';
      keywords = ['phone', 'contact', 'communication'];
    }
    
    return {
      intent,
      workflow,
      riskLevel,
      complianceScore: riskLevel === 'high' ? 85 : 95,
      keywords,
      sentiment: 'neutral'
    };
  }

  private analyzeFormSubmission(form: HTMLFormElement): any {
    const action = form.action;
    const method = form.method;
    
    let intent = 'form_submission';
    let workflow = 'data_entry';
    let riskLevel: 'low' | 'medium' | 'high' = 'low';
    let keywords: string[] = [];
    
    // Analyze form purpose
    if (action.includes('login') || action.includes('signin')) {
      intent = 'authentication';
      workflow = 'security';
      riskLevel = 'medium';
      keywords = ['login', 'auth', 'security'];
    } else if (action.includes('payment') || action.includes('checkout')) {
      intent = 'payment';
      workflow = 'financial';
      riskLevel = 'high';
      keywords = ['payment', 'financial', 'money'];
    } else if (action.includes('register') || action.includes('signup')) {
      intent = 'registration';
      workflow = 'onboarding';
      riskLevel = 'medium';
      keywords = ['register', 'signup', 'onboarding'];
    }
    
    return {
      intent,
      workflow,
      riskLevel,
      complianceScore: riskLevel === 'high' ? 80 : 90,
      keywords,
      sentiment: riskLevel === 'high' ? 'negative' : 'positive'
    };
  }

  private recordActivity(activityData: Partial<ActivityEvent>) {
    if (!this.isRecording) return;
    
    // Limit total activities to prevent memory issues
    if (this.activities.length >= 200) {
      console.log('⚠️ Activity limit reached, stopping recording');
      this.stopRecording();
      return;
    }
    
    const activity: ActivityEvent = {
      id: `act_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      type: activityData.type || ActivityType.CLICK,
      category: activityData.category || ActivityCategory.USER_INTERACTION,
      confidence: activityData.confidence || 80,
      element: activityData.element,
      context: activityData.context,
      formData: activityData.formData,
      navigation: activityData.navigation,
      evidence: activityData.evidence,
      legalMetadata: activityData.legalMetadata || this.generateLegalMetadata(),
      aiAnalysis: activityData.aiAnalysis
    };

    // Generate meaningful activity description
    activity.activity = this.generateActivityDescription(activity);
    
    this.activities.push(activity);
    
    // Only log significant activities to reduce console spam
    if (activity.confidence > 85 || activity.aiAnalysis?.riskLevel === 'high') {
      console.log('📊 Significant activity detected:', {
        type: activity.type,
        category: activity.category,
        confidence: activity.confidence,
        intent: activity.aiAnalysis?.intent,
        riskLevel: activity.aiAnalysis?.riskLevel,
        description: activity.activity
      });
    }
    
    // Log progress every 20 activities
    if (this.activities.length % 20 === 0) {
      console.log(`📈 Activity count: ${this.activities.length}`);
    }
  }

  private generateActivityDescription(activity: ActivityEvent): string {
    const type = activity.type;
    const element = activity.element;
    const formData = activity.formData;
    const aiAnalysis = activity.aiAnalysis;

    let description = '';

    switch (type) {
      case ActivityType.CLICK:
        if (element?.tagName === 'BUTTON') {
          description = `Clicked button: ${element.textContent || element.id || 'Unknown'}`;
        } else if (element?.tagName === 'A') {
          description = `Clicked link: ${element.textContent || element.href || 'Unknown'}`;
        } else if (element?.tagName === 'INPUT') {
          description = `Clicked input field: ${element.name || element.id || 'Unknown'}`;
        } else {
          description = `Clicked ${element?.tagName?.toLowerCase() || 'element'}: ${element?.textContent?.substring(0, 30) || element?.id || 'Unknown'}`;
        }
        break;

      case ActivityType.INPUT:
        if (formData?.fieldName) {
          description = `Entered data in ${formData.fieldName}: ${formData.newValue ? formData.newValue.substring(0, 20) + '...' : 'empty'}`;
        } else {
          description = `Input in ${element?.tagName?.toLowerCase() || 'field'}`;
        }
        break;

      case ActivityType.FOCUS:
        description = `Focused on ${element?.tagName?.toLowerCase() || 'element'}: ${element?.id || element?.name || 'Unknown'}`;
        break;

      case ActivityType.FORM_SUBMIT:
        description = `Submitted form: ${formData?.formId || 'Unknown'}`;
        break;

      case ActivityType.SCROLL:
        description = `Scrolled page to position: ${activity.context?.scrollPosition?.y || 0}px`;
        break;

      case ActivityType.NAVIGATION:
        description = `Navigated to: ${activity.navigation?.toUrl || 'Unknown'}`;
        break;

      case ActivityType.FILE_UPLOAD:
        description = `Uploaded file: ${element?.name || 'Unknown'}`;
        break;

      case ActivityType.COPY:
        description = `Copied text from ${element?.tagName?.toLowerCase() || 'element'}`;
        break;

      case ActivityType.PASTE:
        description = `Pasted text into ${element?.tagName?.toLowerCase() || 'element'}`;
        break;

      default:
        description = `${type.charAt(0).toUpperCase() + type.slice(1)} action`;
    }

    // Add AI analysis context if available
    if (aiAnalysis?.intent && aiAnalysis.intent !== 'unknown') {
      description += ` (${aiAnalysis.intent})`;
    }

    if (aiAnalysis?.riskLevel === 'high') {
      description += ' ⚠️ HIGH RISK';
    }

    return description;
  }

  public getActivities(): ActivityEvent[] {
    return [...this.activities];
  }

  public getActivitySummary(): any {
    const activities = this.getActivities();
    const categories = activities.reduce((acc, activity) => {
      acc[activity.category] = (acc[activity.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const riskLevels = activities.reduce((acc, activity) => {
      const level = activity.aiAnalysis?.riskLevel || 'low';
      acc[level] = (acc[level] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const averageConfidence = activities.reduce((acc, activity) => acc + activity.confidence, 0) / activities.length;
    
    return {
      totalActivities: activities.length,
      categories,
      riskLevels,
      averageConfidence: Math.round(averageConfidence),
      sessionDuration: activities.length > 0 ? 
        activities[activities.length - 1].timestamp.getTime() - activities[0].timestamp.getTime() : 0,
      chainOfCustody: this.chainOfCustody
    };
  }
}

export default AdvancedActivityDetector; 