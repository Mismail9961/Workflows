import type { NodeDefinition } from "./node";
import { aiModel } from "./nodes/ai-model";
import { approval } from "./nodes/approval";
import { dataTransform } from "./nodes/data-transform";
import { gmailSend } from "./nodes/gmail-send";
import { httpRequest } from "./nodes/http-request";
import { logicDelay } from "./nodes/logic-delay";
import { logicIf } from "./nodes/logic-if";
import { logicSwitch } from "./nodes/logic-switch";
import { sheetsAppendRow } from "./nodes/sheets-append-row";
import { slackMessage } from "./nodes/slack-message";
import { triggerManual } from "./nodes/trigger-manual";
import { triggerSchedule } from "./nodes/trigger-schedule";
import { triggerWebhook } from "./nodes/trigger-webhook";

/** Every kind of step, in the order the drawer shows them. To add one: write its file, list it here and in 002_catalog.sql. */
export const NODE_DEFINITIONS: NodeDefinition[] = [
  triggerWebhook, triggerSchedule, triggerManual,
  httpRequest, gmailSend, slackMessage, sheetsAppendRow,
  logicIf, logicSwitch, logicDelay, approval,
  dataTransform, aiModel,
];

export const findNode = (type: string, version: number) =>
  NODE_DEFINITIONS.find((n) => n.type === type && n.version === version);
export const isTrigger = (type: string) => type.startsWith("trigger.");
