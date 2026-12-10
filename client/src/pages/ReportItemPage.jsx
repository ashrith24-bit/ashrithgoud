import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Camera,
  CheckCircle2,
  Compass,
  Lock,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotifications } from '../context/NotificationContext.jsx';
import { apiRequest } from '../services/apiClient.js';
import { uploadItemImage } from '../services/firebase.js';
import { ITEM_CATEGORIES } from '../utils/formatters.js';

function defaultLocalDatetime() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
}

export default function ReportItemPage({ onRequireAuth }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isFirebaseEnabled } = useAuth();
  const { refreshNotifications } = useNotifications();

  const initialType = searchParams.get('type') === 'found' ? 'found' : 'lost';
  const [type, setType] = useState(initialType);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(ITEM_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [eventDate, setEventDate] = useState(defaultLocalDatetime());
  const [locationLabel, setLocationLabel] = useState('');
  const [locationArea, setLocationArea] = useState('');
  const [coords, setCoords] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [secretClue, setSecretClue] = useState('');
  const [challengeQuestion, setChallengeQuestion] = useState('');
  const [aiPreview, setAiPreview] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [resultBanner, setResultBanner] = useState(null);

  useEffect(() => {
    const paramType = searchParams.get('type');
    if (paramType === 'lost' || paramType === 'found') {
      setType(paramType);
    }
  }, [searchParams]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be smaller than 5 MB.');
      return;
    }
    setError('');
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        });
        if (!locationLabel) {
          setLocationLabel('Current GPS Pin');
        }
      },
      () => setError('Could not retrieve GPS location. Please enter a landmark manually.')
    );
  };

  const handlePreviewAi = async () => {
    if (isFirebaseEnabled && !user) {
      onRequireAuth?.();
      return;
    }
    setAnalyzing(true);
    setError('');
    try {
      const imageUrl = imageFile
        ? await uploadItemImage(imageFile, user?.uid || 'preview')
        : imagePreview;
      const res = await apiRequest('/api/items/analyze', {
        method: 'POST',
        body: JSON.stringify({ title, category, description, imageUrl }),
      });
      setAiPreview(res.aiProfile);
    } catch (err) {
      setError(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isFirebaseEnabled && !user) {
      onRequireAuth?.();
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const uploadedImageUrl = imageFile
        ? await uploadItemImage(imageFile, user?.uid || 'anon')
        : imagePreview;

      const payload = {
        type,
        title,
        category,
        description,
        eventDate: new Date(eventDate).toISOString(),
        imageUrl: uploadedImageUrl,
        location: {
          label: locationLabel,
          area: locationArea,
          ...(coords ? { lat: coords.lat, lng: coords.lng } : {}),
        },
        secretClue: type === 'found' ? secretClue : '',
        challengeQuestions:
          type === 'found' && challengeQuestion.trim() ? [challengeQuestion.trim()] : [],
      };

      const res = await apiRequest('/api/items', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      await refreshNotifications();
      setResultBanner({
        item: res.item,
        matchesFound: res.matchesFound || 0,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (resultBanner) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-lg p-8 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-900">
          {resultBanner.item.type === 'lost' ? 'Lost' : 'Found'} Report Logged!
        </h2>
        <p className="text-sm text-slate-600">
          FindIt AI analyzed <strong>{resultBanner.item.title}</strong> and immediately scanned
          active reports across image traits, text, date, and location.
        </p>
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm font-semibold">
          {resultBanner.matchesFound > 0
            ? `Detective Alert: ${resultBanner.matchesFound} potential match(es) detected!`
            : 'No high-confidence matches yet — we will notify you automatically as soon as a matching report arrives.'}
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/matches')}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold"
          >
            View Matches
          </button>
          <button
            type="button"
            onClick={() => {
              setResultBanner(null);
              setTitle('');
              setDescription('');
              setImageFile(null);
              setImagePreview('');
              setSecretClue('');
              setChallengeQuestion('');
              setAiPreview(null);
            }}
            className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-semibold"
          >
            Report Another Item
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-slate-900">
          File a Lost or Found Report
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Rich photos and specific details help FindIt AI uncover high-confidence matches fast.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6"
      >
        {/* Type Switcher */}
        <div className="grid grid-cols-2 gap-3 p-1.5 bg-slate-100 rounded-2xl">
          <button
            type="button"
            onClick={() => setType('lost')}
            className={`py-2.5 rounded-xl text-sm font-bold transition ${
              type === 'lost'
                ? 'bg-rose-600 text-white shadow'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            I Lost an Item
          </button>
          <button
            type="button"
            onClick={() => setType('found')}
            className={`py-2.5 rounded-xl text-sm font-bold transition ${
              type === 'found'
                ? 'bg-teal-600 text-white shadow'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            I Found an Item
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
          </div>
        )}

        {/* Photo Upload */}
        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-2">
            Item Photo (for AI Visual Matching)
          </label>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <label className="w-full sm:w-48 h-36 rounded-2xl border-2 border-dashed border-slate-300 hover:border-amber-500 bg-slate-50 flex flex-col items-center justify-center cursor-pointer overflow-hidden transition">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center px-3">
                  <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                  <span className="text-xs font-medium text-slate-600">
                    Upload JPG / PNG / WebP
                  </span>
                </div>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>

            <div className="flex-1 space-y-2 text-xs text-slate-600">
              <p className="flex items-center gap-1.5 font-medium text-slate-800">
                <Camera className="w-4 h-4 text-amber-500" />
                Clear photos improve match accuracy
              </p>
              <p>
                {type === 'lost'
                  ? 'Upload a past photo of the item or a close reference photo if you have one.'
                  : 'Photograph the outer item clearly, while keeping hidden contents or serial numbers private below.'}
              </p>
              <button
                type="button"
                onClick={handlePreviewAi}
                disabled={analyzing || (!title && !description && !imagePreview)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 font-semibold transition disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {analyzing ? 'Extracting traits...' : 'Preview AI Trait Extraction'}
              </button>
            </div>
          </div>

          {aiPreview && (
            <div className="mt-3 p-3.5 rounded-xl bg-slate-900 text-slate-100 text-xs space-y-1.5">
              <p className="font-semibold text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Extracted Detective Profile ({aiPreview.analysisSource})
              </p>
              <p>
                <strong>Colors:</strong> {(aiPreview.colors || []).join(', ')} |{' '}
                <strong>Brand:</strong> {aiPreview.brand || 'Unidentified'}
              </p>
              <p>
                <strong>Tags:</strong> {(aiPreview.tags || []).join(', ')}
              </p>
            </div>
          )}
        </div>

        {/* Title & Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">
              Item Title *
            </label>
            <input
              type="text"
              required
              minLength={3}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Navy Hydro Flask with National Park Stickers"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">
              Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
            >
              {ITEM_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-1.5">
            Detailed Description *
          </label>
          <textarea
            rows={3}
            required
            minLength={8}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe color, brand, scratches, stickers, case, or distinctive features..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
          />
        </div>

        {/* Date & Location */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">
              {type === 'lost' ? 'Date & Time Lost *' : 'Date & Time Found *'}
            </label>
            <input
              type="datetime-local"
              required
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">
              Area / Neighborhood / Campus Zone
            </label>
            <input
              type="text"
              value={locationArea}
              onChange={(e) => setLocationArea(e.target.value)}
              placeholder="e.g., North Campus, Downtown"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-sm font-semibold text-slate-800">
              Specific Landmark / Address *
            </label>
            <button
              type="button"
              onClick={handleUseGps}
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900"
            >
              <Compass className="w-3.5 h-3.5" />
              {coords ? `GPS Pinned (${coords.lat}, ${coords.lng})` : 'Attach Current GPS'}
            </button>
          </div>
          <input
            type="text"
            required
            minLength={2}
            value={locationLabel}
            onChange={(e) => setLocationLabel(e.target.value)}
            placeholder="e.g., Engineering Library Coffee Kiosk"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
          />
        </div>

        {/* Private Verification Clue for Found Items */}
        {type === 'found' && (
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Lock className="w-4 h-4 text-amber-600" />
              Private Ownership Verification Clue (Hidden from Public)
            </div>
            <p className="text-xs text-slate-600">
              Record a detail only the real owner would know (e.g., lock screen wallpaper, cards
              inside wallet, initials under bottle boot). Never shown publicly.
            </p>
            <input
              type="text"
              value={secretClue}
              onChange={(e) => setSecretClue(e.target.value)}
              placeholder="Hidden detail (e.g., Blue metro card + dog Polaroid inside)"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
            <input
              type="text"
              value={challengeQuestion}
              onChange={(e) => setChallengeQuestion(e.target.value)}
              placeholder="Optional question for claimant (e.g., What photo is tucked inside?)"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold shadow-md transition disabled:opacity-60"
          >
            {submitting
              ? 'Analyzing & Scanning for Matches...'
              : `Submit ${type === 'lost' ? 'Lost' : 'Found'} Report & Run AI Match`}
          </button>
        </div>
      </form>
    </div>
  );
}
