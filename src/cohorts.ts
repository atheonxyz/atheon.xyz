export const cohorts = [
  {
    id: "image",
    label: "Medical imaging",
    previewLabel: "PA + lateral",
    title: "Chest X-rays with reports",
    description:
      "Pair each exam with its signed radiology report. Request prior studies or follow-up notes to track changes between visits.",
    example: "Two-view chest X-rays with radiology reports",
    detail: {
      primary: "X-rays",
      alternate: "report",
      heading: "Chest · Sample report",
      body: "Frontal and lateral views of the chest. No radiographic evidence of acute injury.",
    },
    fields: [
      "Study & series IDs",
      "View position",
      "Radiology report",
      "Follow-up interval",
    ],
    formats: "DICOM, JSON",
  },
  {
    id: "file",
    label: "Clinical notes",
    title: "Clinical notes across visits",
    description:
      "Link consultations, orders and discharge summaries in the order they occurred. Test whether a model can reconstruct a patient’s history without seeing future events.",
    example: "Visit notes with follow-up",
    detail: {
      primary: "notes",
      alternate: "order",
      heading: "Day 01 · Records request",
      body: "Obtain the prior MRI series and original report from the referring center for comparison with the upcoming study.",
    },
    fields: [
      "Encounter ID",
      "Note type",
      "Relative timestamp",
      "Clinical narrative",
    ],
    formats: "Text, JSON, FHIR",
  },
  {
    id: "signal",
    label: "Biosignals",
    title: "Waveforms with expert reads",
    description:
      "Connect ECG, EEG and other waveform recordings to interpretations and related studies. Specify devices, sampling rates and the time between exams.",
    example: "12-lead ECG with an echo report",
    detail: {
      primary: "traces",
      alternate: "report",
      heading: "Day 03 · Echo report",
      body: "Estimated left ventricular ejection fraction of 60%. No prior echocardiogram available for comparison.",
    },
    fields: [
      "Waveform",
      "Lead configuration",
      "Sampling rate",
      "Interpretation",
    ],
    formats: "WFDB, DICOM, CSV",
  },
  {
    id: "labs",
    label: "Lab results",
    title: "Measurements over time",
    description:
      "Follow changes in laboratory values across visits. Keep units, reference ranges and timing attached to each observation so models can compare results accurately.",
    example: "Serial blood panels and visit notes",
    detail: {
      primary: "results",
      alternate: "visit note",
      heading: "Day 14 · Follow-up",
      body: "Reviewed the repeat blood panel alongside the results from two weeks ago. Both samples were collected before breakfast.",
    },
    fields: [
      "Test name",
      "Value & unit",
      "Reference range",
      "Collection interval",
    ],
    formats: "CSV, JSON, FHIR",
  },
  {
    id: "scope",
    label: "Pathology",
    previewLabel: "H&E stain",
    title: "Slides linked to findings",
    description:
      "Pair whole-slide images with the pathology report for the same specimen. Define the tissue, stain, scanner and review criteria for each case.",
    example: "Whole-slide images with histology reports",
    detail: {
      primary: "slide",
      alternate: "report",
      heading: "Specimen A · Gastric biopsy",
      body: "Sections of gastric mucosa show moderate superficial chronic gastritis.",
    },
    fields: ["Specimen ID", "Tissue site", "Stain type", "Final report"],
    formats: "SVS, TIFF, PDF",
  },
  {
    id: "video",
    label: "Audio & video",
    title: "Recordings with transcripts",
    description:
      "Request consultation audio with consent for your intended use, or procedure videos with timed annotations and operative notes.",
    example: "Consultation audio and speaker turns",
    detail: {
      primary: "audio",
      alternate: "visit note",
      heading: "Visit summary · History",
      body: "The patient reports a previous visit approximately six weeks ago. The exact date is unknown.",
    },
    fields: ["Visit ID", "Language", "Speaker role", "Time range"],
    formats: "WAV, MP4, JSON",
  },
] as const satisfies readonly {
  id: "image" | "file" | "signal" | "labs" | "scope" | "video";
  label: string;
  previewLabel?: string;
  title: string;
  description: string;
  example: string;
  detail: { primary: string; alternate: string; heading: string; body: string };
  fields: readonly string[];
  formats: string;
}[];
export type Cohort = (typeof cohorts)[number];
