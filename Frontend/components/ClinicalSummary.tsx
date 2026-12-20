
"use client";

import {
  UserRound,
  Stethoscope,
  Activity,
  Pill,
  FlaskConical,
  HeartPulse,
  Calendar,
  ClipboardList,
  Brain,
  ShieldCheck,
  Download,
  FileText,
  AlertCircle,
  Layers,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";


/* ---------- TYPES ---------- */

export interface ClinicalSummaryData {
  patient: {
    name: string | null;
    age: string | null;
    gender: string | null;
    patient_id: string | null;
    birth_date: string | null;
    report_date: string | null;
  };

  diagnoses: string[];
  symptoms: string[];

  medications: {
    name: string;
    dosage: string | null;
    dosage_mentions: string[];
    relationship: string;
  }[];

  laboratory_results: {
    test: string;
    value: string | null;
    value_mentions: string[];
    relationship: string;
  }[];

  vital_signs: Record<
    string,
    {
      value: string | null;
      value_mentions: string[];
    }
  >;

  measurements: string[];
  procedures: string[];
  medical_devices: string[];
  specimens: string[];
  observations: string[];
  observation_results: string[];
  encounters: string[];
  dates: string[];

  follow_up: {
    follow_up_date: string | null;
    recommended_procedure: string | null;
  };

  statistics: {
    total_entities: number;
    total_categories: number;
    diagnosis_count: number;
    symptom_count: number;
    medication_count: number;
    laboratory_test_count: number;
    vital_sign_count: number;
    category_breakdown: Record<string, number>;
  };

  metadata: {
    source: string;
    summary_method: string;
    ai_api_required: boolean;
    clinical_validation: boolean;
    entity_count_method: string;
    limitations: string[];
    disclaimer: string;
  };
}


interface ClinicalSummaryProps {
  summary: ClinicalSummaryData;
  filename?: string;
}


/* ---------- HELPERS ---------- */

function formatLabel(value: string) {
  if (value.toLowerCase() === "bmi") {
    return "BMI";
  }

  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );
}


function exportSummary(
  summary: ClinicalSummaryData,
  filename: string
) {
  const baseName = filename
    .replace(/\.[^.]+$/, "")
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "_")
    .slice(0, 150);

  const blob = new Blob(
    [
      JSON.stringify(
        {
          filename,
          summary,
        },
        null,
        2
      ),
    ],
    {
      type: "application/json;charset=utf-8",
    }
  );

  const url = URL.createObjectURL(blob);

  const anchor =
    window.document.createElement("a");

  anchor.href = url;

  anchor.download =
    `${baseName || "clinical"}_summary.json`;

  window.document.body.appendChild(anchor);

  anchor.click();
  anchor.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}


/* ---------- MAIN COMPONENT ---------- */

export default function ClinicalSummary({
  summary,
  filename = "Clinical Document",
}: ClinicalSummaryProps) {

  const {
    patient,
    diagnoses,
    symptoms,
    medications,
    laboratory_results,
    vital_signs,
    follow_up,
    statistics,
    metadata,
  } = summary;

  const patientDetails = [
    patient.age,
    patient.gender,
  ].filter(Boolean).join(" · ");

  const vitalEntries =
    Object.entries(vital_signs || {});

  const additionalCategories = [
    {
      title: "Procedures",
      values: summary.procedures,
    },
    {
      title: "Medical Devices",
      values: summary.medical_devices,
    },
    {
      title: "Specimens",
      values: summary.specimens,
    },
    {
      title: "Observations",
      values: summary.observations,
    },
    {
      title: "Observation Results",
      values: summary.observation_results,
    },
    {
      title: "Encounters",
      values: summary.encounters,
    },
    {
      title: "Measurement Mentions",
      values: summary.measurements,
    },
    {
      title: "Date Mentions",
      values: summary.dates,
    },
  ].filter(
    (category) => category.values?.length > 0
  );


  return (

    <div className="space-y-6">

      {/* SUMMARY HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-teal-50 p-3 dark:bg-teal-950">

            <Brain className="h-6 w-6 text-teal-600 dark:text-teal-400" />

          </div>

          <div>

            <h3 className="text-lg font-bold">
              Intelligent Clinical Summary
            </h3>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Automatically organized clinical information
            </p>

          </div>

        </div>

        <Button
          variant="outline"
          onClick={() =>
            exportSummary(summary, filename)
          }
          className="rounded-xl"
        >

          <Download className="mr-2 h-4 w-4" />

          Export Summary

        </Button>

      </div>


      {/* PATIENT INFORMATION */}

      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-teal-950 to-teal-700 p-6 text-white">

        <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full border border-white/10" />

        <div className="relative flex flex-wrap items-center gap-5">

          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/10">

            <UserRound className="h-10 w-10 text-teal-200" />

          </div>

          <div className="min-w-0 flex-1">

            <p className="text-xs font-medium uppercase tracking-wider text-teal-200">
              Patient Information
            </p>

            <h3 className="mt-2 break-words text-2xl font-bold">

              {patient.name ||
                "Patient name not identified"}

            </h3>

            <p className="mt-1 text-sm text-teal-100/80">

              {patientDetails ||
                "Age and gender not identified"}

            </p>

            {patient.patient_id && (

              <p className="mt-2 break-all text-xs text-teal-100/70">
                Patient ID: {patient.patient_id}
              </p>

            )}

          </div>

        </div>

        <div className="relative mt-6 grid gap-3 sm:grid-cols-2">

          <div className="rounded-xl bg-white/10 p-4">

            <p className="text-xs text-teal-200">
              Report Date
            </p>

            <p className="mt-1 text-sm font-semibold">

              {patient.report_date ||
                "Not identified"}

            </p>

          </div>

          <div className="rounded-xl bg-white/10 p-4">

            <p className="text-xs text-teal-200">
              Date of Birth
            </p>

            <p className="mt-1 text-sm font-semibold">

              {patient.birth_date ||
                "Not identified"}

            </p>

          </div>

        </div>

      </section>


      {/* CLINICAL STATISTICS */}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

        <SummaryStat
          icon={Stethoscope}
          label="Diagnosis Mentions"
          value={statistics.diagnosis_count}
          color="red"
        />

        <SummaryStat
          icon={Activity}
          label="Symptom Mentions"
          value={statistics.symptom_count}
          color="orange"
        />

        <SummaryStat
          icon={Pill}
          label="Medications"
          value={statistics.medication_count}
          color="teal"
        />

        <SummaryStat
          icon={FlaskConical}
          label="Laboratory Tests"
          value={statistics.laboratory_test_count}
          color="blue"
        />

      </div>


      {/* DIAGNOSES AND SYMPTOMS */}

      <div className="grid gap-4 md:grid-cols-2">

        <SummarySection
          title="Diagnosis Mentions"
          icon={Stethoscope}
          color="red"
        >

          <EntityList
            values={diagnoses}
            emptyMessage="No diagnoses identified."
          />

        </SummarySection>

        <SummarySection
          title="Symptom Mentions"
          icon={Activity}
          color="orange"
        >

          <EntityList
            values={symptoms}
            emptyMessage="No symptoms identified."
          />

        </SummarySection>

      </div>


      {/* VITAL SIGNS */}

      <SummarySection
        title="Reported Vital Signs"
        icon={HeartPulse}
        color="teal"
      >

        {vitalEntries.length > 0 ? (

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

            {vitalEntries.map(([key, item]) => (

              <div
                key={key}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950"
              >

                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">

                  {formatLabel(key)}

                </p>

                {item.value ? (

                  <p className="mt-2 break-words text-xl font-bold text-teal-600 dark:text-teal-400">

                    {item.value}

                  </p>

                ) : (

                  <div className="mt-2 space-y-1">

                    <p className="text-xs text-slate-500">
                      Multiple recorded values
                    </p>

                    {item.value_mentions.map(
                      (value, index) => (

                        <p
                          key={`${value}-${index}`}
                          className="break-words text-sm font-semibold"
                        >
                          {value}
                        </p>

                      )
                    )}

                  </div>

                )}

              </div>

            ))}

          </div>

        ) : (

          <EmptyMessage text="No explicit vital-sign values identified." />

        )}

      </SummarySection>


      {/* MEDICATIONS */}

      <SummarySection
        title="Medication Mentions"
        icon={Pill}
        color="teal"
      >

        {medications.length > 0 ? (

          <div className="space-y-3">

            {medications.map((medication, index) => (

              <div
                key={`${medication.name}-${index}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950"
              >

                <div className="flex min-w-0 items-center gap-3">

                  <div className="rounded-lg bg-teal-100 p-2.5 dark:bg-teal-950">

                    <Pill className="h-5 w-5 text-teal-600 dark:text-teal-400" />

                  </div>

                  <div className="min-w-0">

                    <p className="break-words text-sm font-semibold">

                      {medication.name}

                    </p>

                    <p className="mt-1 text-xs text-slate-500">

                      {medication.relationship ===
                      "explicit_text_match"
                        ? "Dosage mentioned in text"
                        : "Dosage relationship not established"}

                    </p>

                  </div>

                </div>

                <div className="max-w-full text-right">

                  {medication.dosage ? (

                    <span className="inline-flex rounded-lg bg-teal-100 px-3 py-2 text-sm font-semibold text-teal-700 dark:bg-teal-950 dark:text-teal-400">

                      {medication.dosage}

                    </span>

                  ) : medication.dosage_mentions.length > 0 ? (

                    <div className="space-y-1">

                      <p className="text-xs text-slate-500">
                        Multiple dosage mentions
                      </p>

                      {medication.dosage_mentions.map(
                        (value, index) => (

                          <p
                            key={`${value}-${index}`}
                            className="text-sm font-semibold"
                          >
                            {value}
                          </p>

                        )
                      )}

                    </div>

                  ) : (

                    <span className="text-xs text-slate-500">
                      Not identified
                    </span>

                  )}

                </div>

              </div>

            ))}

          </div>

        ) : (

          <EmptyMessage text="No medication mentions identified." />

        )}

      </SummarySection>


      {/* LABORATORY RESULTS */}

      <SummarySection
        title="Laboratory Results"
        icon={FlaskConical}
        color="blue"
      >

        {laboratory_results.length > 0 ? (

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">

            <table className="w-full min-w-[360px] text-sm">

              <thead className="bg-slate-50 text-slate-500 dark:bg-slate-950">

                <tr>

                  <th className="px-4 py-3 text-left font-medium">
                    Laboratory Test
                  </th>

                  <th className="px-4 py-3 text-left font-medium">
                    Reported Value
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">

                {laboratory_results.map((result, index) => (

                  <tr
                    key={`${result.test}-${index}`}
                    className="hover:bg-slate-50 dark:hover:bg-slate-950/50"
                  >

                    <td className="px-4 py-4 font-medium">

                      {result.test}

                    </td>

                    <td className="px-4 py-4">

                      {result.value ? (

                        <span className="font-semibold text-blue-600 dark:text-blue-400">

                          {result.value}

                        </span>

                      ) : result.value_mentions.length > 0 ? (

                        <div className="space-y-1">

                          <p className="text-xs text-slate-500">
                            Multiple values
                          </p>

                          {result.value_mentions.map(
                            (value, index) => (

                              <p
                                key={`${value}-${index}`}
                                className="font-medium"
                              >
                                {value}
                              </p>

                            )
                          )}

                        </div>

                      ) : (

                        <span className="text-xs text-slate-500">
                          Value not identified
                        </span>

                      )}

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        ) : (

          <EmptyMessage text="No laboratory tests identified." />

        )}

      </SummarySection>


      {/* FOLLOW-UP INFORMATION */}

      <SummarySection
        title="Follow-up Information"
        icon={Calendar}
        color="purple"
      >

        <div className="grid gap-3 sm:grid-cols-2">

          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950">

            <Calendar className="h-5 w-5 text-violet-600 dark:text-violet-400" />

            <p className="mt-3 text-xs text-slate-500">
              Follow-up Date
            </p>

            <p className="mt-1 break-words text-sm font-semibold">

              {follow_up.follow_up_date ||
                "Not explicitly identified"}

            </p>

          </div>

          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950">

            <ClipboardList className="h-5 w-5 text-violet-600 dark:text-violet-400" />

            <p className="mt-3 text-xs text-slate-500">
              Recommended Procedure in Report
            </p>

            <p className="mt-1 break-words text-sm font-semibold">

              {follow_up.recommended_procedure ||
                "Not explicitly identified"}

            </p>

          </div>

        </div>

      </SummarySection>


      {/* ADDITIONAL CLINICAL INFORMATION */}

      {additionalCategories.length > 0 && (

        <SummarySection
          title="Additional Clinical Information"
          icon={Layers}
          color="blue"
        >

          <div className="grid gap-4 sm:grid-cols-2">

            {additionalCategories.map((category) => (

              <details
                key={category.title}
                className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
              >

                <summary className="cursor-pointer text-sm font-semibold">

                  {category.title} ({category.values.length})

                </summary>

                <div className="mt-3 max-h-60 overflow-y-auto">

                  <EntityList
                    values={category.values}
                    emptyMessage="No information identified."
                  />

                </div>

              </details>

            ))}

          </div>

        </SummarySection>

      )}


      {/* EXTRACTION STATISTICS */}

      <SummarySection
        title="Summary Statistics"
        icon={FileText}
        color="teal"
      >

        <div className="grid grid-cols-2 gap-3">

          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950">

            <p className="text-xs text-slate-500">
              Unique Entity Mentions
            </p>

            <p className="mt-2 text-2xl font-bold">

              {statistics.total_entities}

            </p>

          </div>

          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950">

            <p className="text-xs text-slate-500">
              Entity Categories
            </p>

            <p className="mt-2 text-2xl font-bold">

              {statistics.total_categories}

            </p>

          </div>

        </div>

        <div className="mt-5 space-y-3">

          {Object.entries(
            statistics.category_breakdown
          ).sort(
            (a, b) => b[1] - a[1]
          ).map(([label, count]) => {

            const percentage =
              statistics.total_entities > 0
                ? (
                    count /
                    statistics.total_entities
                  ) * 100
                : 0;

            return (

              <div key={label}>

                <div className="mb-1.5 flex justify-between gap-3 text-xs">

                  <span className="font-medium">

                    {formatLabel(label.toLowerCase())}

                  </span>

                  <span className="text-slate-500">

                    {count} · {percentage.toFixed(1)}%

                  </span>

                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">

                  <div
                    className="h-full rounded-full bg-gradient-to-r from-teal-600 to-cyan-400 transition-all duration-700"
                    style={{
                      width: `${Math.min(100, percentage)}%`,
                    }}
                  />

                </div>

              </div>

            );

          })}

        </div>

      </SummarySection>


      {/* LIMITATIONS */}

      <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5 dark:border-amber-900 dark:bg-amber-950/20">

        <div className="flex items-start gap-3">

          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />

          <div className="min-w-0 flex-1">

            <h4 className="text-sm font-semibold text-amber-800 dark:text-amber-300">
              Clinical Verification Required
            </h4>

            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">

              {metadata.disclaimer}

            </p>

            <details className="mt-3">

              <summary className="cursor-pointer text-xs font-semibold text-amber-700 dark:text-amber-400">
                View extraction limitations
              </summary>

              <ul className="mt-3 list-disc space-y-2 pl-4 text-xs leading-relaxed text-slate-600 dark:text-slate-400">

                {metadata.limitations.map(
                  (limitation, index) => (

                    <li key={index}>

                      {limitation}

                    </li>

                  )
                )}

              </ul>

            </details>

          </div>

        </div>

      </div>


      {/* FOOTER */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-800">

        <span className="inline-flex items-center gap-2">

          <ShieldCheck className="h-4 w-4 text-teal-600" />

          Rule-based clinical summary

        </span>

        <span>
          No external AI API required
        </span>

      </div>

    </div>

  );

}


/* ---------- COLORS ---------- */

const colorStyles: Record<string, string> = {

  red:
    "bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400",

  orange:
    "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400",

  teal:
    "bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400",

  blue:
    "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400",

  purple:
    "bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-400",

};


/* ---------- STAT CARD ---------- */

function SummaryStat({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  color: string;
}) {

  return (

    <div className="rounded-2xl border border-slate-200 bg-white p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">

      <div className={`inline-flex rounded-xl p-3 ${colorStyles[color]}`}>

        <Icon className="h-5 w-5" />

      </div>

      <p className="mt-4 text-3xl font-bold">

        {value}

      </p>

      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">

        {label}

      </p>

    </div>

  );

}


/* ---------- SUMMARY SECTION ---------- */

function SummarySection({
  title,
  icon: Icon,
  color,
  children,
}: {
  title: string;
  icon: LucideIcon;
  color: string;
  children: React.ReactNode;
}) {

  return (

    <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">

      <div className="mb-5 flex items-center gap-3">

        <div className={`rounded-xl p-2.5 ${colorStyles[color]}`}>

          <Icon className="h-5 w-5" />

        </div>

        <h4 className="text-sm font-semibold">

          {title}

        </h4>

      </div>

      {children}

    </section>

  );

}


/* ---------- ENTITY LIST ---------- */

function EntityList({
  values,
  emptyMessage,
}: {
  values: string[];
  emptyMessage: string;
}) {

  if (!values?.length) {

    return <EmptyMessage text={emptyMessage} />;

  }

  return (

    <div className="space-y-2">

      {values.map((value, index) => (

        <div
          key={`${value}-${index}`}
          className="flex items-start gap-3 rounded-lg bg-slate-50 px-3 py-3 dark:bg-slate-950"
        >

          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-teal-500" />

          <p className="min-w-0 break-words text-sm">

            {value}

          </p>

        </div>

      ))}

    </div>

  );

}


/* ---------- EMPTY STATE ---------- */

function EmptyMessage({
  text,
}: {
  text: string;
}) {

  return (

    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-5 text-center dark:border-slate-800 dark:bg-slate-950/50">

      <p className="text-xs text-slate-500 dark:text-slate-400">

        {text}

      </p>

    </div>

  );

}
