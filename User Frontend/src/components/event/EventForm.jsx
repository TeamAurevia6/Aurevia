import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Trash,
  UserPlus,
  FileImage,
  Sparkles,
  AlertCircle,
  X,
  Save,
} from "lucide-react";
import { useEvents } from "../../context/EventContext";
import { mockUsers } from "../../lib/mockUsers";

const PRESET_BANNERS = [
  {
    name: "Tech / AI",
    url: "https://plus.unsplash.com/premium_photo-1683121710572-7723bd2e235d?q=80&w=1032&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  },
  {
    name: "Hackathon",
    url: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Networking / Fair",
    url: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Design / UX",
    url: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=800&q=80",
  },
];

export default function EventForm({
  event = null,
  isModal = false,
  onClose = () => {},
}) {
  const navigate = useNavigate();
  const { createEvent, updateEvent, loading, addToast } = useEvents();

  const isEditMode = !!event;

  const [formData, setFormData] = useState(() => ({
    title: event?.title || "",
    description: event?.description || event?.about || "",
    date: event?.date || "",
    time: event?.time || "",
    mode: event?.mode || "Online",
    location: event?.location || "Online",
    maxCapacity: event?.maxCapacity || "",
    bannerImage: event?.bannerImage || PRESET_BANNERS[0].url,
    meetingLink: event?.meetingLink || "",
  }));

  const [errors, setErrors] = useState({});

  // Agenda States
  const [enableAgenda, setEnableAgenda] = useState(() => {
    return !!(event?.agenda && event.agenda.length > 0);
  });
  const [agenda, setAgenda] = useState(() => {
    return event?.agenda && event.agenda.length > 0
      ? event.agenda
      : [{ time: "", description: "" }];
  });

  // Hosts & Speakers lookup states (only for Create view usually, but supported)
  const [searchQuery, setSearchQuery] = useState("");
  const [hosts, setHosts] = useState(() => event?.hosts || []);
  const [speakers, setSpeakers] = useState(() => event?.speakers || []);

  // Full pool of mock users to select from
  const userPool = [
    ...mockUsers,
    {
      id: "alumni_2",
      name: "Aisha Patel",
      role: "alumni",
      info: "Software Engineer at Google",
    },
    {
      id: "alumni_3",
      name: "Sneha Kapoor",
      role: "alumni",
      info: "UX Designer at Adobe",
    },
    {
      id: "alumni_4",
      name: "Deepa Krishnan",
      role: "alumni",
      info: "Senior PM at Amazon",
    },
    {
      id: "student_2",
      name: "Rahul Sharma",
      role: "student",
      info: "Sophomore Student",
    },
  ];

  // Filter users who are not yet added
  const filteredSuggestions =
    searchQuery.trim() === ""
      ? []
      : userPool.filter(
          (u) =>
            u.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
            !hosts.some((h) => h.id === u.id) &&
            !speakers.some((s) => s.id === u.id),
        );

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      // Sync location if mode is Online
      location:
        name === "mode" && value === "Online"
          ? "Online"
          : name === "location"
            ? value
            : prev.location,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  // File Upload Handler (Simulated base64 converter)
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        addToast("Banner image must be under 2MB", "error");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, bannerImage: reader.result }));
        addToast("Custom banner uploaded successfully!", "success");
      };
      reader.readAsDataURL(file);
    }
  };

  // Agenda handlers
  const handleAgendaChange = (index, field, value) => {
    const updated = [...agenda];
    updated[index][field] = value;
    setAgenda(updated);
  };

  const addAgendaRow = () => {
    setAgenda([...agenda, { time: "", description: "" }]);
  };

  const removeAgendaRow = (index) => {
    if (agenda.length > 1) {
      setAgenda(agenda.filter((_, i) => i !== index));
    }
  };

  // Hosts/Speakers handlers
  const addParticipant = (user, type) => {
    const normalized = {
      id: user.id,
      name: user.name,
      role:
        user.info || (user.role === "alumni" ? "Alumni Host" : "Student Lead"),
      avatar: null,
    };

    if (type === "host") {
      setHosts([...hosts, normalized]);
    } else {
      setSpeakers([...speakers, normalized]);
    }
    setSearchQuery("");
  };

  const removeParticipant = (id, type) => {
    if (type === "host") {
      setHosts(hosts.filter((h) => h.id !== id));
    } else {
      setSpeakers(speakers.filter((s) => s.id !== id));
    }
  };

  // Validations
  const validateForm = () => {
    const tempErrors = {};
    if (!formData.title.trim()) tempErrors.title = "Topic Name is required";
    if (!formData.description.trim())
      tempErrors.description = "About description is required";
    if (!formData.date) tempErrors.date = "Date is required";
    if (!formData.time.trim()) tempErrors.time = "Time range is required";

    const capacity = parseInt(formData.maxCapacity, 10);
    if (isNaN(capacity) || capacity <= 0) {
      tempErrors.maxCapacity = "Capacity must be an integer greater than zero";
    }

    if (formData.mode === "Offline" && !formData.location.trim()) {
      tempErrors.location = "Location address is required for offline events";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  // Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      addToast("Please fix the validation errors in the form", "error");
      return;
    }

    const payload = {
      title: formData.title,
      description: formData.description,
      date: formData.date,
      time: formData.time,
      mode: formData.mode,
      location: formData.location,
      maxCapacity: parseInt(formData.maxCapacity, 10),
      bannerImage: formData.bannerImage,
      meetingLink: formData.mode === "Online" ? formData.meetingLink : null,
      agenda: enableAgenda
        ? agenda.filter(
            (a) => a.time.trim() !== "" && a.description.trim() !== "",
          )
        : [],
      hosts:
        hosts.length > 0
          ? hosts
          : [
              {
                id: "u_alumni_1",
                name: "Dr. Sarah Chen",
                role: "Director of Product at Google",
              },
            ],
      speakers,
    };

    if (isEditMode) {
      const res = await updateEvent(event.id, payload);
      if (res.success) {
        onClose();
      }
    } else {
      const res = await createEvent(payload);
      if (res.success) {
        navigate("/events/my");
      }
    }
  };

  const formContent = (
    <form onSubmit={handleSubmit} className="space-y-6 text-left">
      {/* Banner upload section */}
      {!isModal && (
        <div className="space-y-3">
          <label className="block text-sm font-black uppercase tracking-wider text-gray-300">
            Event Banner Image
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative h-40 rounded-2xl overflow-hidden border border-white/10 bg-slate-950 flex items-center justify-center">
              {formData.bannerImage ? (
                <img
                  src={formData.bannerImage}
                  alt="Preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-xs text-gray-500">Banner Preview</span>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <span className="block text-xs font-bold text-gray-400 mb-2">
                  Choose from presets:
                </span>
                <div className="flex flex-wrap gap-2">
                  {PRESET_BANNERS.map((pb) => (
                    <button
                      key={pb.name}
                      type="button"
                      onClick={() =>
                        setFormData((p) => ({ ...p, bannerImage: pb.url }))
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                        formData.bannerImage === pb.url
                          ? "bg-cyan-500/20 text-cyan-300 border-cyan-400"
                          : "bg-white/5 border-white/10 text-gray-300 hover:text-white"
                      }`}
                    >
                      {pb.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-gray-300 text-xs font-bold cursor-pointer transition-colors w-full justify-center">
                  <FileImage size={14} />
                  Upload Custom Image (Max 2MB)
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Topic Name & About */}
      <div className="grid grid-cols-1 gap-6">
        <div className="space-y-1.5">
          <label className="block text-sm font-black uppercase tracking-wider text-gray-300">
            Topic Name
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            placeholder="e.g. AI Product Management Masterclass"
            className={`w-full bg-slate-950 border rounded-xl py-3 px-4 text-sm font-medium text-white placeholder:text-gray-600 focus:outline-none focus:ring-1 ${
              errors.title
                ? "border-red-500 focus:ring-red-500/20"
                : "border-white/10 focus:border-cyan-500/50 focus:ring-cyan-500/20"
            }`}
          />
          {errors.title && (
            <span className="text-xs text-red-400 flex items-center gap-1">
              <AlertCircle size={12} />
              {errors.title}
            </span>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-black uppercase tracking-wider text-gray-300">
            About Event
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows={4}
            placeholder="Enter details on what the event is about, target audience, prerequisites, etc."
            className={`w-full bg-slate-950 border rounded-xl py-3 px-4 text-sm font-medium text-white placeholder:text-gray-600 focus:outline-none focus:ring-1 ${
              errors.description
                ? "border-red-500 focus:ring-red-500/20"
                : "border-white/10 focus:border-cyan-500/50 focus:ring-cyan-500/20"
            }`}
          />
          {errors.description && (
            <span className="text-xs text-red-400 flex items-center gap-1">
              <AlertCircle size={12} />
              {errors.description}
            </span>
          )}
        </div>
      </div>

      {/* Date, Time, Mode & Capacity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-1.5">
          <label className="block text-sm font-black uppercase tracking-wider text-gray-300">
            Date
          </label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleInputChange}
            className={`w-full bg-slate-950 border rounded-xl py-3 px-4 text-sm font-medium text-white focus:outline-none focus:ring-1 ${
              errors.date
                ? "border-red-500 focus:ring-red-500/20"
                : "border-white/10 focus:border-cyan-500/50 focus:ring-cyan-500/20"
            }`}
          />
          {errors.date && (
            <span className="text-xs text-red-400 flex items-center gap-1">
              <AlertCircle size={12} />
              {errors.date}
            </span>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-black uppercase tracking-wider text-gray-300">
            Time Range
          </label>
          <input
            type="text"
            name="time"
            value={formData.time}
            onChange={handleInputChange}
            placeholder="e.g. 04:00 PM – 05:30 PM"
            className={`w-full bg-slate-950 border rounded-xl py-3 px-4 text-sm font-medium text-white placeholder:text-gray-600 focus:outline-none focus:ring-1 ${
              errors.time
                ? "border-red-500 focus:ring-red-500/20"
                : "border-white/10 focus:border-cyan-500/50 focus:ring-cyan-500/20"
            }`}
          />
          {errors.time && (
            <span className="text-xs text-red-400 flex items-center gap-1">
              <AlertCircle size={12} />
              {errors.time}
            </span>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-black uppercase tracking-wider text-gray-300">
            Max Capacity
          </label>
          <input
            type="number"
            name="maxCapacity"
            value={formData.maxCapacity}
            onChange={handleInputChange}
            placeholder="e.g. 100"
            className={`w-full bg-slate-950 border rounded-xl py-3 px-4 text-sm font-medium text-white placeholder:text-gray-600 focus:outline-none focus:ring-1 ${
              errors.maxCapacity
                ? "border-red-500 focus:ring-red-500/20"
                : "border-white/10 focus:border-cyan-500/50 focus:ring-cyan-500/20"
            }`}
          />
          {errors.maxCapacity && (
            <span className="text-xs text-red-400 flex items-center gap-1">
              <AlertCircle size={12} />
              {errors.maxCapacity}
            </span>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-black uppercase tracking-wider text-gray-300">
            Event Mode
          </label>
          <select
            name="mode"
            value={formData.mode}
            onChange={handleInputChange}
            className="w-full bg-slate-950 border border-white/10 rounded-xl py-3 px-4 text-sm font-medium text-white focus:outline-none focus:border-cyan-500/50 cursor-pointer"
          >
            <option value="Online">Online Meeting</option>
            <option value="Offline">Offline Address</option>
          </select>
        </div>

        {formData.mode === "Offline" ? (
          <div className="space-y-1.5 md:col-span-2">
            <label className="block text-sm font-black uppercase tracking-wider text-gray-300">
              Location Address
            </label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleInputChange}
              placeholder="e.g. Main Auditorium, Block A, Campus SKFGI"
              className={`w-full bg-slate-950 border rounded-xl py-3 px-4 text-sm font-medium text-white placeholder:text-gray-600 focus:outline-none focus:ring-1 ${
                errors.location
                  ? "border-red-500 focus:ring-red-500/20"
                  : "border-white/10 focus:border-cyan-500/50 focus:ring-cyan-500/20"
              }`}
            />
            {errors.location && (
              <span className="text-xs text-red-400 flex items-center gap-1">
                <AlertCircle size={12} />
                {errors.location}
              </span>
            )}
          </div>
        ) : (
          <div className="space-y-1.5 md:col-span-2">
            <label className="block text-sm font-black uppercase tracking-wider text-gray-300">
              Meeting Link URL (Optional)
            </label>
            <input
              type="text"
              name="meetingLink"
              value={formData.meetingLink}
              onChange={handleInputChange}
              placeholder="https://meet.google.com/..."
              className="w-full bg-slate-950 border border-white/10 rounded-xl py-3 px-4 text-sm font-medium text-white placeholder:text-gray-650 focus:outline-none focus:border-cyan-500/30"
            />
          </div>
        )}
      </div>

      {/* Agenda Section */}
      <div className="space-y-4 border-t border-white/5 pt-6">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-black uppercase tracking-wider text-gray-300">
            Event Agenda
          </label>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400 font-bold">
              Enable Agenda:
            </span>
            <button
              type="button"
              onClick={() => setEnableAgenda(!enableAgenda)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                enableAgenda ? "bg-cyan-500" : "bg-slate-800"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                  enableAgenda ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>

        {enableAgenda && (
          <div className="space-y-3">
            {agenda.map((row, index) => (
              <div
                key={index}
                className="flex flex-col sm:flex-row gap-3 items-start sm:items-center bg-white/5 p-3 rounded-2xl border border-white/5"
              >
                <input
                  type="text"
                  value={row.time}
                  onChange={(e) =>
                    handleAgendaChange(index, "time", e.target.value)
                  }
                  placeholder="e.g. 04:00 PM"
                  className="w-full sm:w-1/4 bg-slate-950 border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder:text-gray-650 focus:outline-none"
                />
                <input
                  type="text"
                  value={row.description}
                  onChange={(e) =>
                    handleAgendaChange(index, "description", e.target.value)
                  }
                  placeholder="e.g. Opening remarks & introductions"
                  className="flex-1 w-full bg-slate-950 border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder:text-gray-650 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeAgendaRow(index)}
                  disabled={agenda.length === 1}
                  className="p-2 border border-white/10 hover:border-red-500/30 hover:bg-red-500/10 text-red-400 rounded-xl cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Trash size={14} />
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={addAgendaRow}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-dashed border-white/20 hover:border-cyan-400 hover:text-cyan-400 text-gray-400 text-xs font-bold cursor-pointer transition-colors"
            >
              <Plus size={12} />
              Add Agenda Item
            </button>
          </div>
        )}
      </div>

      {/* Hosts & Speakers Selection (only shown/used in full page view) */}
      {!isModal && (
        <div className="space-y-4 border-t border-white/5 pt-6">
          <label className="block text-sm font-black uppercase tracking-wider text-gray-300">
            Hosts & Speakers Selection
          </label>

          <div className="space-y-3">
            {hosts.length > 0 && (
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-xs font-extrabold text-gray-400 mr-1">
                  Hosts:
                </span>
                {hosts.map((h) => (
                  <div
                    key={h.id}
                    className="inline-flex items-center gap-1 bg-cyan-500/10 border border-cyan-500/30 px-3 py-1 rounded-full text-xs font-bold text-cyan-300"
                  >
                    {h.name}
                    <button
                      type="button"
                      onClick={() => removeParticipant(h.id, "host")}
                      className="text-cyan-400 hover:text-white ml-0.5 cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            {speakers.length > 0 && (
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-xs font-extrabold text-gray-400 mr-1">
                  Speakers:
                </span>
                {speakers.map((s) => (
                  <div
                    key={s.id}
                    className="inline-flex items-center gap-1 bg-indigo-500/10 border border-indigo-500/30 px-3 py-1 rounded-full text-xs font-bold text-indigo-300"
                  >
                    {s.name}
                    <button
                      type="button"
                      onClick={() => removeParticipant(s.id, "speaker")}
                      className="text-indigo-400 hover:text-white ml-0.5 cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search database users to add as hosts or speakers..."
              className="w-full bg-slate-950 border border-white/10 rounded-xl py-3 px-4 text-xs font-semibold text-white placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/30"
            />
            {filteredSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-slate-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-20 max-h-52 overflow-y-auto">
                {filteredSuggestions.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between px-4 py-3 hover:bg-white/5 border-b border-white/5 last:border-b-0 transition-colors"
                  >
                    <div>
                      <p className="text-xs font-bold text-white leading-none">
                        {user.name}
                      </p>
                      <span className="text-[10px] text-gray-400 capitalize font-medium">
                        {user.role} • {user.info || "Member"}
                      </span>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => addParticipant(user, "host")}
                        className="px-2 py-1 bg-cyan-500/10 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 rounded-lg text-[10px] font-black tracking-wider transition-colors cursor-pointer flex items-center gap-1"
                      >
                        <UserPlus size={8} />+ Host
                      </button>
                      <button
                        type="button"
                        onClick={() => addParticipant(user, "speaker")}
                        className="px-2 py-1 bg-indigo-500/10 hover:bg-indigo-500 text-indigo-300 hover:text-white rounded-lg text-[10px] font-black tracking-wider transition-colors cursor-pointer flex items-center gap-1"
                      >
                        <UserPlus size={8} />+ Speaker
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="pt-4 border-t border-white/5 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={isModal ? onClose : () => navigate("/events")}
          className="px-5 py-3 rounded-xl border border-white/10 hover:bg-white/5 text-gray-350 hover:text-white text-xs font-bold transition-colors cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 rounded-xl bg-linear-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 font-black text-xs transition-all hover:scale-[1.02] shadow-[0_4px_20px_rgba(6,182,212,0.25)] cursor-pointer"
        >
          {loading
            ? "Saving..."
            : isEditMode
              ? "Save Changes"
              : "Request Event Approval"}
        </button>
      </div>
    </form>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
        <div className="relative bg-slate-900 border border-white/10 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 md:p-8 animate-in zoom-in-95 duration-200">
          {/* Modal Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-6">
            <h3 className="text-xl font-black text-white flex items-center gap-2">
              <Save className="text-cyan-400 size-5" />
              Edit Event Details
            </h3>
            <button
              onClick={onClose}
              className="p-1 rounded-lg border border-white/10 hover:bg-white/5 text-gray-400 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
          {formContent}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-black text-white flex items-center gap-2">
          <Sparkles className="text-cyan-400 size-6" />
          Create Event Request
        </h2>
        <p className="text-gray-400 text-sm font-semibold mt-1">
          Fill out the details below. Events created by Alumni are sent to the
          administrator panel for approval.
        </p>
      </div>
      {formContent}
    </div>
  );
}
