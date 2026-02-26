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
  Flag,
  FlaskConical,
  Terminal,
  Loader2,
} from "lucide-react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "./ui/tabs";
import React from "react";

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

// API keys: set VITE_SLACK_BOT_TOKEN and VITE_GEMINI_API_KEY in .env.local
const getEnv = (key: string) => (typeof import.meta !== "undefined" && (import.meta as { env?: Record<string, string> }).env?.[key]) ?? "";
const SLACK_BOT_TOKEN = getEnv("VITE_SLACK_BOT_TOKEN");
const GEMINI_API_KEY = getEnv("VITE_GEMINI_API_KEY");

function logEnvDebug(appendLog: (t: string, s?: "info" | "success" | "error") => void) {
  const meta = typeof import.meta !== "undefined" ? import.meta : null;
  appendLog("[Debug] import.meta exists: " + !!meta, "info");
  const env = meta ? (meta as { env?: Record<string, string> }).env : null;
  appendLog("[Debug] import.meta.env exists: " + !!env, "info");
  if (env && typeof env === "object") {
    const viteKeys = Object.keys(env).filter((k) => k.startsWith("VITE_"));
    appendLog("[Debug] VITE_* keys in env: " + (viteKeys.length ? viteKeys.join(", ") : "(none)"), "info");
    const slack = getEnv("VITE_SLACK_BOT_TOKEN");
    const gemini = getEnv("VITE_GEMINI_API_KEY");
    appendLog("[Debug] VITE_SLACK_BOT_TOKEN: " + (slack ? "set, length=" + slack.length : "empty/missing"), "info");
    appendLog("[Debug] VITE_GEMINI_API_KEY: " + (gemini ? "set, length=" + gemini.length : "empty/missing"), "info");
  }
}

const SM1_INTRO_MESSAGE = `Welcome to your Sid&Co client channel! This is the SM-1 Team Introduction.

Your dedicated PM and Designer have been invited to this channel. We'll use it for strategy updates, calendar approvals, and draft reviews.

— Sid&Co Flow (Test Lab)`;

const DUMMY_MEETING_TRANSCRIPT = `Strategy call with client - Feb 2025

Client wants to focus on Instagram Reels and YouTube Shorts for Q2. They mentioned budget around 50k per month for ads. Goals: increase brand awareness and drive website sign-ups. They have a product launch in April and need a content pillar around that. Also interested in influencer collabs with micro-influencers in the fitness space.`;

/** Renders text with **...** as bold and newlines preserved. Escapes HTML for safety. */
function renderMarkdownBold(text: string): string {
  const escaped = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
  return escaped
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\n/g, "<br />");
}

export function ClientOperationsPlatform() {
  const [activeView, setActiveView] = useState("flow");
  const [dummyClientName, setDummyClientName] = useState("TestCorp");
  const [inviteUserIds, setInviteUserIds] = useState("");
  const [automationLog, setAutomationLog] = useState<{ text: string; status: "info" | "success" | "error" }[]>([]);
  const [roadmapPreview, setRoadmapPreview] = useState<string>("");
  const [meetingTranscript, setMeetingTranscript] = useState<string>(DUMMY_MEETING_TRANSCRIPT);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [geminiLoading, setGeminiLoading] = useState(false);

  const appendLog = (text: string, status: "info" | "success" | "error" = "info") => {
    setAutomationLog((prev) => [...prev, { text, status }]);
  };

  const handleProcessDummyPayment = async () => {
    const name = dummyClientName.trim() || "TestCorp";
    const channelName = "client-" + name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").slice(0, 21);
    setPaymentLoading(true);
    setAutomationLog([]);
    appendLog(`Simulating payment-success for "${name}"...`, "info");
    appendLog("Creating Slack Channel...", "info");

    if (!SLACK_BOT_TOKEN) {
      appendLog("Slack Bot Token not configured (set VITE_SLACK_BOT_TOKEN in .env.local)", "error");
      logEnvDebug(appendLog);
      setPaymentLoading(false);
      return;
    }

    try {
      // Use same-origin proxy to avoid CORS (Slack blocks browser Authorization header)
      const createRes = await fetch("/api/slack/conversations.create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: channelName }),
      });
      const createData = await createRes.json();
      if (!createData.ok) {
        const err = createData.error ?? "unknown";
        appendLog(`Creating Slack Channel... Failed (${err})`, "error");
        if (err === "invalid_auth") {
          appendLog("Tip: Use the Bot token (xoxb-...) from Slack app → OAuth & Permissions. Add scopes: channels:manage, chat:write, then reinstall to workspace.", "info");
        }
        setPaymentLoading(false);
        return;
      }
      appendLog("Creating Slack Channel... Success", "success");
      const channelId = createData.channel?.id;
      if (!channelId) {
        appendLog("Channel ID missing in response", "error");
        setPaymentLoading(false);
        return;
      }

      appendLog("Sending Welcome Message...", "info");
      const postRes = await fetch("/api/slack/chat.postMessage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: channelId,
          text: SM1_INTRO_MESSAGE,
        }),
      });
      const postData = await postRes.json();
      if (!postData.ok) {
        appendLog(`Sending Welcome Message... Failed (${postData.error ?? "unknown"})`, "error");
        setPaymentLoading(false);
        return;
      }
      appendLog("Sending Welcome Message... Success", "success");

      const userIds = inviteUserIds.trim().replace(/\s+/g, "").split(",").filter(Boolean);
      if (userIds.length > 0) {
        appendLog("Inviting users to channel...", "info");
        const inviteRes = await fetch("/api/slack/conversations.invite", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ channel: channelId, users: userIds.join(",") }),
        });
        const inviteData = await inviteRes.json();
        if (!inviteData.ok) {
          appendLog(`Invite failed (${inviteData.error ?? "unknown"}). Add scope channels:manage or check user IDs.`, "error");
        } else {
          appendLog(`Invited ${userIds.length} user(s) to channel. It should appear in your sidebar.`, "success");
        }
      }

      appendLog(`Ready to create Trello ticket for ${name}`, "success");
    } catch (e) {
      appendLog(`Request failed: ${e instanceof Error ? e.message : String(e)}`, "error");
    }
    setPaymentLoading(false);
  };

  const handleSimulateMeeting = async () => {
    setGeminiLoading(true);
    setRoadmapPreview("");
    setAutomationLog((prev) => [...prev, { text: "Sending transcript to Gemini...", status: "info" }]);

    if (!GEMINI_API_KEY) {
      appendLog("Gemini API key not configured (set VITE_GEMINI_API_KEY in .env.local)", "error");
      logEnvDebug(appendLog);
      setGeminiLoading(false);
      return;
    }

    const transcript = meetingTranscript.trim() || DUMMY_MEETING_TRANSCRIPT;
    const prompt = `Summarize this transcript into 3 content pillars for a strategy roadmap. Be concise and use bullet points.\n\nTranscript:\n${transcript}`;
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        appendLog(`Gemini request failed: ${data?.error?.message ?? res.statusText}`, "error");
        setGeminiLoading(false);
        return;
      }
      const text =
        data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
        "No summary generated.";
      setRoadmapPreview(text);
      appendLog("Gemini response received. Roadmap preview updated.", "success");
    } catch (e) {
      appendLog(`Gemini request failed: ${e instanceof Error ? e.message : String(e)}`, "error");
    }
    setGeminiLoading(false);
  };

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

  // Logic/Nodes remain identical as per your code...
  const stage0Nodes: FlowNode[] = [
    { id: "lead-capture", label: "Lead Capture", lane: 1, type: "start", stage: 0, description: "Website form or manual entry" },
    { id: "crm-store", label: "Store in CRM", lane: 4, type: "process", automated: true, stage: 0, description: "Auto-save to database", module: "Lead Management System" },
    { id: "proposal-gen", label: "Generate Proposal", lane: 1, type: "process", automated: true, stage: 0, person: "System", description: "Based on package selected" },
    { id: "deal-decision", label: "Deal Status?", lane: 1, type: "decision", stage: 0 },
    { id: "deal-won", label: "Move to Onboarding", lane: 1, type: "process", stage: 0, description: "Trigger Stage 1" },
    { id: "deal-lost", label: "Archive Lead", lane: 1, type: "alert", stage: 0 },
  ];

  const stage1Nodes: FlowNode[] = [
    { id: "onboard-form", label: "Onboarding Form", lane: 1, type: "process", stage: 1, description: "Client fills details" },
    { id: "auto-invoice", label: "Auto-Generate Invoice", lane: 4, type: "process", automated: true, stage: 1, description: "Invoice with package details", module: "Recurring Billing Engine" },
    { id: "payment-options", label: "Payment Gateway", lane: 1, type: "process", stage: 1, description: "Razorpay/Stripe integration" },
    { id: "payment-decision", label: "Payment Received?", lane: 1, type: "decision", stage: 1 },
    { id: "payment-reminder", label: "Send Reminder", lane: 4, type: "alert", automated: true, stage: 1, description: "Auto-reminder every 24hrs" },
    { id: "payment-block", label: "PROCESS BLOCKED", lane: 1, type: "alert", stage: 1, description: "No payment → No work" },
    { id: "payment-success", label: "Payment Cleared", lane: 1, type: "process", stage: 1 },
    { id: "setup-recurring", label: "Setup Recurring Billing", lane: 4, type: "process", automated: true, stage: 1, description: "Monthly auto-invoice", module: "Recurring Billing Engine" },
  ];

  const recurringBillingNodes: FlowNode[] = [
    { id: "monthly-trigger", label: "Monthly Trigger", lane: 4, type: "start", stage: 1, automated: true, description: "Anchor-dated to Client Go-Live Date" },
    { id: "auto-invoice-monthly", label: "Generate Invoice", lane: 4, type: "process", automated: true, stage: 1, module: "Recurring Billing Engine" },
    { id: "auto-payment", label: "Auto-Payment Attempt", lane: 4, type: "process", automated: true, stage: 1 },
    { id: "payment-status-decision", label: "Payment Success?", lane: 1, type: "decision", stage: 1 },
    { id: "payment-failed", label: "Failed Payment Flow", lane: 1, type: "alert", stage: 1 },
    { id: "grace-period", label: "3-Day Grace Period", lane: 1, type: "process", stage: 1 },
    { id: "pause-production", label: "PAUSE PRODUCTION", lane: 3, type: "alert", stage: 1, description: "No payment → Work stops" },
  ];

  const stage2Nodes: FlowNode[] = [
    { id: "auto-whatsapp", label: "SM-1: Create WhatsApp Group", lane: 4, type: "process", automated: true, stage: 2, description: "OpenClaw automation", module: "Task Management Engine" },
    { id: "auto-drive", label: "SM-2: Create Drive Folder", lane: 4, type: "process", automated: true, stage: 2, module: "Task Management Engine" },
    { id: "add-dashboard", label: "SM-11: Add to Dashboard", lane: 4, type: "process", automated: true, stage: 2, person: "System", module: "Task Management Engine" },
    { id: "assign-pm", label: "SM-3: Assign PM", lane: 2, type: "process", automated: true, stage: 2, person: "System", description: "Based on availability" },
    { id: "schedule-meeting", label: "SM-4: Schedule Strategy Call", lane: 2, type: "process", stage: 2, person: "Urvashi", role: "Scheduler" },
    { id: "present-strategy", label: "SM-5: Present Strategy", lane: 2, type: "process", stage: 2, person: "PM", role: "Project Manager", description: "Content roadmap & goals" },
    { id: "strategy-approval", label: "Strategy Approved?", lane: 2, type: "decision", stage: 2 },
    { id: "revise-strategy", label: "Revise Strategy", lane: 2, type: "process", stage: 2, person: "PM" },
    { id: "parallel-start", label: "Parallel Tasks Start", lane: 2, type: "process", stage: 2 },
    { id: "sm-7-optimize", label: "SM-7: Account Optimization", lane: 2, type: "process", stage: 2, person: "PM", role: "Project Manager" },
    { id: "sm-8-budget", label: "SM-8: Ads Budget Setup", lane: 3, type: "process", stage: 2, person: "Ads Manager", role: "Ads Manager" },
    { id: "sm-10-influencer", label: "SM-10: Influencer List", lane: 3, type: "process", stage: 2, person: "Anushka", role: "Influencer Manager" },
    { id: "setup-complete", label: "Client Setup Complete", lane: 2, type: "process", stage: 2 },
  ];

  const stage3Nodes: FlowNode[] = [
    { id: "loop-start", label: "Monthly Cycle Start", lane: 2, type: "start", stage: 3, description: "Triggered monthly" },
    { id: "pms-1-calendar", label: "PMS-1: Create Calendar", lane: 2, type: "process", stage: 3, person: "PM", role: "Project Manager", description: "Content calendar for month" },
    { id: "calendar-approval", label: "Calendar Approved?", lane: 2, type: "decision", stage: 3 },
    { id: "revise-calendar", label: "Revise Calendar", lane: 2, type: "process", stage: 3, person: "PM" },
    { id: "pms-2-booking", label: "PMS-2: Check Availability", lane: 4, type: "process", automated: true, stage: 3, description: "Query booking form", module: "Task Management Engine" },
    { id: "pms-3-schedule", label: "PMS-3: Schedule Shoot", lane: 2, type: "process", stage: 3, person: "PM" },
    { id: "pms-4-shoot", label: "PMS-4: Execute Shoot", lane: 3, type: "process", stage: 3, person: "Videographer", role: "Videographer" },
    { id: "pms-5-upload", label: "PMS-5: Upload Raw Data", lane: 3, type: "process", stage: 3, person: "Videographer", description: "To shared drive" },
    { id: "auto-tasks", label: "Auto-Create Tasks", lane: 4, type: "process", automated: true, stage: 3, description: "Editor + Designer tasks", module: "Task Management Engine" },
    { id: "ai-decision", label: "Editing Method?", lane: 3, type: "decision", stage: 3 },
    { id: "ai-edit", label: "PMS-6A: AI Editing", lane: 4, type: "process", automated: true, stage: 3, description: "AI-powered editing" },
    { id: "human-edit", label: "PMS-6B: Human Editor", lane: 3, type: "process", stage: 3, person: "Editor", role: "Editor" },
    { id: "pms-7-design", label: "PMS-7: Grid Design", lane: 3, type: "process", stage: 3, person: "Designer", role: "Designer", description: "Parallel to editing" },
    { id: "pms-8-draft", label: "PMS-8: Compile Draft", lane: 2, type: "process", stage: 3, person: "PM" },
    { id: "pms-9-share", label: "PMS-9: Share with Client", lane: 2, type: "process", stage: 3, person: "PM", description: "Via client portal" },
    { id: "draft-approval", label: "Draft Approved?", lane: 2, type: "decision", stage: 3 },
    { id: "change-count", label: "Change Count", lane: 2, type: "decision", stage: 3, description: "Changes > 2?" },
    { id: "revision-limit-flag", label: "Revision Limit Flag", lane: 1, type: "alert", stage: 3, description: "System Flag: 3+ revisions detected. PM/Sid to review for manual billing at month-end" },
    { id: "make-changes", label: "Apply Changes", lane: 3, type: "process", stage: 3, person: "Editor/Designer" },
    { id: "pms-11-final", label: "PMS-11: Final Approval", lane: 2, type: "process", stage: 3, person: "PM" },
    { id: "pms-12-schedule", label: "PMS-12: Schedule Posts", lane: 3, type: "process", stage: 3, person: "SMM", role: "Social Media Manager", description: "All platforms" },
    { id: "update-score", label: "Update Performance", lane: 4, type: "process", automated: true, stage: 3, module: "Performance Scoring System" },
    { id: "loop-restart", label: "Restart Loop", lane: 2, type: "process", stage: 3, description: "Next month cycle" },
  ];

  const systemModules = [
    { id: "lead-mgmt", name: "Lead Management System", icon: UserPlus, color: "bg-blue-500", features: ["Lead capture", "CRM integration", "Proposal generation", "Deal pipeline"] },
    { id: "billing-engine", name: "Recurring Billing Engine", icon: CreditCard, color: "bg-green-500", features: ["Auto-invoice generation", "Payment gateway", "Subscription management", "Failed payment handling"] },
    { id: "task-engine", name: "Task Management Engine", icon: ListChecks, color: "bg-purple-500", features: ["Auto-task creation", "Role-based assignment", "Deadline tracking", "Status updates"] },
    { id: "client-portal", name: "Client Portal", icon: Globe, color: "bg-orange-500", features: ["Invoice access", "Calendar view", "Draft approvals", "Feedback submission"] },
    { id: "performance", name: "Performance Scoring System", icon: Award, color: "bg-pink-500", features: ["Team metrics", "Client satisfaction", "Delivery times", "Quality scores"] },
    { id: "automation", name: "OpenClaw Automation", icon: Zap, color: "bg-yellow-500", features: ["WhatsApp integration", "Drive automation", "Email triggers", "Workflow automation"] },
  ];

  const roles = [
    { name: "Project Manager", icon: Briefcase, tasks: ["Strategy", "Calendar", "Client communication", "Approvals"], color: "text-purple-600" },
    { name: "Videographer", icon: Video, tasks: ["Shoot execution", "Raw data upload", "Equipment management"], color: "text-orange-600" },
    { name: "Editor", icon: Video, tasks: ["Video editing", "Sound mixing", "Transitions"], color: "text-red-600" },
    { name: "Designer", icon: ImageIcon, tasks: ["Grid design", "Graphics", "Brand consistency"], color: "text-pink-600" },
    { name: "Ads Manager", icon: Target, tasks: ["Budget planning", "Campaign setup", "Ad optimization"], color: "text-blue-600" },
    { name: "Influencer Manager", icon: Users, tasks: ["Influencer research", "Collaboration setup", "List curation"], color: "text-green-600" },
    { name: "Accountant", icon: DollarSign, tasks: ["Invoice generation", "Payment tracking", "Financial reports"], color: "text-emerald-600" },
  ];

  const businessRules = [
    { rule: "No Payment → No Work", icon: XCircle, color: "text-red-600", description: "Strict gate: Work cannot start without payment clearance" },
    { rule: "Max 2 Change Rounds", icon: RefreshCw, color: "text-yellow-600", description: "3+ revisions: soft flag for PM/Sid to review for manual billing at month-end" },
    { rule: "Monthly Recurring Billing", icon: Calendar, color: "text-blue-600", description: "Recurring invoice anchor-dated to client go-live date (e.g. 8th of month)" },
    { rule: "Failed Payment = Pause", icon: PauseCircle, color: "text-orange-600", description: "3-day grace period, then production pauses" },
    { rule: "Capacity: 130 Clients", icon: Target, color: "text-purple-600", description: "Platform optimized to handle 130 concurrent clients" },
    { rule: "Auto-Task Assignment", icon: ListChecks, color: "text-green-600", description: "Tasks assigned based on role availability and workload" },
  ];

  const renderStageFlow = (
    stageNumber: number,
    title: string,
    nodes: FlowNode[],
    color: string,
  ) => {
    return (
      <div className="mb-12">
        <div className="flex flex-col md:flex-row md:items-center gap-3 mb-6 px-4 md:px-0">
          <div
            className={`${color} text-white px-4 py-2 md:px-6 md:py-3 rounded-lg font-bold text-sm md:text-lg shadow-lg w-fit`}
          >
            Stage {stageNumber}
          </div>
          <h2 className="text-xl md:text-3xl font-bold text-gray-900 leading-tight">
            {title}
          </h2>
        </div>

        {/* MOBILE OPTIMIZATION: Overflow handling */}
        <div className="overflow-x-auto pb-6 scrollbar-thin scrollbar-thumb-gray-300">
          <div className="grid grid-cols-4 gap-4 min-w-[1000px] px-4 md:px-0">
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
                      <div className="font-bold text-gray-900 text-sm">
                        {lane.name}
                      </div>
                    </div>
                    <div className="text-[10px] md:text-xs text-gray-600">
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
              ? "clip-diamond p-4 md:p-6 flex items-center justify-center text-center"
              : "rounded-lg p-3 md:p-4"
          } border-2 ${borderColor} ${bgColor} shadow-md hover:shadow-xl transition-all duration-200 min-h-[90px] md:min-h-[100px] flex flex-col justify-center`}
        >
          <div className="flex items-start justify-between gap-1 mb-2">
            <div
              className={`font-semibold text-[11px] md:text-sm ${textColor} leading-tight`}
            >
              {node.label}
            </div>
            {node.automated && (
              <Badge
                variant="secondary"
                className="bg-blue-600 text-white text-[8px] md:text-xs flex-shrink-0 px-1"
              >
                <Bot className="w-2 h-2 md:w-3 md:h-3 mr-0.5 md:mr-1" />
                Auto
              </Badge>
            )}
            {isAlert && (
              node.id === "revision-limit-flag" ? (
                <Flag className="w-3 h-3 md:w-5 md:h-5 text-red-600 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-3 h-3 md:w-5 md:h-5 text-red-600 flex-shrink-0" />
              )
            )}
            {isStart && (
              <Zap className="w-3 h-3 md:w-5 md:h-5 text-green-600 flex-shrink-0" />
            )}
          </div>

          {node.person && (
            <div className="text-[9px] md:text-xs text-gray-700 mb-1 font-medium">
              <User className="w-2 h-2 md:w-3 md:h-3 inline mr-1" />
              {node.person}
            </div>
          )}

          {node.role && (
            <Badge
              variant="outline"
              className="text-[8px] md:text-xs mb-2 w-fit px-1"
            >
              {node.role}
            </Badge>
          )}

          {node.description && (
            <div className="text-[8px] md:text-xs text-gray-600 mt-2 italic border-t border-gray-200 pt-2 line-clamp-2 md:line-clamp-none">
              {node.description}
            </div>
          )}

          {node.module && (
            <div className="text-[8px] md:text-xs text-blue-700 mt-2 font-semibold">
              <Database className="w-2 h-2 md:w-3 md:h-3 inline mr-1" />
              {node.module}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderDashboard = (
    type: "admin" | "pm" | "team" | "client",
  ) => {
    // Dashboards config remains identical...
    const dashboards = {
      admin: {
        title: "Admin Dashboard",
        subtitle: "Complete platform overview",
        icon: BarChart3,
        metrics: [
          { label: "Total Clients", value: "87", trend: "+22", color: "bg-blue-500" },
          { label: "Active Projects", value: "124", trend: "+15", color: "bg-purple-500" },
          { label: "Monthly Revenue", value: "₹42.5L", trend: "+18%", color: "bg-green-500" },
          { label: "Payment Failures", value: "3", trend: "-2", color: "bg-red-500" },
          { label: "Team Performance", value: "94.2%", trend: "+3.1%", color: "bg-orange-500" },
          { label: "Automation Rate", value: "76%", trend: "+12%", color: "bg-teal-500" },
          { label: "Next Invoice", value: "Go-Live day of month", trend: "Per client", color: "bg-indigo-500" },
        ],
        sections: [
          { title: "Revenue Breakdown", items: ["Onboarding fees: ₹8.2L", "Monthly subscriptions: ₹28.5L", "Additional services: ₹5.8L"] },
          { title: "Payment Issues", items: ["3 failed auto-payments (grace period active)", "2 pending manual approvals", "1 disputed invoice"] },
          { title: "Team Utilization", items: ["PMs: 85% capacity", "Editors: 92% capacity", "Designers: 78% capacity"] },
        ],
      },
      pm: {
        title: "PM Dashboard",
        subtitle: "Client & project management",
        icon: Briefcase,
        metrics: [
          { label: "Assigned Clients", value: "12", trend: "+2", color: "bg-purple-500" },
          { label: "Active Tasks", value: "28", trend: "+5", color: "bg-blue-500" },
          { label: "Pending Approvals", value: "7", trend: "-3", color: "bg-yellow-500" },
          { label: "Upcoming Shoots", value: "5", trend: "+1", color: "bg-orange-500" },
          { label: "Strategy Sessions", value: "3", trend: "+1", color: "bg-green-500" },
          { label: "Performance Score", value: "96%", trend: "+2%", color: "bg-teal-500" },
        ],
        sections: [
          { title: "Today's Priorities", items: ["Client A: Calendar approval due", "Client B: Strategy presentation", "Client C: Final review"] },
          { title: "Approval Queue", items: ["Client D: Draft (2 days)", "Client E: Budget needed", "Client F: Revisions"] },
          { title: "This Week", items: ["Mon: 2 shoots", "Wed: 3 strategy", "Fri: 4 approvals"] },
        ],
      },
      team: {
        title: "Team Dashboard",
        subtitle: "Tasks & deliverables",
        icon: ListChecks,
        metrics: [
          { label: "My Tasks", value: "9", trend: "+2", color: "bg-blue-500" },
          { label: "In Progress", value: "3", trend: "0", color: "bg-yellow-500" },
          { label: "Due Today", value: "2", trend: "-1", color: "bg-red-500" },
          { label: "Completed (Week)", value: "14", trend: "+3", color: "bg-green-500" },
          { label: "Avg. Quality", value: "4.7/5", trend: "+0.2", color: "bg-purple-500" },
          { label: "On-time", value: "92%", trend: "+5%", color: "bg-teal-500" },
        ],
        sections: [
          { title: "Active Tasks", items: ["Edit video Client A", "Design grid Client B", "Review footage Client C"] },
          { title: "Upload Required", items: ["Client A: Final video", "Client D: Grid options", "Client E: B-roll"] },
          { title: "Recent Feedback", items: ['Client B: "5/5"', 'PM: "Great turnaround"', 'Client F: "Minor revisions"'] },
        ],
      },
      client: {
        title: "Client Dashboard",
        subtitle: "Project status & approvals",
        icon: Globe,
        metrics: [
          { label: "Next Invoice: 8th of month", value: "₹45,000", trend: "Due next cycle", color: "bg-blue-500" },
          { label: "Active Projects", value: "2", trend: "+1", color: "bg-purple-500" },
          { label: "Pending Approvals", value: "1", trend: "0", color: "bg-yellow-500" },
          { label: "Posts This Month", value: "18", trend: "+3", color: "bg-green-500" },
          { label: "Engagement", value: "4.8%", trend: "+0.9%", color: "bg-orange-500" },
          { label: "Reach Growth", value: "+23%", trend: "+5%", color: "bg-teal-500" },
        ],
        sections: [
          { title: "Action Required", items: ["Review Feb Week 3", "Approve March calendar", "Feedback on strategy"] },
          { title: "Upcoming Schedule", items: ["Feb 15: Video shoot", "Feb 20: Strategy call", "Feb 25: Performance report"] },
          { title: "Recent Activity", items: ["Feb 10: 6 posts published", "Feb 8: Calendar approved", "Feb 5: Payment success"] },
        ],
      },
    };

    const dashboard = dashboards[type];
    const Icon = dashboard.icon;

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-3 md:p-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
            <Icon className="w-6 h-6 md:w-8 md:h-8 text-white" />
          </div>
          <div>
            <h2 className="text-xl md:text-3xl font-bold text-gray-900 leading-tight">
              {dashboard.title}
            </h2>
            <p className="text-sm md:text-base text-gray-600">
              {dashboard.subtitle}
            </p>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {dashboard.metrics.map((metric, idx) => (
            <Card
              key={idx}
              className="p-4 md:p-5 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="text-xs md:text-sm text-gray-600">
                  {metric.label}
                </div>
                <div
                  className={`w-2 h-2 rounded-full ${metric.color}`}
                ></div>
              </div>
              <div className="text-2xl md:text-3xl font-bold text-gray-900 mb-1">
                {metric.value}
              </div>
              <div className="text-[10px] md:text-xs text-green-600 font-semibold">
                {metric.trend}
              </div>
            </Card>
          ))}
        </div>

        {/* Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {dashboard.sections.map((section, idx) => (
            <Card key={idx} className="p-4 md:p-5">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <CheckSquare className="w-4 h-4" />
                {section.title}
              </h3>
              <ul className="space-y-2">
                {section.items.map((item, itemIdx) => (
                  <li
                    key={itemIdx}
                    className="text-[11px] md:text-sm text-gray-700 flex items-start gap-2"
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
    <div className="min-h-screen bg-slate-50">
      {/* Header - Optimized for Mobile Padding */}
      <div className="bg-gray-800 text-white p-6 md:p-8 shadow-xl">
        <div className="max-w-[1600px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-5xl font-bold mb-2">
                Sid&Co Flow
              </h1>
              <p className="text-sm md:text-xl text-blue-100">
                Agency Scaling: 65 → 130 Clients
              </p>
            </div>
            <div className="text-left md:text-right">
              <div className="text-xs text-blue-100 mb-1">
                System Status
              </div>
              <Badge className="bg-green-500 text-white text-[10px] md:text-xs">
                <Activity className="w-3 h-3 md:w-4 md:h-4 mr-1" />
                All Operational
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto p-4 md:p-8">
        {/* Platform Overview - Stacking on Mobile */}
        <Card className="mb-8 p-4 md:p-6 bg-white shadow-xl border-2 border-purple-200">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-3">
            <h2 className="text-xl md:text-2xl font-bold text-gray-900">
              <TrendingUp className="inline w-6 h-6 mr-2 text-purple-600" />
              Platform Overview
            </h2>
            <div className="flex flex-wrap gap-2">
              <Badge
                variant="outline"
                className="text-blue-600 border-blue-600 text-[10px]"
              >
                76% Automated
              </Badge>
              <Badge
                variant="outline"
                className="text-green-600 border-green-600 text-[10px]"
              >
                87/130 Clients
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-4 p-4 bg-blue-50/50 rounded-xl border border-blue-100">
              <Clock className="w-8 h-8 text-blue-600" />
              <div>
                <div className="text-[10px] text-gray-600">Avg. Time</div>
                <div className="text-xl font-bold text-blue-900">1.8 days</div>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 bg-purple-50/50 rounded-xl border border-purple-100">
              <TrendingUp className="w-8 h-8 text-purple-600" />
              <div>
                <div className="text-[10px] text-gray-600">Revenue</div>
                <div className="text-xl font-bold text-purple-900">₹42.5L</div>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 bg-green-50/50 rounded-xl border border-green-100">
              <Award className="w-8 h-8 text-green-600" />
              <div>
                <div className="text-[10px] text-gray-600">CSAT</div>
                <div className="text-xl font-bold text-green-900">94.2%</div>
              </div>
            </div>
          </div>
        </Card>

        {/* Navigation Tabs - Swipable on Mobile */}
        <Tabs
          value={activeView}
          onValueChange={setActiveView}
          className="w-full"
        >
          <div className="overflow-x-auto pb-2 scrollbar-hide">
            <TabsList className="flex md:grid w-max md:w-full md:grid-cols-7 mb-8 h-auto p-1 bg-white shadow-lg rounded-xl min-w-full">
              <TabsTrigger
                value="flow"
                className="data-[state=active]:bg-blue-600 data-[state=active]:text-white py-3 px-4 flex-shrink-0"
              >
                Flow
              </TabsTrigger>
              <TabsTrigger
                value="modules"
                className="data-[state=active]:bg-purple-600 data-[state=active]:text-white py-3 px-4 flex-shrink-0"
              >
                Modules
              </TabsTrigger>
              <TabsTrigger
                value="admin"
                className="data-[state=active]:bg-green-600 data-[state=active]:text-white py-3 px-4 flex-shrink-0"
              >
                Admin
              </TabsTrigger>
              <TabsTrigger
                value="pm"
                className="data-[state=active]:bg-orange-600 data-[state=active]:text-white py-3 px-4 flex-shrink-0"
              >
                PM
              </TabsTrigger>
              <TabsTrigger
                value="team"
                className="data-[state=active]:bg-pink-600 data-[state=active]:text-white py-3 px-4 flex-shrink-0"
              >
                Team
              </TabsTrigger>
              <TabsTrigger
                value="client"
                className="data-[state=active]:bg-teal-600 data-[state=active]:text-white py-3 px-4 flex-shrink-0"
              >
                Client
              </TabsTrigger>
              <TabsTrigger
                value="testlab"
                className="data-[state=active]:bg-amber-600 data-[state=active]:text-white py-3 px-4 flex-shrink-0 flex items-center gap-1.5"
              >
                <FlaskConical className="w-4 h-4" />
                Test Lab
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="flow" className="space-y-8">
            {renderStageFlow(0, "Lead Management", stage0Nodes, "bg-blue-600")}
            {renderStageFlow(1, "Financial Gate", stage1Nodes, "bg-green-600")}

            {/* Parallel Process - Scoped Overflow */}
            <div className="mb-12 border-2 md:border-4 border-dashed border-green-300 rounded-xl p-4 md:p-6 bg-green-50/50">
              <div className="flex flex-col md:flex-row md:items-center gap-3 mb-6">
                <div className="bg-green-600 text-white px-4 py-2 rounded-lg font-bold text-xs md:text-lg shadow-lg w-fit">
                  Parallel Process
                </div>
                <h2 className="text-xl md:text-3xl font-bold text-gray-900">
                  Billing Engine
                </h2>
              </div>
              <div className="overflow-x-auto pb-4 scrollbar-thin">
                <div className="grid grid-cols-4 gap-4 min-w-[1000px]">
                  {lanes.map((lane) => {
                    const laneNodes = recurringBillingNodes.filter((n) => n.lane === lane.id);
                    return (
                      <div key={`rec-lane${lane.id}`} className={`border-2 rounded-xl ${lane.color} min-h-[300px] shadow-lg p-4 space-y-4`}>
                        <div className="font-bold text-xs border-b border-gray-300 pb-2">{lane.name}</div>
                        {laneNodes.map((node, idx) => renderNode(node, idx))}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {renderStageFlow(2, "Setup & Strategy", stage2Nodes, "bg-purple-600")}
            {renderStageFlow(3, "Production Loop", stage3Nodes, "bg-orange-600")}

            {/* Critical Rules - Multi-column grid */}
            <Card className="p-4 md:p-8 bg-gradient-to-br from-red-50 to-orange-50 border-2 border-red-200 shadow-xl">
              <h3 className="text-xl md:text-2xl font-bold mb-6 text-gray-900 flex items-center gap-2">
                <AlertTriangle className="w-6 h-6 text-red-600" />
                Critical Business Rules
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {businessRules.map((rule, idx) => {
                  const Icon = rule.icon;
                  return (
                    <div key={idx} className="bg-white p-4 rounded-lg border-2 border-gray-100 shadow-sm">
                      <div className="flex items-center gap-3 mb-2 font-bold text-xs md:text-sm">
                        <Icon className={`w-4 h-4 md:w-5 md:h-5 ${rule.color}`} />
                        {rule.rule}
                      </div>
                      <div className="text-[10px] md:text-xs text-gray-600">{rule.description}</div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </TabsContent>

          {/* Other content - System Modules */}
          <TabsContent value="modules">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {systemModules.map((module, idx) => (
                <Card key={idx} className="p-4 md:p-6 hover:border-blue-300 border-2 transition-all">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`${module.color} p-2 rounded-lg text-white`}><module.icon className="w-5 h-5" /></div>
                    <h3 className="font-bold text-sm md:text-base">{module.name}</h3>
                  </div>
                  <div className="space-y-1.5">
                    {module.features.map((f, i) => (
                      <div key={i} className="flex items-center gap-2 text-[11px] md:text-xs text-gray-700">
                        <CheckCircle className="w-3 h-3 text-green-600" /> {f}
                      </div>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="admin">{renderDashboard("admin")}</TabsContent>
          <TabsContent value="pm">{renderDashboard("pm")}</TabsContent>
          <TabsContent value="team">{renderDashboard("team")}</TabsContent>
          <TabsContent value="client">{renderDashboard("client")}</TabsContent>

          <TabsContent value="testlab" className="space-y-6">
            <Card className="p-4 md:p-6 bg-white shadow-xl border-2 border-amber-200">
              <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                <FlaskConical className="w-6 h-6 text-amber-600" />
                API Integration Test Workspace
              </h2>
              <p className="text-sm text-gray-600 mb-6">
                Simulate client onboarding and meeting summary. Configure VITE_SLACK_BOT_TOKEN and VITE_GEMINI_API_KEY in .env.local.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Dummy Client Name</label>
                    <input
                      type="text"
                      value={dummyClientName}
                      onChange={(e) => setDummyClientName(e.target.value)}
                      placeholder="e.g. TestCorp"
                      className="w-full rounded-lg border-2 border-gray-300 px-4 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Slack User ID(s) to invite (optional)
                    </label>
                    <input
                      type="text"
                      value={inviteUserIds}
                      onChange={(e) => setInviteUserIds(e.target.value)}
                      placeholder="e.g. U01234ABCD or U01AB,U02CD"
                      className="w-full rounded-lg border-2 border-gray-300 px-4 py-2 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                    />
                    <p className="mt-1 text-[10px] text-gray-500">
                      Comma-separated. Find your ID: Slack → Profile → “…” → Copy member ID. Channel will show in your sidebar.
                    </p>
                  </div>
                  <button
                    onClick={handleProcessDummyPayment}
                    disabled={paymentLoading}
                    className="flex items-center gap-2 rounded-lg bg-green-600 text-white px-4 py-2.5 font-semibold hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {paymentLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <DollarSign className="w-4 h-4" />}
                    Process Dummy Payment
                  </button>
                </div>
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">Generate strategy roadmap from the meeting transcript below via Gemini.</p>
                  <button
                    onClick={handleSimulateMeeting}
                    disabled={geminiLoading}
                    className="flex items-center gap-2 rounded-lg bg-purple-600 text-white px-4 py-2.5 font-semibold hover:bg-purple-700 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {geminiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquare className="w-4 h-4" />}
                    Simulate Meeting
                  </button>
                </div>
              </div>

              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Meeting transcript (edit below, then click Simulate Meeting)
                </label>
                <textarea
                  value={meetingTranscript}
                  onChange={(e) => setMeetingTranscript(e.target.value)}
                  placeholder="Paste or edit meeting notes..."
                  rows={8}
                  className="w-full rounded-lg border-2 border-gray-300 px-4 py-3 text-sm focus:border-purple-500 focus:ring-1 focus:ring-purple-500 resize-y min-h-[160px]"
                />
                <button
                  type="button"
                  onClick={() => setMeetingTranscript(DUMMY_MEETING_TRANSCRIPT)}
                  className="mt-2 text-xs text-purple-600 hover:underline"
                >
                  Reset to default dummy transcript
                </button>
              </div>

              {roadmapPreview && (
                <div className="mt-6 p-4 rounded-xl bg-purple-50 border-2 border-purple-200">
                  <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-purple-600" />
                    Roadmap Preview
                  </h3>
                  <div
                    className="text-sm text-gray-800 [&>strong]:font-bold"
                    dangerouslySetInnerHTML={{ __html: renderMarkdownBold(roadmapPreview) }}
                  />
                </div>
              )}

              <div className="mt-6 rounded-xl bg-gray-900 text-gray-100 overflow-hidden border-2 border-gray-700">
                <div className="flex items-center gap-2 px-4 py-2 border-b border-gray-700 bg-gray-800">
                  <Terminal className="w-4 h-4" />
                  <span className="text-xs font-semibold">Automation Log</span>
                </div>
                <div className="p-4 font-mono text-xs max-h-[200px] overflow-y-auto min-h-[80px]">
                  {automationLog.length === 0 ? (
                    <span className="text-gray-500">Log output will appear here...</span>
                  ) : (
                    automationLog.map((entry, i) => (
                      <div
                        key={i}
                        className={
                          entry.status === "success"
                            ? "text-green-400"
                            : entry.status === "error"
                              ? "text-red-400"
                              : "text-gray-300"
                        }
                      >
                        {entry.text}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Mobile-Friendly Legend */}
        <Card className="mt-8 p-4 md:p-8 bg-white shadow-xl border-2 border-gray-200">
          <h3 className="text-lg md:text-xl font-bold mb-6">Legend</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            <div className="space-y-2 text-xs">
              <div className="font-bold mb-2">Node Types</div>
              <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-green-100 border border-green-500"></div> Start</div>
              <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-blue-100 border border-blue-500"></div> Automated</div>
              <div className="flex items-center gap-2"><div className="w-4 h-4 clip-diamond bg-yellow-100 border border-yellow-500"></div> Decision</div>
            </div>
            {/* Add other legend items as needed following this pattern */}
          </div>
        </Card>
      </div>

      <style>
        {`
          .clip-diamond {
            clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);
          }
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
          .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
        `}
      </style>
    </div>
  );
}