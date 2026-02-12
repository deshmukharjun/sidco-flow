import { Bot, AlertCircle, CheckCircle, Clock, Calendar, Users, FileText, Video, Image as ImageIcon, Send, RefreshCw, DollarSign, TrendingUp, Activity } from 'lucide-react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';

interface FlowNode {
  id: string;
  label: string;
  lane: number;
  type: 'process' | 'decision' | 'start' | 'end' | 'alert';
  automated?: boolean;
  person?: string;
  description?: string;
  phase?: number;
}

interface Connection {
  from: string;
  to: string;
  label?: string;
  condition?: 'yes' | 'no';
}

export function SwimlaneFlowchart() {
  const lanes = [
    { id: 1, name: 'Financials', subtitle: 'Accountant - Pawan', color: 'bg-blue-50 border-blue-200' },
    { id: 2, name: 'Strategy & Management', subtitle: 'PM & Leadership', color: 'bg-purple-50 border-purple-200' },
    { id: 3, name: 'The Factory', subtitle: 'Creative Team & Ads', color: 'bg-orange-50 border-orange-200' },
    { id: 4, name: 'Automation Layer', subtitle: 'Firebase/OpenClaw', color: 'bg-green-50 border-green-200' },
  ];

  const nodes: FlowNode[] = [
    // Phase 1: Invoice FMS
    { id: 'start', label: 'Google Form Submission', lane: 1, type: 'start', phase: 1 },
    { id: 'sm-1-invoice', label: 'SM-1: Invoice Generation', lane: 1, type: 'process', automated: true, person: 'Pawan', description: 'Automated GST/Package mapping', phase: 1 },
    { id: 'sm-2-payment', label: 'SM-2: Payment Clearance Check', lane: 1, type: 'process', person: 'Pawan', description: '7-day bank statement verification', phase: 1 },
    { id: 'payment-decision', label: 'Invoice Cleared?', lane: 1, type: 'decision', phase: 1 },
    { id: 'follow-up', label: 'Follow-up Notification', lane: 1, type: 'alert', phase: 1 },
    
    // Phase 2: Client Setup (Social Media FMS)
    { id: 'sm-1-onboard', label: 'SM-1: WhatsApp Group + Intro', lane: 4, type: 'process', automated: true, description: 'OpenClaw automation', phase: 2 },
    { id: 'sm-2-11-sheet', label: 'SM-2 & SM-11: Client Sheet + Drive', lane: 2, type: 'process', person: 'Aarti Gupta', description: 'Update management sheet & create folder', phase: 2 },
    { id: 'sm-3-schedule', label: 'SM-3: Schedule "Meet Sid"', lane: 2, type: 'process', person: 'Urvashi', phase: 2 },
    { id: 'sm-4-strategy', label: 'SM-4: Present Strategy/Roadmap', lane: 2, type: 'process', person: 'PM', description: 'Content strategy for approval', phase: 2 },
    { id: 'sm-7-optimize', label: 'SM-7: Account Optimization', lane: 2, type: 'process', person: 'PM', phase: 2 },
    { id: 'sm-8-budget', label: 'SM-8: Ads Budget Mapping', lane: 3, type: 'process', person: 'Ads Manager', phase: 2 },
    { id: 'sm-10-influencer', label: 'SM-10: Share Influencer List', lane: 3, type: 'process', person: 'Anushka', phase: 2 },
    
    // Phase 3: Monthly Production Loop (Social Media PMS)
    { id: 'pms-1-calendar', label: 'PMS-1 & 2: Share Calendar', lane: 2, type: 'process', person: 'PM', description: 'Query videographer booking', phase: 3 },
    { id: 'pms-3-shoot', label: 'PMS-3 & 4: Execute Shoot', lane: 3, type: 'process', person: 'Videographer', description: 'Upload raw data', phase: 3 },
    { id: 'pms-5-brief', label: 'PMS-5: Team Brief', lane: 2, type: 'process', person: 'PM', phase: 3 },
    { id: 'pms-6-video', label: 'PMS-6: Video Editing', lane: 3, type: 'process', person: 'Editor', phase: 3 },
    { id: 'pms-7-design', label: 'PMS-7: Grid Design', lane: 3, type: 'process', person: 'Designer', phase: 3 },
    { id: 'pms-8-draft', label: 'PMS-8 & 9: Share PPT Draft', lane: 2, type: 'process', person: 'PM', phase: 3 },
    { id: 'approval-decision', label: 'Changes Requested?', lane: 2, type: 'decision', phase: 3 },
    { id: 'billing-alert', label: 'Additional Billing (>2 changes)', lane: 2, type: 'alert', phase: 3 },
    { id: 'pms-11-final', label: 'PMS-11: Final Approval', lane: 2, type: 'process', phase: 3 },
    { id: 'pms-12-schedule', label: 'PMS-12: Schedule Posts', lane: 3, type: 'process', person: 'SMM', description: 'All platforms', phase: 3 },
    { id: 'pms-refill', label: 'Refill PMS Form', lane: 2, type: 'process', person: 'Aarti', description: 'Re-initiate next month', phase: 3 },
  ];

  const getNodePosition = (nodeId: string, index: number, phase: number) => {
    const baseX = 50 + (phase - 1) * 350;
    const phaseOffset = index * 20;
    return { x: baseX + phaseOffset, y: 0 };
  };

  const renderNode = (node: FlowNode, index: number) => {
    const isDecision = node.type === 'decision';
    const isAlert = node.type === 'alert';
    const isStart = node.type === 'start';
    const isEnd = node.type === 'end';

    let bgColor = 'bg-white';
    let borderColor = 'border-gray-300';
    let textColor = 'text-gray-900';

    if (isAlert) {
      bgColor = 'bg-red-50';
      borderColor = 'border-red-400';
      textColor = 'text-red-900';
    } else if (isStart) {
      bgColor = 'bg-green-50';
      borderColor = 'border-green-400';
    } else if (node.automated) {
      bgColor = 'bg-blue-50';
      borderColor = 'border-blue-400';
    }

    return (
      <div
        key={node.id}
        className={`relative inline-block mx-4 my-6`}
      >
        <div
          className={`${
            isDecision ? 'diamond-shape' : 'rounded-lg'
          } border-2 ${borderColor} ${bgColor} p-4 shadow-md hover:shadow-lg transition-shadow min-w-[200px] max-w-[240px]`}
        >
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className={`font-semibold text-sm ${textColor}`}>
              {node.label}
            </div>
            {node.automated && (
              <div className="flex-shrink-0">
                <Badge variant="secondary" className="bg-blue-600 text-white text-xs">
                  <Bot className="w-3 h-3 mr-1" />
                  Auto
                </Badge>
              </div>
            )}
            {isAlert && (
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            )}
          </div>
          {node.person && (
            <div className="text-xs text-gray-600 mb-1">
              <Users className="w-3 h-3 inline mr-1" />
              {node.person}
            </div>
          )}
          {node.description && (
            <div className="text-xs text-gray-500 mt-2 italic">
              {node.description}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderLaneContent = (laneId: number, phase: number) => {
    return nodes
      .filter(node => node.lane === laneId && node.phase === phase)
      .map((node, idx) => renderNode(node, idx));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl mb-2 text-gray-900">
          Sid&Co Business Flow - PCInsights
        </h1>
        <p className="text-lg text-gray-600">
          Scaling Operations: 65 → 130 Clients
        </p>
      </div>

      {/* Real-time Dashboard */}
      <Card className="mb-8 p-6 bg-white shadow-lg border-2 border-indigo-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">
            <Activity className="inline w-6 h-6 mr-2 text-indigo-600" />
            Real-time Dashboard
          </h2>
          <Badge variant="outline" className="text-green-600 border-green-600">
            <CheckCircle className="w-3 h-3 mr-1" />
            System Active
          </Badge>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <Clock className="w-8 h-8 text-blue-600" />
            <div>
              <div className="text-xs text-gray-600">Time Delay</div>
              <div className="text-2xl font-semibold text-blue-900">2.3 days</div>
              <div className="text-xs text-gray-500">Avg. processing time</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-lg border border-purple-200">
            <TrendingUp className="w-8 h-8 text-purple-600" />
            <div>
              <div className="text-xs text-gray-600">Active Projects</div>
              <div className="text-2xl font-semibold text-purple-900">87/130</div>
              <div className="text-xs text-gray-500">67% capacity</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
            <DollarSign className="w-8 h-8 text-green-600" />
            <div>
              <div className="text-xs text-gray-600">Performance Score</div>
              <div className="text-2xl font-semibold text-green-900">94.2%</div>
              <div className="text-xs text-gray-500">Client satisfaction</div>
            </div>
          </div>
        </div>
      </Card>

      {/* Phase 1: Financial Gatekeeper */}
      <div className="mb-12">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold">
            Phase 1
          </div>
          <h2 className="text-2xl text-gray-900">The Financial Gatekeeper (Invoice FMS)</h2>
        </div>
        <div className="grid grid-cols-4 gap-4">
          {lanes.map(lane => (
            <div key={`phase1-lane${lane.id}`} className={`border-2 rounded-lg ${lane.color} min-h-[280px]`}>
              <div className="p-4 border-b-2 border-gray-300 bg-white/50">
                <div className="font-semibold text-gray-900">{lane.name}</div>
                <div className="text-xs text-gray-600">{lane.subtitle}</div>
              </div>
              <div className="p-4">
                {renderLaneContent(lane.id, 1)}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded border">
            <div className="w-3 h-3 bg-green-400 rounded-full"></div>
            <span>START → SM-1 → SM-2 → Decision</span>
          </div>
          <div className="flex items-center gap-2 bg-red-50 px-3 py-2 rounded border border-red-300">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span>If NO: Follow-up Alert</span>
          </div>
          <div className="flex items-center gap-2 bg-green-50 px-3 py-2 rounded border border-green-300">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span>If YES: → Phase 2</span>
          </div>
        </div>
      </div>

      {/* Phase 2: Client Setup */}
      <div className="mb-12">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold">
            Phase 2
          </div>
          <h2 className="text-2xl text-gray-900">Client Setup (Social Media FMS)</h2>
        </div>
        <div className="grid grid-cols-4 gap-4">
          {lanes.map(lane => (
            <div key={`phase2-lane${lane.id}`} className={`border-2 rounded-lg ${lane.color} min-h-[480px]`}>
              <div className="p-4 border-b-2 border-gray-300 bg-white/50">
                <div className="font-semibold text-gray-900">{lane.name}</div>
                <div className="text-xs text-gray-600">{lane.subtitle}</div>
              </div>
              <div className="p-4">
                {renderLaneContent(lane.id, 2)}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm text-gray-600 flex-wrap">
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded border">
            <Bot className="w-4 h-4 text-blue-600" />
            <span>SM-1: Automated WhatsApp Setup</span>
          </div>
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded border">
            <FileText className="w-4 h-4 text-purple-600" />
            <span>SM-2/11: Manual Sheet Updates</span>
          </div>
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded border">
            <Calendar className="w-4 h-4 text-orange-600" />
            <span>SM-3/4: Strategy Sessions</span>
          </div>
          <div className="flex items-center gap-2 bg-green-50 px-3 py-2 rounded border border-green-300">
            <span className="font-semibold">Concurrent:</span>
            <span>SM-7 + SM-8 + SM-10</span>
          </div>
        </div>
      </div>

      {/* Phase 3: Monthly Production Loop */}
      <div className="mb-12">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-orange-600 text-white px-4 py-2 rounded-lg font-semibold">
            Phase 3
          </div>
          <h2 className="text-2xl text-gray-900">Monthly Production Loop (Social Media PMS)</h2>
          <Badge variant="outline" className="ml-auto">
            <RefreshCw className="w-3 h-3 mr-1" />
            Recurring Monthly
          </Badge>
        </div>
        <div className="grid grid-cols-4 gap-4">
          {lanes.map(lane => (
            <div key={`phase3-lane${lane.id}`} className={`border-2 rounded-lg ${lane.color} min-h-[680px]`}>
              <div className="p-4 border-b-2 border-gray-300 bg-white/50">
                <div className="font-semibold text-gray-900">{lane.name}</div>
                <div className="text-xs text-gray-600">{lane.subtitle}</div>
              </div>
              <div className="p-4">
                {renderLaneContent(lane.id, 3)}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-2">
          <div className="flex items-center gap-2 text-sm text-gray-600 flex-wrap">
            <div className="flex items-center gap-2 bg-white px-3 py-2 rounded border">
              <Calendar className="w-4 h-4 text-purple-600" />
              <span>PMS-1/2: Calendar & Booking</span>
            </div>
            <div className="flex items-center gap-2 bg-white px-3 py-2 rounded border">
              <Video className="w-4 h-4 text-orange-600" />
              <span>PMS-3/4: Shoot & Upload</span>
            </div>
            <div className="flex items-center gap-2 bg-white px-3 py-2 rounded border">
              <span className="font-semibold">Parallel:</span>
              <Video className="w-4 h-4" />
              <span>PMS-6 (Video) +</span>
              <ImageIcon className="w-4 h-4" />
              <span>PMS-7 (Grids)</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600 flex-wrap">
            <div className="flex items-center gap-2 bg-yellow-50 px-3 py-2 rounded border border-yellow-300">
              <AlertCircle className="w-4 h-4 text-yellow-600" />
              <span className="font-semibold">Approval Gate:</span>
              <span>If Changes &gt; 2 → Additional Billing Alert</span>
            </div>
            <div className="flex items-center gap-2 bg-green-50 px-3 py-2 rounded border border-green-300">
              <Send className="w-4 h-4 text-green-600" />
              <span>PMS-11/12: Final Approval → Schedule Posts</span>
            </div>
            <div className="flex items-center gap-2 bg-blue-50 px-3 py-2 rounded border border-blue-300">
              <RefreshCw className="w-4 h-4 text-blue-600" />
              <span>Aarti Refills Form → Loop Restarts</span>
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <Card className="p-6 bg-white shadow-lg">
        <h3 className="text-lg font-semibold mb-4 text-gray-900">Legend & Key Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <div className="font-semibold text-sm mb-2 text-gray-700">Node Types</div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-green-100 border-2 border-green-400"></div>
                <span>Start/Trigger</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-blue-100 border-2 border-blue-400"></div>
                <span>Automated Process</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-white border-2 border-gray-300"></div>
                <span>Manual Process</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-red-100 border-2 border-red-400"></div>
                <span>Alert/Warning</span>
              </div>
            </div>
          </div>
          <div>
            <div className="font-semibold text-sm mb-2 text-gray-700">Automation Tools</div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-blue-600" />
                <span>OpenClaw Integration</span>
              </div>
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-green-600" />
                <span>Firebase Backend</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-purple-600" />
                <span>Auto-Verification</span>
              </div>
            </div>
          </div>
          <div>
            <div className="font-semibold text-sm mb-2 text-gray-700">Key Personnel</div>
            <div className="space-y-1 text-sm text-gray-600">
              <div>Pawan - Accountant</div>
              <div>Aarti Gupta - Management</div>
              <div>Urvashi - Scheduling</div>
              <div>PM - Strategy Lead</div>
              <div>Anushka - Influencer</div>
              <div>SMM - Social Media Manager</div>
            </div>
          </div>
          <div>
            <div className="font-semibold text-sm mb-2 text-gray-700">Critical Thresholds</div>
            <div className="space-y-1 text-sm text-gray-600">
              <div>Payment: 7-day window</div>
              <div>Changes: &gt;2 → Billing</div>
              <div>Capacity: 130 clients max</div>
              <div>Current: 65 → 130 scale</div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
