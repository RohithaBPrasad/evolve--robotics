import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from '@/lib/useRouter';
import { useForm } from 'react-hook-form';
import { User, GraduationCap, BookOpen, FileText, Eye, CreditCard, CheckCircle2, ChevronRight, ChevronLeft, Upload, X, AlertCircle, Check, Smartphone, Building2, Shield, Receipt } from 'lucide-react';
import EvolveBrandLogo from '@/components/EvolveBrandLogo';
import { COURSES, INDIAN_STATES, QUALIFICATIONS, Course } from '@/lib/mockData';
import { authStore } from '@/lib/authStore';
import { toast } from 'sonner';
import { saveRegistrationRecord } from '@/lib/portalStore';

import Icon from '@/components/ui/AppIcon';
// BACKEND INTEGRATION POINT: Replace mock payment with real gateway (e.g. Razorpay, PhonePe)
interface PersonalForm {
  fullName: string;
  phone: string;
  email: string;
  dob: string;
  gender: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  profilePhoto?: string;
  profilePhotoName?: string;
  profilePhotoSize?: string;
}
interface EducationForm {
  qualification: string;
  degree: string;
  institution: string;
  university: string;
  yearOfCompletion: string;
  supplyStatus: 'No' | 'Yes' | '';
  certificateFileName?: string;
  certificateFileSize?: string;
}
const STEPS = [
  { id: 'step-personal', number: 1, label: 'Personal', icon: User },
  { id: 'step-education', number: 2, label: 'Education', icon: GraduationCap },
  { id: 'step-course', number: 3, label: 'Course', icon: BookOpen },
  { id: 'step-documents', number: 4, label: 'Documents', icon: FileText },
  { id: 'step-review', number: 5, label: 'Review', icon: Eye },
  { id: 'step-payment', number: 6, label: 'Payment', icon: CreditCard },
];
function StepIndicator({ current }: { current: number }) {
  return (
    <div className="w-full mb-8">
      <div className="flex items-center justify-between relative">
        {STEPS.map((step, idx) => {
          const isCompleted = current > step.number;
          const isActive = current === step.number;
          const Icon = step.icon;
          return (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center gap-1.5 z-10">
                <motion.div
                  className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                    isCompleted
                      ? 'bg-primary border-primary'
                      : isActive
                      ? 'bg-primary/10 border-primary' :'bg-white border-border'
                  }`}
                  animate={{ scale: isActive ? 1.1 : 1 }}
                  transition={{ duration: 0.2 }}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4 text-white" />
                  ) : (
                    <Icon className={`w-4 h-4 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                  )}
                </motion.div>
                <span className={`text-xs font-medium hidden sm:block ${isActive ? 'text-primary' : isCompleted ? 'text-primary' : 'text-muted-foreground'}`}>
                  {step.label}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-1 step-connector ${isCompleted ? 'active' : ''}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
      <div className="mt-3 text-center">
        <span className="text-xs text-muted-foreground">Step {current} of {STEPS.length} — {STEPS[current - 1].label}</span>
      </div>
    </div>
  );
}
// ────────────────────────────────────────────────
// STEP 1: PERSONAL INFORMATION
// ────────────────────────────────────────────────
function PersonalStep({ onNext, defaultValues }: { onNext: (data: PersonalForm) => void; defaultValues: Partial<PersonalForm> }) {
  const { register, handleSubmit, formState: { errors } } = useForm<PersonalForm>({ defaultValues });
  const [profilePhoto, setProfilePhoto] = useState<string | null>(defaultValues.profilePhoto || null);
  const [isDragging, setIsDragging] = useState(false);
  const handlePhotoUpload = (file: File) => {
    if (!file.type.startsWith('image/')) { toast.error('Please upload an image file'); return; }
    const reader = new FileReader();
    reader.onload = e => setProfilePhoto(e.target?.result as string);
    reader.readAsDataURL(file);
  };
  const onSubmit = (data: PersonalForm) => onNext({ ...data, profilePhoto: profilePhoto || undefined });
  return (
    <motion.div
      key="step-personal-form"
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="section-title text-xl mb-1">Personal Information</h2>
      <p className="text-sm text-muted-foreground mb-6">Tell us about yourself — this will appear on your student record.</p>
      {/* Profile Photo */}
      <div className="mb-6">
        <label className="label-text block mb-2">Profile Photo</label>
        <div className="flex items-start gap-4">
          <div className="w-20 h-20 rounded-xl bg-muted border border-border overflow-hidden flex items-center justify-center flex-shrink-0">
            {profilePhoto ? (
              <img src={profilePhoto} alt="Profile preview" className="w-full h-full object-cover" />
            ) : (
              <User className="w-8 h-8 text-muted-foreground" />
            )}
          </div>
          <div
            className={`upload-zone flex-1 py-4 ${isDragging ? 'drag-active' : ''}`}
            onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={e => { e.preventDefault(); setIsDragging(false); const f = e.dataTransfer.files[0]; if (f) handlePhotoUpload(f); }}
            onClick={() => document.getElementById('photo-upload')?.click()}
          >
            <Upload className="w-5 h-5 text-muted-foreground mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">Drag & drop or <span className="text-primary font-medium">browse</span></p>
            <p className="text-xs text-muted-foreground mt-0.5">JPG, PNG up to 5MB</p>
            <input id="photo-upload" type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handlePhotoUpload(f); }} />
          </div>
          {profilePhoto && (
            <button onClick={() => setProfilePhoto(null)} className="p-1.5 rounded-lg hover:bg-error/10 text-muted-foreground hover:text-error transition-colors">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="label-text block">Full Name <span className="text-error">*</span></label>
            <input
              {...register('fullName', { required: 'Full name is required', minLength: { value: 3, message: 'Name must be at least 3 characters' } })}
              className={`input-field ${errors.fullName ? 'error' : ''}`}
              placeholder="Arjun Mehta"
            />
            {errors.fullName && <p className="error-text">{errors.fullName.message}</p>}
          </div>
          <div>
            <label className="label-text block">Phone Number <span className="text-error">*</span></label>
            <div className="flex gap-2">
              <div className="flex items-center px-3 bg-muted border border-border rounded-xl text-sm font-semibold flex-shrink-0 text-foreground">
                +91
              </div>
              <input
                {...register('phone', {
                  required: 'Phone is required',
                  pattern: { value: /^[6-9]\d{9}$/, message: 'Enter valid 10-digit mobile number' }
                })}
                className={`input-field flex-1 ${errors.phone ? 'error' : ''}`}
                placeholder="98765 43210"
                inputMode="numeric"
                maxLength={10}
              />
            </div>
            {errors.phone && <p className="error-text">{errors.phone.message}</p>}
          </div>
          <div>
            <label className="label-text block">Email Address <span className="text-error">*</span></label>
            <input
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' }
              })}
              type="email"
              className={`input-field ${errors.email ? 'error' : ''}`}
              placeholder="arjun@example.com"
            />
            {errors.email && <p className="error-text">{errors.email.message}</p>}
          </div>
          <div>
            <label className="label-text block">Date of Birth <span className="text-error">*</span></label>
            <input
              {...register('dob', { required: 'Date of birth is required' })}
              type="date"
              className={`input-field ${errors.dob ? 'error' : ''}`}
            />
            {errors.dob && <p className="error-text">{errors.dob.message}</p>}
          </div>
          <div>
            <label className="label-text block">Gender <span className="text-error">*</span></label>
            <select {...register('gender', { required: 'Gender is required' })} className={`input-field ${errors.gender ? 'error' : ''}`}>
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
            {errors.gender && <p className="error-text">{errors.gender.message}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className="label-text block">Address <span className="text-error">*</span></label>
            <textarea
              {...register('address', { required: 'Address is required' })}
              className={`input-field resize-none ${errors.address ? 'error' : ''}`}
              rows={2}
              placeholder="House/Flat No., Street, Area..."
            />
            {errors.address && <p className="error-text">{errors.address.message}</p>}
          </div>
          <div>
            <label className="label-text block">City <span className="text-error">*</span></label>
            <input
              {...register('city', { required: 'City is required' })}
              className={`input-field ${errors.city ? 'error' : ''}`}
              placeholder="Bengaluru"
            />
            {errors.city && <p className="error-text">{errors.city.message}</p>}
          </div>
          <div>
            <label className="label-text block">State <span className="text-error">*</span></label>
            <select {...register('state', { required: 'State is required' })} className={`input-field ${errors.state ? 'error' : ''}`}>
              <option value="">Select State</option>
              {INDIAN_STATES.map(s => <option key={`state-${s}`} value={s}>{s}</option>)}
            </select>
            {errors.state && <p className="error-text">{errors.state.message}</p>}
          </div>
          <div>
            <label className="label-text block">PIN Code <span className="text-error">*</span></label>
            <input
              {...register('pinCode', {
                required: 'PIN code is required',
                pattern: { value: /^\d{6}$/, message: 'Enter valid 6-digit PIN code' }
              })}
              className={`input-field ${errors.pinCode ? 'error' : ''}`}
              placeholder="560001"
              inputMode="numeric"
              maxLength={6}
            />
            {errors.pinCode && <p className="error-text">{errors.pinCode.message}</p>}
          </div>
        </div>
        <div className="flex justify-end pt-2">
          <motion.button type="submit" className="btn-primary px-8 py-3 flex items-center gap-2 text-sm" whileTap={{ scale: 0.98 }}>
            Continue to Education
            <ChevronRight className="w-4 h-4" />
          </motion.button>
        </div>
      </form>
    </motion.div>
  );
}
// ────────────────────────────────────────────────
// STEP 2: EDUCATION
// ────────────────────────────────────────────────
function EducationStep({ onNext, onBack, defaultValues }: { onNext: (data: EducationForm) => void; onBack: () => void; defaultValues: Partial<EducationForm> }) {
  const { register, handleSubmit, formState: { errors } } = useForm<EducationForm>({ defaultValues });
  const [certFile, setCertFile] = useState<{ name: string; size: string } | null>(defaultValues.certificateFileName ? { name: defaultValues.certificateFileName, size: defaultValues.certificateFileSize || '' } : null);
  const [isDragging, setIsDragging] = useState(false);
  const handleCertUpload = (file: File) => {
    const allowed = ['application/pdf', 'image/jpg', 'image/jpeg', 'image/png'];
    if (!allowed.includes(file.type) && !file.name.endsWith('.pdf')) {
      toast.error('Please upload PDF, JPG, JPEG, or PNG files only');
      return;
    }
    const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
    setCertFile({ name: file.name, size: `${sizeMB} MB` });
    toast.success('Certificate uploaded successfully');
  };
  const currentYear = 2026;
  const years = Array.from({ length: 15 }, (_, i) => currentYear - i);
  return (
    <motion.div
      key="step-edu-form"
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="section-title text-xl mb-1">Education Information</h2>
      <p className="text-sm text-muted-foreground mb-6">Your educational background helps us tailor course content to your level.</p>
      <form onSubmit={handleSubmit(data => onNext({ ...data, certificateFileName: certFile?.name, certificateFileSize: certFile?.size }))} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label-text block">Highest Qualification <span className="text-error">*</span></label>
            <select {...register('qualification', { required: 'Qualification is required' })} className={`input-field ${errors.qualification ? 'error' : ''}`}>
              <option value="">Select Qualification</option>
              {QUALIFICATIONS.map(q => <option key={`qual-${q}`} value={q}>{q}</option>)}
            </select>
            {errors.qualification && <p className="error-text">{errors.qualification.message}</p>}
          </div>
          <div>
            <label className="label-text block">Degree / Course <span className="text-error">*</span></label>
            <input
              {...register('degree', { required: 'Degree/Course is required' })}
              className={`input-field ${errors.degree ? 'error' : ''}`}
              placeholder="B.Tech Computer Science"
            />
            {errors.degree && <p className="error-text">{errors.degree.message}</p>}
          </div>
          <div>
            <label className="label-text block">Institution / College <span className="text-error">*</span></label>
            <input
              {...register('institution', { required: 'Institution is required' })}
              className={`input-field ${errors.institution ? 'error' : ''}`}
              placeholder="RV College of Engineering"
            />
            {errors.institution && <p className="error-text">{errors.institution.message}</p>}
          </div>
          <div>
            <label className="label-text block">University / Board <span className="text-error">*</span></label>
            <input
              {...register('university', { required: 'University is required' })}
              className={`input-field ${errors.university ? 'error' : ''}`}
              placeholder="VTU, Belagavi"
            />
            {errors.university && <p className="error-text">{errors.university.message}</p>}
          </div>
          <div>
            <label className="label-text block">Year of Completion <span className="text-error">*</span></label>
            <select {...register('yearOfCompletion', { required: 'Year is required' })} className={`input-field ${errors.yearOfCompletion ? 'error' : ''}`}>
              <option value="">Select Year</option>
              {years.map(y => <option key={`year-${y}`} value={String(y)}>{y}</option>)}
              <option value="Pursuing">Currently Pursuing</option>
            </select>
            {errors.yearOfCompletion && <p className="error-text">{errors.yearOfCompletion.message}</p>}
          </div>
          <div>
            <label className="label-text block">Any Supply / Backlog? <span className="text-error">*</span></label>
            <select {...register('supplyStatus', { required: 'Please select supply status' })} className={`input-field ${errors.supplyStatus ? 'error' : ''}`}>
              <option value="">Select</option><option value="No">No</option><option value="Yes">Yes</option>
            </select>
            {errors.supplyStatus && <p className="error-text">{errors.supplyStatus.message}</p>}
          </div>
        </div>
        {/* Certificate Upload */}
        <div>
          <label className="label-text block mb-2">Qualification Certificate</label>
          <p className="helper-text mb-2">Upload your degree/diploma/marksheet. Accepted: PDF, JPG, JPEG, PNG (max 10MB)</p>
          {certFile ? (
            <div className="flex items-center gap-3 p-3 bg-primary/5 border border-primary/20 rounded-xl">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{certFile.name}</p>
                <p className="text-xs text-muted-foreground">{certFile.size} · Uploaded successfully</p>
              </div>
              <button onClick={() => setCertFile(null)} className="p-1.5 hover:bg-error/10 rounded-lg text-muted-foreground hover:text-error transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div
              className={`upload-zone ${isDragging ? 'drag-active' : ''}`}
              onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={e => { e.preventDefault(); setIsDragging(false); const f = e.dataTransfer.files[0]; if (f) handleCertUpload(f); }}
              onClick={() => document.getElementById('cert-upload')?.click()}
            >
              <Upload className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm font-medium text-foreground mb-1">Drag & drop your certificate</p>
              <p className="text-xs text-muted-foreground">or <span className="text-primary font-medium">browse files</span></p>
              <input id="cert-upload" type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleCertUpload(f); }} />
            </div>
          )}
        </div>
        <div className="flex justify-between pt-2">
          <button type="button" onClick={onBack} className="btn-outline px-6 py-2.5 flex items-center gap-2 text-sm">
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>
          <motion.button type="submit" className="btn-primary px-8 py-3 flex items-center gap-2 text-sm" whileTap={{ scale: 0.98 }}>
            Continue to Course
            <ChevronRight className="w-4 h-4" />
          </motion.button>
        </div>
      </form>
    </motion.div>
  );
}
// ────────────────────────────────────────────────
// STEP 3: COURSE SELECTION
// ────────────────────────────────────────────────
function CourseStep({
  onNext,
  onBack,
  defaultCourseId,
}: {
  onNext: (data: { courseId: string; mode: string; duration: string }) => void;
  onBack: () => void;
  defaultCourseId: string;
}) {
  const savedRegistration = authStore.getRegistration();

  const [selectedId, setSelectedId] = useState(
    defaultCourseId || savedRegistration.courseId || ""
  );
  const [mode, setMode] = useState(savedRegistration.mode || "");
  const [duration, setDuration] = useState(savedRegistration.duration || "");
  const [error, setError] = useState("");

  const selectedCourse = COURSES.find((course) => course.id === selectedId);

  // Show course details only after Course + Mode + Duration are selected.
  const showDetails = Boolean(selectedId && mode && duration);

  const courseFee =
    duration === "3 Months"
      ? 30000
      : duration === "6 Months"
      ? 55000
      : 0;

  const handleCourseChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedId(e.target.value);
    setError("");
  };

  const handleModeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setMode(e.target.value);
    setError("");
  };

  const handleDurationChange = (value: string) => {
    setDuration(value);
    setError("");
  };

  const handleNext = () => {
    if (!selectedId) {
      setError("Please select a course.");
      return;
    }

    if (!mode) {
      setError("Please select a learning mode.");
      return;
    }

    if (!duration) {
      setError("Please select a course duration.");
      return;
    }

    setError("");

    onNext({
      courseId: selectedId,
      mode,
      duration,
    });
  };

  return (
    <motion.div
      key="step-course-form"
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="section-title text-xl mb-1">Select Your Course</h2>

      <p className="text-sm text-muted-foreground mb-6">
        Every program is available in Online, Offline or Online + Offline mode,
        with 3-month and 6-month options.
      </p>

      {/* Course + Learning Mode */}
      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="label-text block mb-2">
            Course <span className="text-error">*</span>
          </label>

          <select
            value={selectedId}
            onChange={handleCourseChange}
            className={`input-field ${error && !selectedId ? "error" : ""}`}
          >
            <option value="">— Select a Course —</option>
            {COURSES.map((course) => (
              <option key={course.id} value={course.id}>
                {course.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label-text block mb-2">
            Learning Mode <span className="text-error">*</span>
          </label>

          <select
            value={mode}
            onChange={handleModeChange}
            className={`input-field ${error && !mode ? "error" : ""}`}
          >
            <option value="">— Select Learning Mode —</option>
            <option value="Online">Online</option>
            <option value="Offline">Offline</option>
            <option value="Online + Offline">Online + Offline</option>
          </select>
        </div>
      </div>

      {/* Course Duration */}
      <div className="mb-6">
        <label className="label-text block mb-3">
          Course Duration <span className="text-error">*</span>
        </label>

        <div className="grid sm:grid-cols-2 gap-4">
          <label
            className={`relative flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
              duration === "3 Months"
                ? "border-primary bg-brand-soft"
                : "border-border bg-white hover:border-primary/40"
            }`}
          >
            <input
              type="radio"
              name="courseDuration"
              value="3 Months"
              checked={duration === "3 Months"}
              onChange={() => handleDurationChange("3 Months")}
              className="w-4 h-4 accent-primary"
            />

            <div className="flex-1">
              <span className="font-semibold text-foreground">3 Months</span>
              <p className="text-xs text-muted-foreground mt-1">
                Registration fee: ₹2,000
              </p>
            </div>
          </label>

          <label
            className={`relative flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
              duration === "6 Months"
                ? "border-primary bg-brand-soft"
                : "border-border bg-white hover:border-primary/40"
            }`}
          >
            <input
              type="radio"
              name="courseDuration"
              value="6 Months"
              checked={duration === "6 Months"}
              onChange={() => handleDurationChange("6 Months")}
              className="w-4 h-4 accent-primary"
            />

            <div className="flex-1">
              <span className="font-semibold text-foreground">6 Months</span>
              <p className="text-xs text-muted-foreground mt-1">
                Registration fee: ₹2,000
              </p>
            </div>
          </label>
        </div>
      </div>

      {error && <p className="error-text mb-4">{error}</p>}

      {/* Course details only. Payment summary is intentionally NOT shown here. */}
      {showDetails && selectedCourse && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="rounded-xl border border-primary/20 overflow-hidden mb-6"
        >
          <div className="p-5 bg-brand-soft">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full text-white bg-primary mb-2 inline-block">
                  {selectedCourse.category}
                </span>

                <h3 className="text-lg font-bold text-foreground">
                  {selectedCourse.name}
                </h3>

                <p className="text-sm text-muted-foreground mt-2">
                  Learning Mode: <span className="font-medium text-foreground">{mode}</span>
                </p>

                <p className="text-sm text-muted-foreground">
                  Duration: <span className="font-medium text-foreground">{duration}</span>
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs text-muted-foreground">Course Fee</p>
                <p className="text-xl font-bold text-primary">
                  ₹{courseFee.toLocaleString("en-IN")}
                </p>
                <p className="text-xs text-muted-foreground">+ GST</p>
              </div>
            </div>

            <p className="text-sm text-muted-foreground mt-4">
              {selectedCourse.description}
            </p>
          </div>
        </motion.div>
      )}

      <div className="flex justify-between pt-2">
        <button
          onClick={onBack}
          className="btn-outline px-6 py-2.5 flex items-center gap-2 text-sm"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>

        <motion.button
          onClick={handleNext}
          className="btn-primary px-8 py-3 flex items-center gap-2 text-sm"
          whileTap={{ scale: 0.98 }}
        >
          Continue to Documents
          <ChevronRight className="w-4 h-4" />
        </motion.button>
      </div>
    </motion.div>
  );
}
// ────────────────────────────────────────────────
// STEP 4: DOCUMENTS
// ────────────────────────────────────────────────
function DocumentsStep({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const existing = authStore.getRegistration();

  const [uploads, setUploads] = useState<Record<string, { name: string; size: string; dataUrl?: string } | null>>({
    'doc-profile': existing.profilePhoto ? { name: existing.profilePhotoName || 'Profile photo', size: existing.profilePhotoSize || '', dataUrl: existing.profilePhoto } : null,
    'doc-cert': existing.qualificationCertificate ? { name: existing.certificateFileName || 'Qualification certificate', size: existing.certificateFileSize || '', dataUrl: existing.qualificationCertificate } : (existing.certificateFileName ? { name: existing.certificateFileName, size: existing.certificateFileSize || '' } : null),
    'doc-id': existing.governmentIdDocument ? { name: existing.governmentIdFileName || 'Government ID', size: existing.governmentIdFileSize || '', dataUrl: existing.governmentIdDocument } : null,
  });
  const docSections = [
    { key: 'doc-profile', label: 'Profile Photo', accepts: 'image/*', hint: 'JPG, PNG up to 5MB', required: true },
    { key: 'doc-cert', label: 'Qualification Certificate', accepts: '.pdf,.jpg,.jpeg,.png', hint: 'PDF, JPG, JPEG, PNG up to 10MB', required: true },
    { key: 'doc-id', label: 'Government ID Proof', accepts: '.pdf,.jpg,.jpeg,.png', hint: 'Aadhaar card, Voter ID, Passport — PDF or Image', required: false },
  ];
  const handleUpload = (key: string, file: File) => {
    const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
    const reader = new FileReader();
    reader.onload = () => {
      const value = { name: file.name, size: `${sizeMB} MB`, dataUrl: String(reader.result || '') };
      setUploads(prev => ({ ...prev, [key]: value }));
      toast.success(`${file.name} uploaded`);
    };
    reader.readAsDataURL(file);
  };
  const allRequired = docSections.filter(d => d.required).every(d => uploads[d.key] !== null);
  return (
    <motion.div
      key="step-docs-form"
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="section-title text-xl mb-1">Upload Documents</h2>
      <p className="text-sm text-muted-foreground mb-6">Upload your documents for verification. Files are securely stored and not shared without your consent.</p>
      <div className="space-y-4 mb-6">
        {docSections.map(doc => (
          <div key={doc.key}>
            <div className="flex items-center gap-1 mb-1.5">
              <label className="label-text">{doc.label}</label>
              {doc.required && <span className="text-error text-xs">*</span>}
              {!doc.required && <span className="text-xs text-muted-foreground ml-1">(Optional)</span>}
            </div>
            {uploads[doc.key] ? (
              <div className="flex items-center gap-3 p-3 bg-success/5 border border-success/20 rounded-xl">
                <div className="w-9 h-9 rounded-lg bg-success/10 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-4 h-4 text-success" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{uploads[doc.key]?.name}</p>
                  <p className="text-xs text-muted-foreground">{uploads[doc.key]?.size} · Uploaded</p>
                </div>
                <button onClick={() => setUploads(prev => ({ ...prev, [doc.key]: null }))} className="p-1.5 hover:bg-error/10 rounded-lg text-muted-foreground hover:text-error transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div
                className="upload-zone py-5"
                onClick={() => document.getElementById(`upload-${doc.key}`)?.click()}
              >
                <Upload className="w-5 h-5 text-muted-foreground mx-auto mb-1.5" />
                <p className="text-sm font-medium text-foreground mb-0.5">Click to upload {doc.label}</p>
                <p className="text-xs text-muted-foreground">{doc.hint}</p>
                <input
                  id={`upload-${doc.key}`}
                  type="file"
                  accept={doc.accepts}
                  className="hidden"
                  onChange={e => { const f = e.target.files?.[0]; if (f) handleUpload(doc.key, f); }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
      {!allRequired && (
        <div className="flex items-start gap-2 p-3 bg-warning/10 border border-warning/20 rounded-xl mb-4">
          <AlertCircle className="w-4 h-4 text-warning flex-shrink-0 mt-0.5" />
          <p className="text-xs text-warning font-medium">Please upload all required documents (marked with *) to continue.</p>
        </div>
      )}
      <div className="flex justify-between pt-2">
        <button onClick={onBack} className="btn-outline px-6 py-2.5 flex items-center gap-2 text-sm">
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>
        <motion.button
          onClick={() => {
            if (!allRequired) { toast.error('Please upload required documents'); return; }
            const profile = uploads['doc-profile'];
            const cert = uploads['doc-cert'];
            const govt = uploads['doc-id'];
            authStore.saveRegistration({
              profilePhoto: profile?.dataUrl,
              profilePhotoName: profile?.name,
              profilePhotoSize: profile?.size,
              qualificationCertificate: cert?.dataUrl,
              certificateFileName: cert?.name,
              certificateFileSize: cert?.size,
              governmentIdDocument: govt?.dataUrl,
              governmentIdFileName: govt?.name,
              governmentIdFileSize: govt?.size,
            });
            onNext();
          }}
          className="btn-primary px-8 py-3 flex items-center gap-2 text-sm"
          whileTap={{ scale: 0.98 }}
        >
          Continue to Review
          <ChevronRight className="w-4 h-4" />
        </motion.button>
      </div>
    </motion.div>
  );
}
// ────────────────────────────────────────────────
// STEP 5: REVIEW
// ────────────────────────────────────────────────
function ReviewStep({
  onNext,
  onBack,
  onEdit,
  personal,
  education,
  courseId,
  mode,
  duration,
}: {
  onNext: () => void;
  onBack: () => void;
  onEdit: (step: number) => void;
  personal: Partial<PersonalForm>;
  education: Partial<EducationForm>;
  courseId: string;
  mode: string;
  duration: string;
}) {
  const course = COURSES.find((c) => c.id === courseId);

  const courseFee =
    duration === "3 Months"
      ? 30000
      : duration === "6 Months"
      ? 55000
      : 0;

  const Section = ({
    title,
    children,
    onEditClick,
  }: {
    title: string;
    children: React.ReactNode;
    onEditClick: () => void;
  }) => (
    <div className="border border-border rounded-xl overflow-hidden mb-4">
      <div className="flex items-center justify-between px-4 py-3 bg-muted/50">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        <button
          onClick={onEditClick}
          className="text-xs text-primary font-semibold hover:text-secondary transition-colors"
        >
          Edit
        </button>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );

  const Field = ({
    label,
    value,
  }: {
    label: string;
    value?: string;
  }) =>
    value ? (
      <div>
        <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
        <p className="text-sm font-medium text-foreground">{value}</p>
      </div>
    ) : null;

  return (
    <motion.div
      key="step-review-form"
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="section-title text-xl mb-1">Review Your Application</h2>
      <p className="text-sm text-muted-foreground mb-6">
        Please verify all information before proceeding to payment. Incorrect details may delay verification.
      </p>

      <Section title="Personal Information" onEditClick={() => onEdit(1)}>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <Field label="Full Name" value={personal.fullName} />
          <Field label="Phone" value={personal.phone ? `+91 ${personal.phone}` : undefined} />
          <Field label="Email" value={personal.email} />
          <Field label="Date of Birth" value={personal.dob} />
          <Field label="Gender" value={personal.gender} />
          <Field label="PIN Code" value={personal.pinCode} />
          <div className="col-span-2 sm:col-span-3">
            <Field
              label="Address"
              value={
                personal.address
                  ? `${personal.address}, ${personal.city}, ${personal.state} — ${personal.pinCode}`
                  : undefined
              }
            />
          </div>
        </div>
      </Section>

      <Section title="Education Information" onEditClick={() => onEdit(2)}>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <Field label="Qualification" value={education.qualification} />
          <Field label="Degree / Course" value={education.degree} />
          <Field label="Institution" value={education.institution} />
          <Field label="University / Board" value={education.university} />
          <Field label="Year of Completion" value={education.yearOfCompletion} />
          <Field label="Supply / Backlog" value={education.supplyStatus} />
        </div>
      </Section>

      {course && (
        <Section title="Selected Course" onEditClick={() => onEdit(3)}>
          <div className="space-y-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Course</p>
              <p className="font-semibold text-foreground">{course.name}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Learning Mode</p>
                <p className="text-sm font-medium text-foreground">{mode || "Not selected"}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-1">Course Duration</p>
                <p className="text-sm font-medium text-foreground">{duration || "Not selected"}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-1">Modules</p>
                <p className="text-sm font-medium text-foreground">{course.modules}</p>
              </div>
            </div>

            {course.description && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">Course Details</p>
                <p className="text-sm text-muted-foreground">{course.description}</p>
              </div>
            )}

            <div className="border-t border-border pt-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Course Fee</p>
                <p className="text-lg font-bold text-primary">
                  ₹{courseFee.toLocaleString("en-IN")}
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs text-muted-foreground">+ GST</p>
                <p className="text-xs text-muted-foreground">Registration: ₹2,000</p>
              </div>
            </div>
          </div>
        </Section>
      )}

      <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl mb-6">
        <div className="flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">
            By continuing, you confirm that all information provided is accurate and complete. You agree to Evolve Robotics&apos; Terms of Service and Refund Policy.
          </p>
        </div>
      </div>

      <div className="flex justify-between">
        <button
          onClick={onBack}
          className="btn-outline px-6 py-2.5 flex items-center gap-2 text-sm"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>

        <motion.button
          onClick={onNext}
          className="btn-primary px-8 py-3 flex items-center gap-2 text-sm"
          whileTap={{ scale: 0.98 }}
        >
          Continue to Payment
          <CreditCard className="w-4 h-4" />
        </motion.button>
      </div>
    </motion.div>
  );
}
// ────────────────────────────────────────────────
// STEP 6: PAYMENT
// ────────────────────────────────────────────────
type PaymentMethod = 'upi' | 'card' | 'netbanking';

type PaymentState = 'idle' | 'processing' | 'success' | 'failed';

function PaymentStep({
  onBack,
  courseId,
  mode,
  duration,
  onSuccess,
}: {
  onBack: () => void;
  courseId: string;
  mode: string;
  duration: string;
  onSuccess: () => void;
}) {
  /*
   * ==========================================
   * SELECTED COURSE
   * ==========================================
   */

  const course = COURSES.find(
    (c) => c.id === courseId
  );

  /*
   * ==========================================
   * REGISTRATION DATA
   * ==========================================
   */

  const registration = authStore.getRegistration();

  /*
   * ==========================================
   * REGISTRATION PAYMENT
   *
   * IMPORTANT:
   * The QR payment is ONLY ₹2,000.
   * This is NOT the complete course fee.
   * ==========================================
   */

  const registrationFee = 2000;

  /*
   * ==========================================
   * LOCAL STATE
   * ==========================================
   */

  const [screenshot, setScreenshot] = useState<string>('');

  const [paymentState, setPaymentState] = useState<
    'idle' | 'submitted'
  >('idle');

  /*
   * ==========================================
   * ADMIN QR CODE
   * ==========================================
   */

  const qr =
    typeof window !== 'undefined'
      ? localStorage.getItem('evolve_payment_qr')
      : '';

  /*
   * ==========================================
   * HANDLE SCREENSHOT
   * ==========================================
   */

  const handleScreenshot = (file?: File) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error(
        'Please upload a JPG, PNG or WEBP screenshot'
      );
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setScreenshot(String(reader.result));
    };

    reader.readAsDataURL(file);
  };

  /*
   * ==========================================
   * SUBMIT PAYMENT PROOF
   * ==========================================
   */

  const submitPayment = async () => {
    if (!screenshot) {
      toast.error(
        'Please upload the payment screenshot first'
      );
      return;
    }

    const existing = authStore.getRegistration();

    // Student credentials are provisioned securely by an administrator after registration review.
    // No password, OTP, or date-of-birth credential is generated or displayed here.

    /*
     * Registration ID
     */

    const registrationId =
      existing.registrationId ||
      `EVOLVE-2026-${Math.floor(
        1000 + Math.random() * 9000
      )}`;

    /*
     * Payment ID
     */

    const paymentId =
      `PAY-2026-${Math.floor(
        1000 + Math.random() * 9000
      )}`;

    /*
     * ========================================
     * SAVE REGISTRATION
     *
     * ONLY ₹2,000 IS PAID NOW
     * ========================================
     */

    authStore.saveRegistration({
      registrationId,

      paymentId,

      paymentStatus: 'pending',

      registrationStatus: 'completed',

      /*
       * Fixed registration payment
       */
      paymentAmount: registrationFee,
      registrationDate: existing.registrationDate || new Date().toISOString(),

      paymentDate:
        new Date()
          .toISOString()
          .split('T')[0],
    });

    /*
     * ========================================
     * PAYMENT SUBMISSION FOR ADMIN
     * ========================================
     */

    const item = {
      id: paymentId,

      registrationId,

      name:
        existing.fullName || '',

      email:
        existing.email || '',

      phone:
        existing.phone || '',

      /*
       * Selected course
       */
      course:
        course?.name || '',

      courseId,

      /*
       * Exact student selections
       */
      mode,

      duration,

      /*
       * IMPORTANT:
       * Only registration fee is paid
       */
      amount: registrationFee,

      screenshot,

      submittedAt:
        new Date().toISOString(),

      status: 'Pending Review',
    };

    /*
     * ========================================
     * SAVE PAYMENT SUBMISSION
     * ========================================
     */

    const list = JSON.parse(
      localStorage.getItem(
        'evolve_payment_submissions'
      ) || '[]'
    );

    localStorage.setItem(
      'evolve_payment_submissions',
      JSON.stringify([
        item,
        ...list,
      ])
    );

    // Keep a complete registration record for the current frontend demo.
    // Firebase registration persistence is configured in the backend migration stage.
    saveRegistrationRecord({
      ...authStore.getRegistration(),
      id: registrationId,
      registrationId,
      adminStatus: 'Pending Review',
      registrationDate: existing.registrationDate || new Date().toISOString(),
    } as any);

    /*
     * ========================================
     * ADMIN NOTIFICATION
     * ========================================
     */

    localStorage.setItem(
      'evolve_admin_notification',
      JSON.stringify({
        type: 'payment',

        message:
          `Registration payment proof uploaded by ${
            existing.fullName || 'student'
          }`,

        paymentId,

        registrationId,

        amount: registrationFee,

        course:
          course?.name || '',

        mode,

        duration,

        at:
          new Date().toISOString(),
      })
    );

    /*
     * ========================================
     * SHOW SUCCESS STATE
     * ========================================
     */

    setPaymentState('submitted');

    toast.success(
      'Payment proof submitted. Admin has been notified.'
    );

    /*
     * Continue to registration success page
     */

    setTimeout(() => {
      onSuccess();
    }, 900);
  };

  /*
   * ==========================================
   * PAYMENT SUBMITTED SCREEN
   * ==========================================
   */

  if (paymentState === 'submitted') {
    return (
      <motion.div
        className="text-center py-14"
        initial={{
          opacity: 0,
          scale: 0.96,
        }}
        animate={{
          opacity: 1,
          scale: 1,
        }}
      >

        <div className="w-20 h-20 rounded-full bg-brand-soft-strong flex items-center justify-center mx-auto mb-4">

          <CheckCircle2
            className="w-10 h-10 text-primary"
          />

        </div>

        <h3 className="text-xl font-bold mb-2">
          Payment proof submitted
        </h3>

        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Your ₹2,000 registration payment screenshot
          has been sent to the admin for verification.
          Once approved, your receipt will be generated
          and emailed to your registered email address.
        </p>

      </motion.div>
    );
  }

  /*
   * ==========================================
   * MAIN PAYMENT PAGE
   * ==========================================
   */

  return (
    <motion.div
      key="payment-proof"
      initial={{
        opacity: 0,
        x: 30,
      }}
      animate={{
        opacity: 1,
        x: 0,
      }}
      exit={{
        opacity: 0,
        x: -30,
      }}
    >

      {/* =====================================
          HEADER
      ====================================== */}

      <h2 className="section-title text-xl mb-1">
        Pay & Upload Proof
      </h2>

      <p className="text-sm text-muted-foreground mb-6">
        Scan the official Evolve Robotics QR,
        pay the ₹2,000 registration fee, then
        upload your payment screenshot for
        verification.
      </p>


      {/* =====================================
          QR + UPLOAD
      ====================================== */}

      <div className="grid lg:grid-cols-[1fr_1.1fr] gap-6">

        {/* ===================================
            QR PAYMENT
        ==================================== */}

        <div className="rounded-2xl border border-primary/20 bg-brand-soft p-5 text-center">

          <p className="font-bold text-primary mb-3">
            Scan to Pay
          </p>

          {qr ? (

            <img
              src={qr}
              alt="Evolve Robotics payment QR"
              className="w-64 h-64 object-contain bg-white p-3 rounded-2xl mx-auto shadow-sm"
            />

          ) : (

            <div className="w-64 h-64 mx-auto bg-white rounded-2xl border-2 border-dashed border-primary/30 flex items-center justify-center p-6 text-sm text-muted-foreground text-center">

              <div>

                <p>
                  Official payment QR has not
                  been configured yet.
                </p>

                <br />

                <p>
                  Admin → Settings → Upload QR
                </p>

              </div>

            </div>

          )}

          {/* =================================
              FIXED REGISTRATION FEE
          ================================== */}

          <p className="text-xs text-muted-foreground mt-4">

            Registration fee:{' '}

            <b className="text-primary">
              ₹2,000
            </b>

          </p>

        </div>


        {/* ===================================
            UPLOAD SCREENSHOT
        ==================================== */}

        <div className="bg-white border border-border rounded-2xl p-5">

          <h3 className="font-bold mb-1">
            Upload Payment Screenshot
          </h3>

          <p className="text-xs text-muted-foreground mb-4">
            Accepted: JPG, PNG, WEBP.
            This proof will be visible to the admin.
          </p>

          {screenshot ? (

            /* ===============================
               SCREENSHOT PREVIEW
            ================================ */

            <div className="flex flex-col sm:flex-row items-center gap-4">

              <img
                src={screenshot}
                alt="Payment proof preview"
                className="w-28 h-28 rounded-xl object-cover border"
              />

              <div className="flex flex-col gap-2">

                <p className="text-sm font-medium">
                  Payment screenshot selected
                </p>

                <button
                  onClick={() =>
                    setScreenshot('')
                  }
                  className="btn-outline px-4 py-2 text-xs"
                >
                  Replace Screenshot
                </button>

              </div>

            </div>

          ) : (

            /* ===============================
               UPLOAD AREA
            ================================ */

            <label className="upload-zone block cursor-pointer">

              <Upload
                className="w-6 h-6 text-primary mx-auto mb-2"
              />

              <p className="text-sm font-medium">
                Upload payment screenshot
              </p>

              <p className="text-xs text-muted-foreground mt-1">
                Click to choose image
              </p>

              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) =>
                  handleScreenshot(
                    e.target.files?.[0]
                  )
                }
              />

            </label>

          )}

        </div>

      </div>


      {/* =====================================
          NAVIGATION
      ====================================== */}

      <div className="flex justify-between mt-6 pt-4 border-t">

        {/* BACK */}

        <button
          onClick={onBack}
          className="btn-outline px-6 py-2.5 flex items-center gap-2 text-sm"
        >

          <ChevronLeft className="w-4 h-4" />

          Back

        </button>


        {/* SUBMIT */}

        <button
          onClick={submitPayment}
          className="btn-primary px-8 py-3 flex items-center gap-2 text-sm"
        >

          <Receipt className="w-4 h-4" />

          Submit Payment Proof

        </button>

      </div>

    </motion.div>
  );
}

// ────────────────────────────────────────────────
// MAIN REGISTRATION PAGE
// ────────────────────────────────────────────────
export default function RegistrationPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [personalData, setPersonalData] = useState<Partial<PersonalForm>>({});
  const [educationData, setEducationData] = useState<Partial<EducationForm>>({});
  const [courseId, setCourseId] = useState('');
  const [courseMode, setCourseMode] = useState('');
  const [courseDuration, setCourseDuration] = useState('');
  const handlePersonalNext = (data: PersonalForm) => {
    setPersonalData(data);
    authStore.saveRegistration({ ...data, phone: data.phone });
    setCurrentStep(2);
  };
  const handleEducationNext = (data: EducationForm) => {
    setEducationData(data);
    authStore.saveRegistration(data);
    setCurrentStep(3);
  };
  const handleCourseNext = (data: { courseId: string; mode: string; duration: string }) => {
    setCourseId(data.courseId);
    setCourseMode(data.mode);
    setCourseDuration(data.duration);

    authStore.saveRegistration({
      courseId: data.courseId,
      mode: data.mode,
      duration: data.duration,
    });

    setCurrentStep(4);
  };
  const handleDocsNext = () => setCurrentStep(5);
  const handleReviewNext = () => setCurrentStep(6);
  const handlePaymentSuccess = () => {
    const reg = authStore.getRegistration();
    router.push(`/register/success?regId=${reg.registrationId || 'EVOLVE-2026-0001'}&name=${encodeURIComponent(personalData.fullName || '')}&phone=${personalData.phone || ''}&courseId=${courseId}&amount=${reg.paymentAmount || 0}`);
  };
  const handleEdit = (step: number) => setCurrentStep(step);
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-white/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-screen-2xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => router.push('/')}>
            <EvolveBrandLogo className="w-44" />
          </div>
          <button onClick={() => router.push('/')} className="text-sm text-muted-foreground hover:text-primary transition-colors">
            Already registered? Login →
          </button>
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-6 py-10">
        {/* Hero text */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="text-3xl font-extrabold text-foreground mb-2">
            Join <span className="gradient-text">Evolve Robotics</span>
          </h1>
          <p className="text-muted-foreground text-sm">Complete your registration in a few simple steps.</p>
        </motion.div>
        {/* Stepper */}
        <StepIndicator current={currentStep} />
        {/* Step content card */}
        <div className="glass-card rounded-2xl p-6 sm:p-8">
          <AnimatePresence mode="wait">
            {currentStep === 1 && (
              <PersonalStep
                key="personal"
                onNext={handlePersonalNext}
                defaultValues={personalData}
              />
            )}
            {currentStep === 2 && (
              <EducationStep
                key="education"
                onNext={handleEducationNext}
                onBack={() => setCurrentStep(1)}
                defaultValues={educationData}
              />
            )}
            {currentStep === 3 && (
              <CourseStep
                key="course"
                onNext={handleCourseNext}
                onBack={() => setCurrentStep(2)}
                defaultCourseId={courseId}
              />
            )}
            {currentStep === 4 && (
              <DocumentsStep
                key="documents"
                onNext={handleDocsNext}
                onBack={() => setCurrentStep(3)}
              />
            )}
            {currentStep === 5 && (
              <ReviewStep
                key="review"
                onNext={handleReviewNext}
                onBack={() => setCurrentStep(4)}
                onEdit={handleEdit}
                personal={personalData}
                education={educationData}
                courseId={courseId}
                mode={courseMode}
                duration={courseDuration}
              />
            )}
            {currentStep === 6 && (
              <PaymentStep
                key="payment"
                onBack={() => setCurrentStep(5)}
                courseId={courseId}
                mode={courseMode}
                duration={courseDuration}
                onSuccess={handlePaymentSuccess}
              />
            )}
          </AnimatePresence>
        </div>
        <p className="text-center text-xs text-muted-foreground mt-6">
          🔒 Your data is encrypted and secure. We never share your information without consent.
        </p>
      </div>
    </div>
  );
}
