import { useState } from "react";
import FileDropzone from "./FileDropzone";
import ValidationErrorList from "./ValidationErrorList";
import UploadSummaryCard from "./UploadSummaryCard";
import { userUploadService } from "../services/userUploadService";
import api from "../../../services/api";
import {
  Info,
  Code,
  FileSpreadsheet,
  Check,
  RefreshCw,
  Layers,
  Download,
} from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import { mockInstitutionTemplate } from "../mock/mockInstitutionData";

export default function DataUploadSection() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isValidated, setIsValidated] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isImporting, setIsImporting] = useState(false);

  const [parsedData, setParsedData] = useState([]);
  const [uploadErrors, setUploadErrors] = useState([]);
  const [uploadSummary, setUploadSummary] = useState(null);

  const handleFileSelected = (file) => {
    setSelectedFile(file);
    setIsValidated(false);
    setUploadErrors([]);
    setUploadSummary(null);
    setParsedData([]);
    setUploadProgress(0);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setIsValidated(false);
    setUploadErrors([]);
    setUploadSummary(null);
    setParsedData([]);
    setUploadProgress(0);
  };

  const handleValidate = async () => {
    if (!selectedFile) return;

    setLoading(true);
    setUploadErrors([]);
    setUploadSummary(null);
    setIsValidated(false);

    try {
      // Simulate a premium validation analysis pause
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Fetch existing DB users to run duplicate checks against live DB
      let existingDbUsers = [];
      try {
        const res = await api.get('/admin/active-users?limit=10000');
        existingDbUsers = res.data?.users || [];
      } catch (err) {
        console.error("Failed to load active users for verification:", err);
      }

      // Parse the file data
      const rawData = await userUploadService.parseFile(selectedFile);

      // Perform verification validations
      const { errors, validRows } = userUploadService.validateData(rawData, existingDbUsers);

      setParsedData(validRows);
      setUploadErrors(errors);
      setIsValidated(true);

      if (errors.length > 0) {
        toast.error(`File validation failed with ${errors.length} errors.`);
      } else {
        toast.success(
          `Success! All ${validRows.length} rows verified and ready to import.`,
        );
      }
    } catch (err) {
      toast.error(err.message || "Failed to validate file.");
      setUploadErrors([
        { row: "File", error: err.message || "File parsing error" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    if (parsedData.length === 0) return;

    setIsImporting(true);
    setUploadProgress(0);

    // Smooth simulation animation
    const duration = 1200; // 1.2 seconds
    const steps = 20;
    const delay = duration / steps;

    for (let i = 1; i <= steps; i++) {
      await new Promise((resolve) => setTimeout(resolve, delay));
      setUploadProgress(Math.floor((i / steps) * 100));
    }

    try {
      // Save the verified users database-wide
      userUploadService.saveUsers(parsedData);

      // Compute stats
      const totalInput =
        parsedData.length +
        uploadErrors.filter((e) => e.row !== "Header").length;
      const summary = {
        total: totalInput || parsedData.length,
        imported: parsedData.length,
        failed: uploadErrors.filter(
          (e) => e.row !== "Header" && !e.error.includes("exists in DB"),
        ).length,
        duplicates: uploadErrors.filter(
          (e) =>
            e.error.includes("already exists") || e.error.includes("Duplicate"),
        ).length,
      };

      setUploadSummary(summary);
      toast.success(`Successfully imported ${parsedData.length} records!`);

      // Clean file preview to complete upload loop
      setSelectedFile(null);
    } catch (err) {
      toast.error("Import failed. Please try again.");
    } finally {
      setIsImporting(false);
    }
  };

  const downloadJSONTemplate = () => {
    const blob = new Blob([JSON.stringify(mockInstitutionTemplate, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "aurevia_institution_template.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("JSON template downloaded successfully!");
  };

  const downloadCSVTemplate = () => {
    const headers = [
      "uniqueId",
      "name",
      "role",
      "department",
      "email",
      "password",
      "batch",
    ];
    const rows = mockInstitutionTemplate.map((row) =>
      headers.map((header) => `"${row[header]}"`).join(","),
    );
    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "aurevia_institution_template.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("CSV template downloaded successfully!");
  };

  const downloadXLSXTemplate = () => {
    const worksheet = XLSX.utils.json_to_sheet(mockInstitutionTemplate);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Template");
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "aurevia_institution_template.xlsx";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Excel template downloaded successfully!");
  };

  // Glass Skeleton Loader component
  const SkeletonLoader = () => (
    <div className="w-full p-5 rounded-2xl border border-white/5 bg-[#0f172a]/20 backdrop-blur-md animate-pulse space-y-4 shadow-xl">
      <div className="flex items-center gap-3">
        <div className="size-8 rounded-lg bg-white/5 border border-white/5" />
        <div className="h-4 bg-white/10 rounded-md w-1/3" />
      </div>
      <div className="space-y-2.5 pt-2">
        <div className="h-3 bg-white/5 rounded-md w-full" />
        <div className="h-3 bg-white/5 rounded-md w-5/6" />
        <div className="h-3 bg-white/5 rounded-md w-3/4" />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="pb-4">
        <h3 className="text-lg font-bold text-white tracking-tight">
          Upload Institution User Data
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          Import verified student and alumni records into Aurevia.
        </p>
      </div>

      {/* Responsive Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Upload zone and layout instructions */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Dropzone Container */}
          <div className="p-6 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl relative">
            <FileDropzone
              onFileSelected={handleFileSelected}
              selectedFile={selectedFile}
              onRemoveFile={handleRemoveFile}
              onValidate={handleValidate}
              loading={loading || isImporting}
            />

            {/* Validation Success Actions */}
            {isValidated &&
              uploadErrors.length === 0 &&
              parsedData.length > 0 &&
              !isImporting &&
              !uploadSummary && (
                <div className="mt-6 p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-2.5">
                    <Check className="size-5 text-emerald-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-white">
                        All Records Successfully Validated
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        Ready to load {parsedData.length} users into the
                        directory store.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleImport}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg hover:shadow-emerald-500/20 border border-emerald-500/30 transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-95"
                  >
                    <Layers className="size-4" />
                    Import Verified Users
                  </button>
                </div>
              )}

            {/* Simulated Uploading Progress Bar */}
            {isImporting && (
              <div className="mt-6 p-5 rounded-xl border border-white/10 bg-white/5 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <RefreshCw className="size-4 text-purple-400 animate-spin" />
                    <span className="text-xs font-bold text-white">
                      Importing records into store...
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold text-purple-400">
                    {uploadProgress}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800/80 overflow-hidden border border-white/5">
                  <div
                    className="h-full bg-linear-to-r from-purple-500 to-indigo-500 rounded-full transition-all duration-100 ease-out shadow-[0_0_10px_rgba(168,85,247,0.5)]"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* File Layout Information Card */}
          <div className="p-6 rounded-2xl border border-white/10 bg-[#0f172a]/30 backdrop-blur-xl shadow-2xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-purple-400">
                <Info className="size-5" />
                <h4 className="text-xs font-bold uppercase tracking-wider">
                  Required File Structure
                </h4>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={downloadCSVTemplate}
                  className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 flex items-center gap-1.5 transition-all cursor-pointer shadow-md active:scale-95 hover:text-white"
                >
                  <Download className="size-3" />
                  CSV Template
                </button>
                <button
                  onClick={downloadJSONTemplate}
                  className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 flex items-center gap-1.5 transition-all cursor-pointer shadow-md active:scale-95 hover:text-white"
                >
                  <Download className="size-3" />
                  JSON Template
                </button>
                <button
                  onClick={downloadXLSXTemplate}
                  className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 flex items-center gap-1.5 transition-all cursor-pointer shadow-md active:scale-95 hover:text-white"
                >
                  <Download className="size-3" />
                  Excel Template
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              The uploaded document (JSON, CSV, or Excel XLSX) must contain
              columns mapping exactly to the schema headers shown below:
            </p>

            {/* Code Block Container */}
            <div className="rounded-xl border border-white/10 bg-black/40 overflow-hidden">
              <div className="px-4 py-2 border-b border-white/5 bg-[#0f172a]/80 flex items-center gap-1.5">
                <Code className="size-3.5 text-slate-400" />
                <span className="text-[10px] font-mono font-bold text-slate-300">
                  schema-example.json
                </span>
              </div>
              <pre className="p-4 text-[11px] font-mono text-slate-300 overflow-x-auto leading-relaxed select-all">
                {`{
                    "uniqueId": "SKFGI2022CSE001",
                    "name": "Alex Rivera",
                    "role": "Student",
                    "department": "CSE",
                    "email": "student@aurevia.com",
                    "password": "temporary-password",
                    "batch": "2022-2026"
                }`}
              </pre>
            </div>

            <div className="flex items-start gap-2 text-[10px] text-slate-500 leading-normal">
              <FileSpreadsheet className="size-4 shrink-0 mt-0.5 text-slate-400" />
              <p>
                For Excel and CSV sheets, ensure the first row represents header
                keys exactly matching the JSON field properties (`uniqueId`,
                `name`, etc.). Case and whitespace are automatically normalized.
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Validation Logs and Upload summaries */}
        <div className="lg:col-span-5 flex flex-col gap-6 w-full">
          {/* Skeleton or Validation log panels */}
          {loading && <SkeletonLoader />}

          {/* ValidationErrorList Displays */}
          {isValidated && uploadErrors.length > 0 && !loading && (
            <ValidationErrorList errors={uploadErrors} />
          )}

          {/* UploadSummaryCard Displays */}
          {uploadSummary && (
            <UploadSummaryCard summary={uploadSummary} errors={uploadErrors} />
          )}

          {/* Empty State Illustration when nothing is validated yet */}
          {!isValidated && !loading && !uploadSummary && (
            <div className="p-8 rounded-2xl border border-white/5 bg-[#0f172a]/20 border-dashed text-center flex flex-col items-center justify-center gap-3 py-16">
              <div className="size-12 rounded-xl bg-white/2 border border-white/5 flex items-center justify-center text-slate-500 mb-2">
                <FileSpreadsheet className="size-6" />
              </div>
              <h4 className="text-xs font-bold text-slate-300">
                Awaiting Validation Analysis
              </h4>
              <p className="text-[10px] text-slate-500 max-w-[200px] leading-relaxed">
                Select and validate an institutional record file to view errors
                and import summaries.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
