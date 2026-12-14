export const email = "hello@atheon.xyz";
const sales = "sales@atheon.xyz";

export const inquiryRoutes = {
  "Clinical evaluation": {
    recipient: sales,
    prompt: "Which model versions or tasks should we compare? What failure would you like to catch before release?",
  },
  "Request a dataset": {
    recipient: sales,
    prompt: "Which patients, records and follow-up period should we include? How many cases do you need?",
  },
  "Hospital partnership": {
    recipient: "partnerships@atheon.xyz",
    prompt: "What kind of institution do you represent? Which records would you like to discuss?",
  },
  "RL environment": {
    recipient: sales,
    prompt: "What can the agent see and do at each step? Which actions should earn a reward?",
  },
  "Customer support": {
    recipient: "support@atheon.xyz",
    prompt: "How can we help with your Atheon project?",
  },
  "General inquiry": {
    recipient: email,
    prompt: "What would you like to discuss?",
  },
};

export type Topic = keyof typeof inquiryRoutes;

export function inquiryMailto(topic: Topic, brief = "") {
  const subject = encodeURIComponent("[Atheon web] " + topic);
  const body = brief.trim() ? "&body=" + encodeURIComponent(brief.trim()) : "";
  return `mailto:${inquiryRoutes[topic].recipient}?subject=${subject}${body}`;
}
