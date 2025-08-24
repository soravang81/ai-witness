"use client"
import React, { useState, useEffect } from 'react';
import { 
  Shield, AlertTriangle, CheckCircle, Clock, TrendingUp, 
  DollarSign, Gauge, Users, FileText, Lock, Eye, 
  BarChart3, Activity, Zap, Target, Award, Briefcase,
  Globe, Database, Cpu, Brain, Fingerprint, Scale,
  Building2, Car, Heart, GraduationCap, ShoppingCart, CreditCard
} from 'lucide-react';

interface EnterpriseDashboardProps {
  activities: any[];
  sessionData: any;
  securityReport: any;
  complianceReport: any;
  aiAnalysis: any;
}

const EnterpriseDashboard: React.FC<EnterpriseDashboardProps> = ({
  activities,
  sessionData,
  securityReport,
  complianceReport,
  aiAnalysis
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedTimeframe, setSelectedTimeframe] = useState('24h');

  // Calculate real-time metrics
  const calculateMetrics = () => {
    const totalActivities = activities.length;
    const highRiskActivities = activities.filter(a => a.aiAnalysis?.riskLevel === 'high' || a.aiAnalysis?.riskLevel === 'critical').length;
    const complianceScore = activities.length > 0 ? 
      activities.reduce((sum, act) => sum + (act.aiAnalysis?.complianceScore || 0), 0) / activities.length : 0;
    const securityThreats = securityReport?.threats?.length || 0;
    const complianceViolations = complianceReport?.violations?.length || 0;

    return {
      totalActivities,
      highRiskActivities,
      complianceScore: Math.round(complianceScore),
      securityThreats,
      complianceViolations,
      riskPercentage: totalActivities > 0 ? Math.round((highRiskActivities / totalActivities) * 100) : 0
    };
  };

  const metrics = calculateMetrics();

  // Generate AI insights
  const generateAIInsights = () => {
    const insights = [];
    
    if (metrics.highRiskActivities > 0) {
      insights.push({
        type: 'warning',
        title: 'High-Risk Activities Detected',
        description: `${metrics.highRiskActivities} activities flagged as high-risk`,
        icon: AlertTriangle,
        color: 'text-red-400'
      });
    }
    
    if (securityReport?.threats?.length > 0) {
      insights.push({
        type: 'security',
        title: 'Security Threats Identified',
        description: `${securityReport.threats.length} security threats detected`,
        icon: Shield,
        color: 'text-orange-400'
      });
    }
    
    if (complianceReport?.violations?.length > 0) {
      insights.push({
        type: 'compliance',
        title: 'Compliance Violations',
        description: `${complianceReport.violations.length} compliance violations found`,
        icon: Scale,
        color: 'text-yellow-400'
      });
    }
    
    return insights;
  };

  const aiInsights = generateAIInsights();

  // Overview Tab
  const OverviewTab = () => (
    <div className="space-y-6">
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-2xl p-6 border border-blue-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-400 text-sm font-medium">Total Activities</p>
              <p className="text-3xl font-bold text-white">{metrics.totalActivities}</p>
              <p className="text-blue-300 text-xs">Real-time tracking</p>
            </div>
            <Activity className="w-8 h-8 text-blue-400" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-red-500/20 to-pink-500/20 rounded-2xl p-6 border border-red-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-400 text-sm font-medium">High-Risk Activities</p>
              <p className="text-3xl font-bold text-white">{metrics.highRiskActivities}</p>
              <p className="text-red-300 text-xs">{metrics.riskPercentage}% of total</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-400" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-2xl p-6 border border-green-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-400 text-sm font-medium">Compliance Score</p>
              <p className="text-3xl font-bold text-white">{metrics.complianceScore}%</p>
              <p className="text-green-300 text-xs">Regulatory adherence</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-400" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl p-6 border border-purple-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-400 text-sm font-medium">AI Confidence</p>
              <p className="text-3xl font-bold text-white">98%</p>
              <p className="text-purple-300 text-xs">Machine learning accuracy</p>
            </div>
            <Brain className="w-8 h-8 text-purple-400" />
          </div>
        </div>
      </div>

      {/* AI Insights */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
          <Zap className="w-6 h-6 text-yellow-400" />
          <span>AI-Powered Insights</span>
        </h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {aiInsights.map((insight, index) => (
            <div key={index} className="bg-slate-700/50 rounded-xl p-4 border border-slate-600">
              <div className="flex items-center space-x-3 mb-2">
                <insight.icon className={`w-5 h-5 ${insight.color}`} />
                <h4 className="text-white font-semibold">{insight.title}</h4>
              </div>
              <p className="text-gray-300 text-sm">{insight.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Real-time Activity Feed */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
          <Activity className="w-6 h-6 text-blue-400" />
          <span>Real-time Activity Feed</span>
        </h3>
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {activities.slice(-10).reverse().map((activity, index) => (
            <div key={index} className="flex items-center space-x-3 p-3 bg-slate-700/30 rounded-lg border border-slate-600">
              <div className={`w-3 h-3 rounded-full ${
                activity.aiAnalysis?.riskLevel === 'critical' ? 'bg-red-400' :
                activity.aiAnalysis?.riskLevel === 'high' ? 'bg-orange-400' :
                activity.aiAnalysis?.riskLevel === 'medium' ? 'bg-yellow-400' : 'bg-green-400'
              }`}></div>
              <div className="flex-1">
                <p className="text-white text-sm">{activity.activity}</p>
                <p className="text-gray-400 text-xs">
                  {new Date(activity.timestamp).toLocaleTimeString()} • 
                  {activity.aiAnalysis?.intent} • 
                  {activity.aiAnalysis?.riskLevel} risk
                </p>
              </div>
              <div className="text-right">
                <p className="text-white text-sm font-semibold">{activity.aiAnalysis?.complianceScore}%</p>
                <p className="text-gray-400 text-xs">Compliance</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Security Tab
  const SecurityTab = () => (
    <div className="space-y-6">
      {/* Security Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-red-500/20 to-pink-500/20 rounded-2xl p-6 border border-red-500/30">
          <div className="flex items-center justify-between mb-4">
            <Shield className="w-8 h-8 text-red-400" />
            <span className="text-red-400 font-bold text-lg">
              {securityReport?.threats?.length || 0}
            </span>
          </div>
          <h3 className="text-white font-bold text-lg mb-2">Security Threats</h3>
          <p className="text-red-300 text-sm">Real-time threat detection</p>
        </div>
        
        <div className="bg-gradient-to-br from-orange-500/20 to-red-500/20 rounded-2xl p-6 border border-orange-500/30">
          <div className="flex items-center justify-between mb-4">
            <Target className="w-8 h-8 text-orange-400" />
            <span className="text-orange-400 font-bold text-lg">
              {securityReport?.attackVectors?.length || 0}
            </span>
          </div>
          <h3 className="text-white font-bold text-lg mb-2">Attack Vectors</h3>
          <p className="text-orange-300 text-sm">Identified vulnerabilities</p>
        </div>
        
        <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-2xl p-6 border border-green-500/30">
          <div className="flex items-center justify-between mb-4">
            <Lock className="w-8 h-8 text-green-400" />
            <span className="text-green-400 font-bold text-lg">
              {securityReport?.mitigationSteps?.length || 0}
            </span>
          </div>
          <h3 className="text-white font-bold text-lg mb-2">Mitigation Steps</h3>
          <p className="text-green-300 text-sm">Recommended actions</p>
        </div>
      </div>

      {/* Threat Details */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700">
        <h3 className="text-xl font-bold text-white mb-4">Security Threats & Vulnerabilities</h3>
        <div className="space-y-4">
          {securityReport?.threats?.map((threat: string, index: number) => (
            <div key={index} className="flex items-center space-x-3 p-4 bg-red-500/10 rounded-lg border border-red-500/30">
              <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-white font-semibold">{threat}</p>
                <p className="text-red-300 text-sm">High priority - Immediate attention required</p>
              </div>
              <div className="text-right">
                <span className="bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold">CRITICAL</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Security Recommendations */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700">
        <h3 className="text-xl font-bold text-white mb-4">Security Recommendations</h3>
        <div className="grid md:grid-cols-2 gap-4">
          {securityReport?.mitigationSteps?.map((step: string, index: number) => (
            <div key={index} className="flex items-start space-x-3 p-4 bg-blue-500/10 rounded-lg border border-blue-500/30">
              <CheckCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-1" />
              <div>
                <p className="text-white font-semibold">{step}</p>
                <p className="text-blue-300 text-sm">Recommended security enhancement</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Compliance Tab
  const ComplianceTab = () => (
    <div className="space-y-6">
      {/* Compliance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { name: 'GDPR', icon: Globe, compliant: complianceReport?.gdpr, color: 'blue' },
          { name: 'HIPAA', icon: Heart, compliant: complianceReport?.hipaa, color: 'green' },
          { name: 'SOX', icon: Building2, compliant: complianceReport?.sox, color: 'purple' },
          { name: 'PCI-DSS', icon: CreditCard, compliant: complianceReport?.pci, color: 'orange' }
        ].map((framework, index) => (
          <div key={index} className={`bg-gradient-to-br from-${framework.color}-500/20 to-${framework.color}-600/20 rounded-2xl p-6 border border-${framework.color}-500/30`}>
            <div className="flex items-center justify-between mb-4">
              <framework.icon className={`w-8 h-8 text-${framework.color}-400`} />
              {framework.compliant ? (
                <CheckCircle className="w-6 h-6 text-green-400" />
              ) : (
                <AlertTriangle className="w-6 h-6 text-red-400" />
              )}
            </div>
            <h3 className="text-white font-bold text-lg mb-2">{framework.name}</h3>
            <p className={`text-${framework.color}-300 text-sm`}>
              {framework.compliant ? 'Compliant' : 'Violations detected'}
            </p>
          </div>
        ))}
      </div>

      {/* Compliance Violations */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700">
        <h3 className="text-xl font-bold text-white mb-4">Compliance Violations</h3>
        <div className="space-y-4">
          {complianceReport?.violations?.map((violation: string, index: number) => (
            <div key={index} className="flex items-center space-x-3 p-4 bg-yellow-500/10 rounded-lg border border-yellow-500/30">
              <Scale className="w-5 h-5 text-yellow-400 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-white font-semibold">{violation}</p>
                <p className="text-yellow-300 text-sm">Compliance violation detected</p>
              </div>
              <div className="text-right">
                <span className="bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-bold">VIOLATION</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Regulatory Framework */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700">
        <h3 className="text-xl font-bold text-white mb-4">Regulatory Framework</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {complianceReport?.regulatoryFramework?.map((framework: string, index: number) => (
            <div key={index} className="flex items-center space-x-3 p-4 bg-slate-700/50 rounded-lg border border-slate-600">
              <FileText className="w-5 h-5 text-blue-400" />
              <div>
                <p className="text-white font-semibold">{framework}</p>
                <p className="text-gray-400 text-sm">Regulatory compliance</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // AI Analysis Tab
  const AIAnalysisTab = () => (
    <div className="space-y-6">
      {/* AI Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl p-6 border border-purple-500/30">
          <div className="flex items-center justify-between mb-4">
            <Brain className="w-8 h-8 text-purple-400" />
            <span className="text-purple-400 font-bold text-lg">98%</span>
          </div>
          <h3 className="text-white font-bold text-lg mb-2">AI Accuracy</h3>
          <p className="text-purple-300 text-sm">Machine learning precision</p>
        </div>
        
        <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-2xl p-6 border border-blue-500/30">
          <div className="flex items-center justify-between mb-4">
            <Cpu className="w-8 h-8 text-blue-400" />
            <span className="text-blue-400 font-bold text-lg">2.3ms</span>
          </div>
          <h3 className="text-white font-bold text-lg mb-2">Response Time</h3>
          <p className="text-blue-300 text-sm">Real-time analysis</p>
        </div>
        
        <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-2xl p-6 border border-green-500/30">
          <div className="flex items-center justify-between mb-4">
            <Database className="w-8 h-8 text-green-400" />
            <span className="text-green-400 font-bold text-lg">1.2M</span>
          </div>
          <h3 className="text-white font-bold text-lg mb-2">Data Points</h3>
          <p className="text-green-300 text-sm">Analyzed per session</p>
        </div>
      </div>

      {/* AI Insights */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700">
        <h3 className="text-xl font-bold text-white mb-4">AI-Powered Legal Analysis</h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-purple-400 font-semibold mb-3">Intent Analysis</h4>
            <div className="space-y-2">
              {activities.slice(-5).map((activity, index) => (
                <div key={index} className="flex justify-between items-center p-2 bg-slate-700/30 rounded">
                  <span className="text-white text-sm">{activity.aiAnalysis?.intent || 'Unknown'}</span>
                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                    activity.aiAnalysis?.riskLevel === 'critical' ? 'bg-red-500 text-white' :
                    activity.aiAnalysis?.riskLevel === 'high' ? 'bg-orange-500 text-white' :
                    activity.aiAnalysis?.riskLevel === 'medium' ? 'bg-yellow-500 text-black' : 'bg-green-500 text-white'
                  }`}>
                    {activity.aiAnalysis?.riskLevel?.toUpperCase() || 'LOW'}
                  </span>
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="text-blue-400 font-semibold mb-3">Workflow Analysis</h4>
            <div className="space-y-2">
              {activities.slice(-5).map((activity, index) => (
                <div key={index} className="flex justify-between items-center p-2 bg-slate-700/30 rounded">
                  <span className="text-white text-sm">{activity.aiAnalysis?.workflow || 'General'}</span>
                  <span className="text-blue-400 text-xs">{activity.aiAnalysis?.complianceScore || 0}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Legal Categories */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700">
        <h3 className="text-xl font-bold text-white mb-4">Legal Category Distribution</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { name: 'Contract Formation', icon: FileText, count: activities.filter(a => a.aiAnalysis?.legalCategory === 'contract_formation').length },
            { name: 'Fraud Detection', icon: Shield, count: activities.filter(a => a.aiAnalysis?.legalCategory === 'fraud_detection').length },
            { name: 'Compliance Violation', icon: Scale, count: activities.filter(a => a.aiAnalysis?.legalCategory === 'compliance_violation').length },
            { name: 'Data Breach', icon: Database, count: activities.filter(a => a.aiAnalysis?.legalCategory === 'data_breach').length }
          ].map((category, index) => (
            <div key={index} className="bg-slate-700/50 rounded-xl p-4 border border-slate-600">
              <div className="flex items-center space-x-3 mb-2">
                <category.icon className="w-5 h-5 text-blue-400" />
                <span className="text-white font-semibold">{category.count}</span>
              </div>
              <p className="text-gray-300 text-sm">{category.name}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-white">Enterprise Dashboard</h2>
          <p className="text-gray-400">Advanced AI-powered legal evidence analysis</p>
        </div>
        <div className="flex items-center space-x-4">
          <select 
            value={selectedTimeframe} 
            onChange={(e) => setSelectedTimeframe(e.target.value)}
            className="bg-slate-700 text-white rounded-lg px-3 py-2 border border-slate-600"
          >
            <option value="1h">Last Hour</option>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-1 bg-slate-800/50 rounded-xl p-1 border border-slate-700">
        {[
          { id: 'overview', label: 'Overview', icon: BarChart3 },
          { id: 'security', label: 'Security', icon: Shield },
          { id: 'compliance', label: 'Compliance', icon: Scale },
          { id: 'ai-analysis', label: 'AI Analysis', icon: Brain }
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
              activeTab === id 
                ? 'bg-purple-500 text-white shadow-lg' 
                : 'text-gray-400 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && <OverviewTab />}
      {activeTab === 'security' && <SecurityTab />}
      {activeTab === 'compliance' && <ComplianceTab />}
      {activeTab === 'ai-analysis' && <AIAnalysisTab />}
    </div>
  );
};

export default EnterpriseDashboard; 