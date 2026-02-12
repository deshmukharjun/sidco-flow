import { useState } from "react";
import {
  Bot,
  AlertCircle,
  CheckCircle,
  Clock,
  Calendar,
  Users,
  FileText,
  Video,
  Image as ImageIcon,
  Send,
  RefreshCw,
  DollarSign,
  TrendingUp,
  Activity,
  UserPlus,
  CreditCard,
  Folder,
  MessageSquare,
  Settings,
  BarChart3,
  ListChecks,
  Zap,
  Database,
  Globe,
  Briefcase,
  Target,
  CheckSquare,
  XCircle,
  ArrowRight,
  Split,
  Layers,
  PauseCircle,
  Sparkles,
  User,
  Award,
  AlertTriangle,
} from "lucide-react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "./ui/tabs";

interface FlowNode {
  id: string;
  label: string;
  lane: number;
  type:
    | "process"
    | "decision"
    | "start"
    | "end"
    | "alert"
    | "module";
  automated?: boolean;
  person?: string;
  role?: string;
  description?: string;
  stage?: number;
  module?: string;
}

export function ClientOperationsPlatform() {
  const [activeView, setActiveView] = useState("flow");

  const lanes = [
    {
      id: 1,
      name: "Financials & CRM",
      subtitle: "Lead Management, Billing, Payments",
      color: "bg-blue-50 border-blue-200",
      icon: DollarSign,
    },
    {
      id: 2,
      name: "Strategy & Management",
      subtitle: "PM, Leadership, Client Success",
      color: "bg-purple-50 border-purple-200",
      icon: Briefcase,
    },
    {
      id: 3,
      name: "Creative Factory",
      subtitle: "Production Team, Designers, Editors",
      color: "bg-orange-50 border-orange-200",
      icon: Sparkles,
    },
    {
      id: 4,
      name: "Automation & Systems",
      subtitle: "Firebase, OpenClaw, Task Engine",
      color: "bg-green-50 border-green-200",
      icon: Bot,
    },
  ];

  // Stage 0: Lead Management
  const stage0Nodes: FlowNode[] = [
    {
      id: "lead-capture",
      label: "Lead Capture",
      lane: 1,
      type: "start",
      stage: 0,
      description: "Website form or manual entry",
    },
    {
      id: "crm-store",
      label: "Store in CRM",
      lane: 4,
      type: "process",
      automated: true,
      stage: 0,
      description: "Auto-save to database",
      module: "Lead Management System",
    },
    {
      id: "proposal-gen",
      label: "Generate Proposal",
      lane: 1,
      type: "process",
      automated: true,
      stage: 0,
      person: "System",
      description: "Based on package selected",
    },
    {
      id: "deal-decision",
      label: "Deal Status?",
      lane: 1,
      type: "decision",
      stage: 0,
    },
    {
      id: "deal-won",
      label: "Move to Onboarding",
      lane: 1,
      type: "process",
      stage: 0,
      description: "Trigger Stage 1",
    },
    {
      id: "deal-lost",
      label: "Archive Lead",
      lane: 1,
      type: "alert",
      stage: 0,
    },
  ];

  // Stage 1: Financial Gate
  const stage1Nodes: FlowNode[] = [
    {
      id: "onboard-form",
      label: "Onboarding Form",
      lane: 1,
      type: "process",
      stage: 1,
      description: "Client fills details",
    },
    {
      id: "auto-invoice",
      label: "Auto-Generate Invoice",
      lane: 4,
      type: "process",
      automated: true,
      stage: 1,
      description: "Invoice with package details",
      module: "Recurring Billing Engine",
    },
    {
      id: "payment-options",
      label: "Payment Gateway",
      lane: 1,
      type: "process",
      stage: 1,
      description: "Razorpay/Stripe integration",
    },
    {
      id: "payment-decision",
      label: "Payment Received?",
      lane: 1,
      type: "decision",
      stage: 1,
    },
    {
      id: "payment-reminder",
      label: "Send Reminder",
      lane: 4,
      type: "alert",
      automated: true,
      stage: 1,
      description: "Auto-reminder every 24hrs",
    },
    {
      id: "payment-block",
      label: "PROCESS BLOCKED",
      lane: 1,
      type: "alert",
      stage: 1,
      description: "No payment → No work",
    },
    {
      id: "payment-success",
      label: "Payment Cleared",
      lane: 1,
      type: "process",
      stage: 1,
    },
    {
      id: "setup-recurring",
      label: "Setup Recurring Billing",
      lane: 4,
      type: "process",
      automated: true,
      stage: 1,
      description: "Monthly auto-invoice",
      module: "Recurring Billing Engine",
    },
  ];

  // Monthly Recurring Billing (Parallel Process)
  const recurringBillingNodes: FlowNode[] = [
    {
      id: "monthly-trigger",
      label: "Monthly Trigger",
      lane: 4,
      type: "start",
      stage: 1,
      automated: true,
      description: "1st of every month",
    },
    {
      id: "auto-invoice-monthly",
      label: "Generate Invoice",
      lane: 4,
      type: "process",
      automated: true,
      stage: 1,
      module: "Recurring Billing Engine",
    },
    {
      id: "auto-payment",
      label: "Auto-Payment Attempt",
      lane: 4,
      type: "process",
      automated: true,
      stage: 1,
    },
    {
      id: "payment-status-decision",
      label: "Payment Success?",
      lane: 1,
      type: "decision",
      stage: 1,
    },
    {
      id: "payment-failed",
      label: "Failed Payment Flow",
      lane: 1,
      type: "alert",
      stage: 1,
    },
    {
      id: "grace-period",
      label: "3-Day Grace Period",
      lane: 1,
      type: "process",
      stage: 1,
    },
    {
      id: "pause-production",
      label: "PAUSE PRODUCTION",
      lane: 3,
      type: "alert",
      stage: 1,
      description: "No payment → Work stops",
    },
  ];

  // Stage 2: Client Setup
  const stage2Nodes: FlowNode[] = [
    {
      id: "auto-whatsapp",
      label: "SM-1: Create WhatsApp Group",
      lane: 4,
      type: "process",
      automated: true,
      stage: 2,
      description: "OpenClaw automation",
      module: "Task Management Engine",
    },
    {
      id: "auto-drive",
      label: "SM-2: Create Drive Folder",
      lane: 4,
      type: "process",
      automated: true,
      stage: 2,
      module: "Task Management Engine",
    },
    {
      id: "add-dashboard",
      label: "SM-11: Add to Dashboard",
      lane: 4,
      type: "process",
      automated: true,
      stage: 2,
      person: "System",
      module: "Task Management Engine",
    },
    {
      id: "assign-pm",
      label: "SM-3: Assign PM",
      lane: 2,
      type: "process",
      automated: true,
      stage: 2,
      person: "System",
      description: "Based on availability",
    },
    {
      id: "schedule-meeting",
      label: "SM-4: Schedule Strategy Call",
      lane: 2,
      type: "process",
      stage: 2,
      person: "Urvashi",
      role: "Scheduler",
    },
    {
      id: "present-strategy",
      label: "SM-5: Present Strategy",
      lane: 2,
      type: "process",
      stage: 2,
      person: "PM",
      role: "Project Manager",
      description: "Content roadmap & goals",
    },
    {
      id: "strategy-approval",
      label: "Strategy Approved?",
      lane: 2,
      type: "decision",
      stage: 2,
    },
    {
      id: "revise-strategy",
      label: "Revise Strategy",
      lane: 2,
      type: "process",
      stage: 2,
      person: "PM",
    },
    {
      id: "parallel-start",
      label: "Parallel Tasks Start",
      lane: 2,
      type: "process",
      stage: 2,
    },
    {
      id: "sm-7-optimize",
      label: "SM-7: Account Optimization",
      lane: 2,
      type: "process",
      stage: 2,
      person: "PM",
      role: "Project Manager",
    },
    {
      id: "sm-8-budget",
      label: "SM-8: Ads Budget Setup",
      lane: 3,
      type: "process",
      stage: 2,
      person: "Ads Manager",
      role: "Ads Manager",
    },
    {
      id: "sm-10-influencer",
      label: "SM-10: Influencer List",
      lane: 3,
      type: "process",
      stage: 2,
      person: "Anushka",
      role: "Influencer Manager",
    },
    {
      id: "setup-complete",
      label: "Client Setup Complete",
      lane: 2,
      type: "process",
      stage: 2,
    },
  ];

  // Stage 3: Monthly Production Loop
  const stage3Nodes: FlowNode[] = [
    {
      id: "loop-start",
      label: "Monthly Cycle Start",
      lane: 2,
      type: "start",
      stage: 3,
      description: "Triggered monthly",
    },
    {
      id: "pms-1-calendar",
      label: "PMS-1: Create Calendar",
      lane: 2,
      type: "process",
      stage: 3,
      person: "PM",
      role: "Project Manager",
      description: "Content calendar for month",
    },
    {
      id: "calendar-approval",
      label: "Calendar Approved?",
      lane: 2,
      type: "decision",
      stage: 3,
    },
    {
      id: "revise-calendar",
      label: "Revise Calendar",
      lane: 2,
      type: "process",
      stage: 3,
      person: "PM",
    },
    {
      id: "pms-2-booking",
      label: "PMS-2: Check Availability",
      lane: 4,
      type: "process",
      automated: true,
      stage: 3,
      description: "Query booking form",
      module: "Task Management Engine",
    },
    {
      id: "pms-3-schedule",
      label: "PMS-3: Schedule Shoot",
      lane: 2,
      type: "process",
      stage: 3,
      person: "PM",
    },
    {
      id: "pms-4-shoot",
      label: "PMS-4: Execute Shoot",
      lane: 3,
      type: "process",
      stage: 3,
      person: "Videographer",
      role: "Videographer",
    },
    {
      id: "pms-5-upload",
      label: "PMS-5: Upload Raw Data",
      lane: 3,
      type: "process",
      stage: 3,
      person: "Videographer",
      description: "To shared drive",
    },
    {
      id: "auto-tasks",
      label: "Auto-Create Tasks",
      lane: 4,
      type: "process",
      automated: true,
      stage: 3,
      description: "Editor + Designer tasks",
      module: "Task Management Engine",
    },
    {
      id: "ai-decision",
      label: "Editing Method?",
      lane: 3,
      type: "decision",
      stage: 3,
    },
    {
      id: "ai-edit",
      label: "PMS-6A: AI Editing",
      lane: 4,
      type: "process",
      automated: true,
      stage: 3,
      description: "AI-powered editing",
    },
    {
      id: "human-edit",
      label: "PMS-6B: Human Editor",
      lane: 3,
      type: "process",
      stage: 3,
      person: "Editor",
      role: "Editor",
    },
    {
      id: "pms-7-design",
      label: "PMS-7: Grid Design",
      lane: 3,
      type: "process",
      stage: 3,
      person: "Designer",
      role: "Designer",
      description: "Parallel to editing",
    },
    {
      id: "pms-8-draft",
      label: "PMS-8: Compile Draft",
      lane: 2,
      type: "process",
      stage: 3,
      person: "PM",
    },
    {
      id: "pms-9-share",
      label: "PMS-9: Share with Client",
      lane: 2,
      type: "process",
      stage: 3,
      person: "PM",
      description: "Via client portal",
    },
    {
      id: "draft-approval",
      label: "Draft Approved?",
      lane: 2,
      type: "decision",
      stage: 3,
    },
    {
      id: "change-count",
      label: "Change Count",
      lane: 2,
      type: "decision",
      stage: 3,
      description: "Changes > 2?",
    },
    {
      id: "additional-billing",
      label: "ADDITIONAL BILLING",
      lane: 1,
      type: "alert",
      stage: 3,
      description: ">2 changes = Extra charge",
    },
    {
      id: "make-changes",
      label: "Apply Changes",
      lane: 3,
      type: "process",
      stage: 3,
      person: "Editor/Designer",
    },
    {
      id: "pms-11-final",
      label: "PMS-11: Final Approval",
      lane: 2,
      type: "process",
      stage: 3,
      person: "PM",
    },
    {
      id: "pms-12-schedule",
      label: "PMS-12: Schedule Posts",
      lane: 3,
      type: "process",
      stage: 3,
      person: "SMM",
      role: "Social Media Manager",
      description: "All platforms",
    },
    {
      id: "update-score",
      label: "Update Performance",
      lane: 4,
      type: "process",
      automated: true,
      stage: 3,
      module: "Performance Scoring System",
    },
    {
      id: "loop-restart",
      label: "Restart Loop",
      lane: 2,
      type: "process",
      stage: 3,
      description: "Next month cycle",
    },
  ];

  const systemModules = [
    {
      id: "lead-mgmt",
      name: "Lead Management System",
      icon: UserPlus,
      color: "bg-blue-500",
      features: [
        "Lead capture",
        "CRM integration",
        "Proposal generation",
        "Deal pipeline",
      ],
    },
    {
      id: "billing-engine",
      name: "Recurring Billing Engine",
      icon: CreditCard,
      color: "bg-green-500",
      features: [
        "Auto-invoice generation",
        "Payment gateway",
        "Subscription management",
        "Failed payment handling",
      ],
    },
    {
      id: "task-engine",
      name: "Task Management Engine",
      icon: ListChecks,
      color: "bg-purple-500",
      features: [
        "Auto-task creation",
        "Role-based assignment",
        "Deadline tracking",
        "Status updates",
      ],
    },
    {
      id: "client-portal",
      name: "Client Portal",
      icon: Globe,
      color: "bg-orange-500",
      features: [
        "Invoice access",
        "Calendar view",
        "Draft approvals",
        "Feedback submission",
      ],
    },
    {
      id: "performance",
      name: "Performance Scoring System",
      icon: Award,
      color: "bg-pink-500",
      features: [
        "Team metrics",
        "Client satisfaction",
        "Delivery times",
        "Quality scores",
      ],
    },
    {
      id: "automation",
      name: "OpenClaw Automation",
      icon: Zap,
      color: "bg-yellow-500",
      features: [
        "WhatsApp integration",
        "Drive automation",
        "Email triggers",
        "Workflow automation",
      ],
    },
  ];

  const roles = [
    {
      name: "Project Manager",
      icon: Briefcase,
      tasks: [
        "Strategy",
        "Calendar",
        "Client communication",
        "Approvals",
      ],
      color: "text-purple-600",
    },
    {
      name: "Videographer",
      icon: Video,
      tasks: [
        "Shoot execution",
        "Raw data upload",
        "Equipment management",
      ],
      color: "text-orange-600",
    },
    {
      name: "Editor",
      icon: Video,
      tasks: ["Video editing", "Sound mixing", "Transitions"],
      color: "text-red-600",
    },
    {
      name: "Designer",
      icon: ImageIcon,
      tasks: ["Grid design", "Graphics", "Brand consistency"],
      color: "text-pink-600",
    },
    {
      name: "Ads Manager",
      icon: Target,
      tasks: [
        "Budget planning",
        "Campaign setup",
        "Ad optimization",
      ],
      color: "text-blue-600",
    },
    {
      name: "Influencer Manager",
      icon: Users,
      tasks: [
        "Influencer research",
        "Collaboration setup",
        "List curation",
      ],
      color: "text-green-600",
    },
    {
      name: "Accountant",
      icon: DollarSign,
      tasks: [
        "Invoice generation",
        "Payment tracking",
        "Financial reports",
      ],
      color: "text-emerald-600",
    },
  ];

  const businessRules = [
    {
      rule: "No Payment → No Work",
      icon: XCircle,
      color: "text-red-600",
      description:
        "Strict gate: Work cannot start without payment clearance",
    },
    {
      rule: "Max 2 Change Rounds",
      icon: RefreshCw,
      color: "text-yellow-600",
      description:
        "Beyond 2 changes triggers additional billing",
    },
    {
      rule: "Monthly Recurring Billing",
      icon: Calendar,
      color: "text-blue-600",
      description: "Auto-invoice on 1st, auto-payment attempt",
    },
    {
      rule: "Failed Payment = Pause",
      icon: PauseCircle,
      color: "text-orange-600",
      description: "3-day grace period, then production pauses",
    },
    {
      rule: "Capacity: 130 Clients",
      icon: Target,
      color: "text-purple-600",
      description:
        "Platform optimized to handle 130 concurrent clients",
    },
    {
      rule: "Auto-Task Assignment",
      icon: ListChecks,
      color: "text-green-600",
      description:
        "Tasks assigned based on role availability and workload",
    },
  ];

  const renderStageFlow = (
    stageNumber: number,
    title: string,
    nodes: FlowNode[],
    color: string,
  ) => {
    return (
      <div className="mb-12">
        <div className="flex items-center gap-3 mb-6">
          <div
            className={`${color} text-white px-6 py-3 rounded-lg font-bold text-lg shadow-lg`}
          >
            Stage {stageNumber}
          </div>
          <h2 className="text-3xl font-bold text-gray-900">
            {title}
          </h2>
        </div>

        <div className="grid grid-cols-4 gap-4">
          {lanes.map((lane) => {
            const laneNodes = nodes.filter(
              (n) => n.lane === lane.id,
            );
            const LaneIcon = lane.icon;

            return (
              <div
                key={`stage${stageNumber}-lane${lane.id}`}
                className={`border-2 rounded-xl ${lane.color} min-h-[400px] shadow-lg`}
              >
                <div className="p-4 border-b-2 border-gray-300 bg-white/70 rounded-t-xl">
                  <div className="flex items-center gap-2 mb-1">
                    <LaneIcon className="w-5 h-5" />
                    <div className="font-bold text-gray-900">
                      {lane.name}
                    </div>
                  </div>
                  <div className="text-xs text-gray-600">
                    {lane.subtitle}
                  </div>
                </div>
                <div className="p-4 space-y-4">
                  {laneNodes.map((node, idx) =>
                    renderNode(node, idx),
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderNode = (node: FlowNode, index: number) => {
    const isDecision = node.type === "decision";
    const isAlert = node.type === "alert";
    const isStart = node.type === "start";
    const isModule = node.type === "module";

    let bgColor = "bg-white";
    let borderColor = "border-gray-400";
    let textColor = "text-gray-900";

    if (isAlert) {
      bgColor = "bg-red-50";
      borderColor = "border-red-500";
      textColor = "text-red-900";
    } else if (isStart) {
      bgColor = "bg-green-50";
      borderColor = "border-green-500";
      textColor = "text-green-900";
    } else if (node.automated) {
      bgColor = "bg-blue-50";
      borderColor = "border-blue-500";
    } else if (isDecision) {
      bgColor = "bg-yellow-50";
      borderColor = "border-yellow-500";
      textColor = "text-yellow-900";
    }

    return (
      <div key={node.id} className="relative group">
        <div
          className={`${
            isDecision
              ? "clip-diamond p-6 flex items-center justify-center text-center"
              : "rounded-lg p-4"
          } border-2 ${borderColor} ${bgColor} shadow-md hover:shadow-xl transition-all duration-200 min-h-[100px] flex flex-col justify-center`}
        >
          <div className="flex items-start justify-between gap-2 mb-2">
            <div
              className={`font-semibold text-sm ${textColor} leading-tight`}
            >
              {node.label}
            </div>
            {node.automated && (
              <Badge
                variant="secondary"
                className="bg-blue-600 text-white text-xs flex-shrink-0"
              >
                <Bot className="w-3 h-3 mr-1" />
                Auto
              </Badge>
            )}
            {isAlert && (
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            )}
            {isStart && (
              <Zap className="w-5 h-5 text-green-600 flex-shrink-0" />
            )}
          </div>

          {node.person && (
            <div className="text-xs text-gray-700 mb-1 font-medium">
              <User className="w-3 h-3 inline mr-1" />
              {node.person}
            </div>
          )}

          {node.role && (
            <Badge
              variant="outline"
              className="text-xs mb-2 w-fit"
            >
              {node.role}
            </Badge>
          )}

          {node.description && (
            <div className="text-xs text-gray-600 mt-2 italic border-t border-gray-200 pt-2">
              {node.description}
            </div>
          )}

          {node.module && (
            <div className="text-xs text-blue-700 mt-2 font-semibold">
              <Database className="w-3 h-3 inline mr-1" />
              {node.module}
            </div>
          )}
        </div>

        {/* Connection indicator */}
        <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
          <ArrowRight className="w-4 h-4 text-gray-400 rotate-90" />
        </div>
      </div>
    );
  };

  const renderDashboard = (
    type: "admin" | "pm" | "team" | "client",
  ) => {
    const dashboards = {
      admin: {
        title: "Admin Dashboard",
        subtitle: "Complete platform overview",
        icon: BarChart3,
        metrics: [
          {
            label: "Total Clients",
            value: "87",
            trend: "+22",
            color: "bg-blue-500",
          },
          {
            label: "Active Projects",
            value: "124",
            trend: "+15",
            color: "bg-purple-500",
          },
          {
            label: "Monthly Revenue",
            value: "₹42.5L",
            trend: "+18%",
            color: "bg-green-500",
          },
          {
            label: "Payment Failures",
            value: "3",
            trend: "-2",
            color: "bg-red-500",
          },
          {
            label: "Team Performance",
            value: "94.2%",
            trend: "+3.1%",
            color: "bg-orange-500",
          },
          {
            label: "Automation Rate",
            value: "76%",
            trend: "+12%",
            color: "bg-teal-500",
          },
        ],
        sections: [
          {
            title: "Revenue Breakdown",
            items: [
              "Onboarding fees: ₹8.2L",
              "Monthly subscriptions: ₹28.5L",
              "Additional services: ₹5.8L",
            ],
          },
          {
            title: "Payment Issues",
            items: [
              "3 failed auto-payments (grace period active)",
              "2 pending manual approvals",
              "1 disputed invoice",
            ],
          },
          {
            title: "Team Utilization",
            items: [
              "PMs: 85% capacity",
              "Editors: 92% capacity",
              "Designers: 78% capacity",
            ],
          },
        ],
      },
      pm: {
        title: "Project Manager Dashboard",
        subtitle: "Client & project management",
        icon: Briefcase,
        metrics: [
          {
            label: "Assigned Clients",
            value: "12",
            trend: "+2",
            color: "bg-purple-500",
          },
          {
            label: "Active Tasks",
            value: "28",
            trend: "+5",
            color: "bg-blue-500",
          },
          {
            label: "Pending Approvals",
            value: "7",
            trend: "-3",
            color: "bg-yellow-500",
          },
          {
            label: "Upcoming Shoots",
            value: "5",
            trend: "+1",
            color: "bg-orange-500",
          },
          {
            label: "Strategy Sessions",
            value: "3",
            trend: "+1",
            color: "bg-green-500",
          },
          {
            label: "Performance Score",
            value: "96%",
            trend: "+2%",
            color: "bg-teal-500",
          },
        ],
        sections: [
          {
            title: "Today's Priorities",
            items: [
              "Client A: Calendar approval due",
              "Client B: Strategy presentation at 2pm",
              "Client C: Final draft review",
            ],
          },
          {
            title: "Approval Queue",
            items: [
              "Client D: Draft content (2 days waiting)",
              "Client E: Budget approval needed",
              "Client F: Calendar revisions requested",
            ],
          },
          {
            title: "This Week",
            items: [
              "Mon: 2 shoots scheduled",
              "Wed: 3 strategy calls",
              "Fri: 4 final approvals due",
            ],
          },
        ],
      },
      team: {
        title: "Team Member Dashboard",
        subtitle: "Tasks & deliverables",
        icon: ListChecks,
        metrics: [
          {
            label: "My Tasks",
            value: "9",
            trend: "+2",
            color: "bg-blue-500",
          },
          {
            label: "In Progress",
            value: "3",
            trend: "0",
            color: "bg-yellow-500",
          },
          {
            label: "Due Today",
            value: "2",
            trend: "-1",
            color: "bg-red-500",
          },
          {
            label: "Completed (Week)",
            value: "14",
            trend: "+3",
            color: "bg-green-500",
          },
          {
            label: "Avg. Quality Score",
            value: "4.7/5",
            trend: "+0.2",
            color: "bg-purple-500",
          },
          {
            label: "On-time Delivery",
            value: "92%",
            trend: "+5%",
            color: "bg-teal-500",
          },
        ],
        sections: [
          {
            title: "Active Tasks",
            items: [
              "Edit video for Client A (Due: Today 6pm)",
              "Design grid set for Client B (Due: Tomorrow)",
              "Review raw footage Client C (Due: Friday)",
            ],
          },
          {
            title: "Upload Required",
            items: [
              "Client A: Final video draft",
              "Client D: Grid design options",
              "Client E: B-roll footage",
            ],
          },
          {
            title: "Recent Feedback",
            items: [
              'Client B: "Excellent work on last video! 5/5"',
              'PM: "Great turnaround time"',
              'Client F: "Minor revisions needed"',
            ],
          },
        ],
      },
      client: {
        title: "Client Dashboard",
        subtitle: "Project status & approvals",
        icon: Globe,
        metrics: [
          {
            label: "Next Invoice",
            value: "₹45,000",
            trend: "Due: Mar 1",
            color: "bg-blue-500",
          },
          {
            label: "Active Projects",
            value: "2",
            trend: "+1",
            color: "bg-purple-500",
          },
          {
            label: "Pending Approvals",
            value: "1",
            trend: "0",
            color: "bg-yellow-500",
          },
          {
            label: "Posts This Month",
            value: "18",
            trend: "+3",
            color: "bg-green-500",
          },
          {
            label: "Engagement Rate",
            value: "4.8%",
            trend: "+0.9%",
            color: "bg-orange-500",
          },
          {
            label: "Reach Growth",
            value: "+23%",
            trend: "+5%",
            color: "bg-teal-500",
          },
        ],
        sections: [
          {
            title: "Action Required",
            items: [
              "Review draft content for Feb Week 3",
              "Approve content calendar for March",
              "Provide feedback on strategy update",
            ],
          },
          {
            title: "Upcoming Schedule",
            items: [
              "Feb 15: Video shoot at office",
              "Feb 20: Strategy review call",
              "Feb 25: Q1 performance report",
            ],
          },
          {
            title: "Recent Activity",
            items: [
              "Feb 10: 6 posts published",
              "Feb 8: Calendar approved",
              "Feb 5: Payment processed successfully",
            ],
          },
        ],
      },
    };

    const dashboard = dashboards[type];
    const Icon = dashboard.icon;

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
            <Icon className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-gray-900">
              {dashboard.title}
            </h2>
            <p className="text-gray-600">
              {dashboard.subtitle}
            </p>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {dashboard.metrics.map((metric, idx) => (
            <Card
              key={idx}
              className="p-5 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm text-gray-600">
                  {metric.label}
                </div>
                <div
                  className={`w-2 h-2 rounded-full ${metric.color}`}
                ></div>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {metric.value}
              </div>
              <div className="text-xs text-green-600 font-semibold">
                {metric.trend}
              </div>
            </Card>
          ))}
        </div>

        {/* Sections */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {dashboard.sections.map((section, idx) => (
            <Card key={idx} className="p-5">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <CheckSquare className="w-4 h-4" />
                {section.title}
              </h3>
              <ul className="space-y-2">
                {section.items.map((item, itemIdx) => (
                  <li
                    key={itemIdx}
                    className="text-sm text-gray-700 flex items-start gap-2"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0"></div>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      {/* Header */}
      <div className="bg-gray-800 to-pink-600 text-white p-8 shadow-xl">
        <div className="max-w-[1600px] mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-5xl font-bold mb-2">
                Sid&Co Flow - PCInsights
              </h1>
              <p className="text-xl text-blue-100">
                Scaling Social Media Agency: 65 → 130 Clients
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm text-blue-100 mb-1">
                System Status
              </div>
              <Badge className="bg-green-500 text-white">
                <Activity className="w-4 h-4 mr-1" />
                All Systems Operational
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto p-8">
        {/* Platform Overview */}
        <Card className="mb-8 p-6 bg-white shadow-xl border-2 border-purple-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              <TrendingUp className="inline w-7 h-7 mr-2 text-purple-600" />
              Platform Overview
            </h2>
            <div className="flex gap-2">
              <Badge
                variant="outline"
                className="text-blue-600 border-blue-600"
              >
                <CheckCircle className="w-3 h-3 mr-1" />
                76% Automated
              </Badge>
              <Badge
                variant="outline"
                className="text-green-600 border-green-600"
              >
                <Target className="w-3 h-3 mr-1" />
                67% Capacity (87/130)
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center gap-4 p-5 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border-2 border-blue-200">
              <Clock className="w-10 h-10 text-blue-600" />
              <div>
                <div className="text-sm text-gray-600">
                  Avg. Processing Time
                </div>
                <div className="text-3xl font-bold text-blue-900">
                  1.8 days
                </div>
                <div className="text-xs text-gray-500">
                  35% faster than manual
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4 p-5 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border-2 border-purple-200">
              <TrendingUp className="w-10 h-10 text-purple-600" />
              <div>
                <div className="text-sm text-gray-600">
                  Monthly Revenue
                </div>
                <div className="text-3xl font-bold text-purple-900">
                  ₹42.5L
                </div>
                <div className="text-xs text-gray-500">
                  +28% MoM growth
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4 p-5 bg-gradient-to-br from-green-50 to-green-100 rounded-xl border-2 border-green-200">
              <Award className="w-10 h-10 text-green-600" />
              <div>
                <div className="text-sm text-gray-600">
                  Client Satisfaction
                </div>
                <div className="text-3xl font-bold text-green-900">
                  94.2%
                </div>
                <div className="text-xs text-gray-500">
                  +6.3% from last quarter
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Navigation Tabs */}
        <Tabs
          value={activeView}
          onValueChange={setActiveView}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-6 mb-8 h-auto p-1 bg-white shadow-lg rounded-xl">
            <TabsTrigger
              value="flow"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white py-3"
            >
              <Layers className="w-4 h-4 mr-2" />
              System Flow
            </TabsTrigger>
            <TabsTrigger
              value="modules"
              className="data-[state=active]:bg-purple-600 data-[state=active]:text-white py-3"
            >
              <Database className="w-4 h-4 mr-2" />
              Modules
            </TabsTrigger>
            <TabsTrigger
              value="admin"
              className="data-[state=active]:bg-green-600 data-[state=active]:text-white py-3"
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Admin
            </TabsTrigger>
            <TabsTrigger
              value="pm"
              className="data-[state=active]:bg-orange-600 data-[state=active]:text-white py-3"
            >
              <Briefcase className="w-4 h-4 mr-2" />
              PM
            </TabsTrigger>
            <TabsTrigger
              value="team"
              className="data-[state=active]:bg-pink-600 data-[state=active]:text-white py-3"
            >
              <Users className="w-4 h-4 mr-2" />
              Team
            </TabsTrigger>
            <TabsTrigger
              value="client"
              className="data-[state=active]:bg-teal-600 data-[state=active]:text-white py-3"
            >
              <Globe className="w-4 h-4 mr-2" />
              Client
            </TabsTrigger>
          </TabsList>

          {/* System Flow Tab */}
          <TabsContent value="flow" className="space-y-8">
            {renderStageFlow(
              0,
              "Lead Management",
              stage0Nodes,
              "bg-blue-600",
            )}
            {renderStageFlow(
              1,
              "Financial Gate (Onboarding & Billing)",
              stage1Nodes,
              "bg-green-600",
            )}

            {/* Recurring Billing Section */}
            <div className="mb-12 border-4 border-dashed border-green-300 rounded-xl p-6 bg-green-50/50">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-green-600 text-white px-6 py-3 rounded-lg font-bold text-lg shadow-lg">
                  Parallel Process
                </div>
                <h2 className="text-3xl font-bold text-gray-900">
                  Monthly Recurring Billing Engine
                </h2>
                <Badge className="ml-auto bg-green-600 text-white">
                  <RefreshCw className="w-4 h-4 mr-1" />
                  Runs Monthly
                </Badge>
              </div>
              <div className="grid grid-cols-4 gap-4">
                {lanes.map((lane) => {
                  const laneNodes =
                    recurringBillingNodes.filter(
                      (n) => n.lane === lane.id,
                    );
                  const LaneIcon = lane.icon;

                  return (
                    <div
                      key={`recurring-lane${lane.id}`}
                      className={`border-2 rounded-xl ${lane.color} min-h-[320px] shadow-lg`}
                    >
                      <div className="p-4 border-b-2 border-gray-300 bg-white/70 rounded-t-xl">
                        <div className="flex items-center gap-2 mb-1">
                          <LaneIcon className="w-5 h-5" />
                          <div className="font-bold text-gray-900">
                            {lane.name}
                          </div>
                        </div>
                      </div>
                      <div className="p-4 space-y-4">
                        {laneNodes.map((node, idx) =>
                          renderNode(node, idx),
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {renderStageFlow(
              2,
              "Client Setup & Strategy",
              stage2Nodes,
              "bg-purple-600",
            )}
            {renderStageFlow(
              3,
              "Monthly Production Loop (Recurring)",
              stage3Nodes,
              "bg-orange-600",
            )}

            {/* Business Rules */}
            <Card className="p-8 bg-gradient-to-br from-red-50 to-orange-50 border-2 border-red-200 shadow-xl">
              <h3 className="text-2xl font-bold mb-6 text-gray-900 flex items-center gap-2">
                <AlertTriangle className="w-7 h-7 text-red-600" />
                Critical Business Rules
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {businessRules.map((rule, idx) => {
                  const Icon = rule.icon;
                  return (
                    <div
                      key={idx}
                      className="bg-white p-5 rounded-lg border-2 border-gray-200 hover:shadow-lg transition-shadow"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <Icon
                          className={`w-6 h-6 ${rule.color}`}
                        />
                        <div className="font-bold text-gray-900">
                          {rule.rule}
                        </div>
                      </div>
                      <div className="text-sm text-gray-600">
                        {rule.description}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </TabsContent>

          {/* System Modules Tab */}
          <TabsContent value="modules">
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                  System Architecture & Modules
                </h2>
                <p className="text-gray-600 mb-8">
                  Core automation modules powering the platform
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {systemModules.map((module, idx) => {
                  const Icon = module.icon;
                  return (
                    <Card
                      key={idx}
                      className="p-6 hover:shadow-2xl transition-all duration-300 border-2 hover:border-blue-300"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <div
                          className={`${module.color} p-3 rounded-xl`}
                        >
                          <Icon className="w-8 h-8 text-white" />
                        </div>
                        <h3 className="font-bold text-lg text-gray-900">
                          {module.name}
                        </h3>
                      </div>
                      <div className="space-y-2">
                        {module.features.map(
                          (feature, fIdx) => (
                            <div
                              key={fIdx}
                              className="flex items-center gap-2 text-sm text-gray-700"
                            >
                              <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                              <span>{feature}</span>
                            </div>
                          ),
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>

              {/* Roles & Responsibilities */}
              <Card className="p-8 bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 mt-8">
                <h3 className="text-2xl font-bold mb-6 text-gray-900 flex items-center gap-2">
                  <Users className="w-7 h-7 text-purple-600" />
                  Team Roles & Task Assignment Logic
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {roles.map((role, idx) => {
                    const Icon = role.icon;
                    return (
                      <div
                        key={idx}
                        className="bg-white p-5 rounded-lg border-2 border-gray-200"
                      >
                        <div className="flex items-center gap-2 mb-3">
                          <Icon
                            className={`w-5 h-5 ${role.color}`}
                          />
                          <div className="font-bold text-gray-900 text-sm">
                            {role.name}
                          </div>
                        </div>
                        <div className="space-y-1">
                          {role.tasks.map((task, tIdx) => (
                            <div
                              key={tIdx}
                              className="text-xs text-gray-600 flex items-start gap-1"
                            >
                              <div className="w-1 h-1 rounded-full bg-gray-400 mt-1.5 flex-shrink-0"></div>
                              <span>{task}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="font-semibold text-blue-900 mb-2">
                    Auto-Assignment Logic:
                  </div>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>
                      • Tasks automatically created at each
                      workflow stage
                    </li>
                    <li>
                      • Assigned based on role, current
                      workload, and availability
                    </li>
                    <li>
                      • Performance scores influence future
                      assignment priorities
                    </li>
                    <li>
                      • Status updates trigger notifications and
                      next-step automation
                    </li>
                  </ul>
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Dashboard Views */}
          <TabsContent value="admin">
            {renderDashboard("admin")}
          </TabsContent>

          <TabsContent value="pm">
            {renderDashboard("pm")}
          </TabsContent>

          <TabsContent value="team">
            {renderDashboard("team")}
          </TabsContent>

          <TabsContent value="client">
            {renderDashboard("client")}
          </TabsContent>
        </Tabs>

        {/* Legend */}
        <Card className="mt-8 p-8 bg-white shadow-xl border-2 border-gray-200">
          <h3 className="text-xl font-bold mb-6 text-gray-900">
            Legend & Visual Guide
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <div className="font-semibold text-sm mb-3 text-gray-700">
                Node Types
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-green-100 border-2 border-green-500"></div>
                  <span>Start/Trigger Point</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-blue-100 border-2 border-blue-500"></div>
                  <span>Automated Process</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-white border-2 border-gray-400"></div>
                  <span>Manual Process</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 clip-diamond bg-yellow-100 border-2 border-yellow-500"></div>
                  <span>Decision Point</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-red-100 border-2 border-red-500"></div>
                  <span>Alert/Warning</span>
                </div>
              </div>
            </div>
            <div>
              <div className="font-semibold text-sm mb-3 text-gray-700">
                Automation Indicators
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <Badge className="bg-blue-600 text-white text-xs">
                    <Bot className="w-3 h-3 mr-1" />
                    Auto
                  </Badge>
                  <span>Automated Task</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-green-600" />
                  <span>Trigger Event</span>
                </div>
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  <span>Critical Alert</span>
                </div>
                <div className="flex items-center gap-2">
                  <RefreshCw className="w-5 h-5 text-purple-600" />
                  <span>Recurring Process</span>
                </div>
              </div>
            </div>
            <div>
              <div className="font-semibold text-sm mb-3 text-gray-700">
                Key Metrics
              </div>
              <div className="space-y-2 text-sm text-gray-600">
                <div>Payment Window: 7 days</div>
                <div>Grace Period: 3 days</div>
                <div>Max Changes: 2 rounds</div>
                <div>Target Capacity: 130 clients</div>
                <div>Automation Rate: 76%</div>
                <div>Avg. Cycle Time: 1.8 days</div>
              </div>
            </div>
            <div>
              <div className="font-semibold text-sm mb-3 text-gray-700">
                Platform Tech Stack
              </div>
              <div className="space-y-2 text-sm text-gray-600">
                <div>• Firebase (Backend)</div>
                <div>• OpenClaw (Automation)</div>
                <div>• Razorpay (Payments)</div>
                <div>• Google Workspace (Storage)</div>
                <div>• WhatsApp Business API</div>
                <div>• Custom Task Engine</div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <style>
        {`
          .clip-diamond {
            clip-path: polygon(
              50% 0%,
              100% 50%,
              50% 100%,
              0% 50%
            );
          }
        `}
      </style>
    </div>
  );
}
