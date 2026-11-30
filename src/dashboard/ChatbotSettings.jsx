import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import {
  FaRobot,
  FaSave,
  FaVial,
  FaEye,
  FaEyeSlash,
  FaKey,
  FaInfoCircle,
  FaCheckCircle,
  FaExclamationTriangle,
  FaTrash,
} from 'react-icons/fa';
import { apiUrl } from '../utils/constants';

const MODEL_OPTIONS = {
  Gemini: [
    'gemini-2.0-flash',
    'gemini-2.5-flash',
    'gemini-1.5-flash',
    'gemini-1.5-pro',
  ],
  OpenRouter: [
    'openai/gpt-4o-mini',
    'openai/gpt-4o',
    'anthropic/claude-3.5-sonnet',
    'google/gemini-2.0-flash-001',
    'meta-llama/llama-3.1-70b-instruct',
    'deepseek/deepseek-chat',
  ],
};

const DEFAULT_SETTINGS = {
  enabled: false,
  provider: 'Gemini',
  model: 'gemini-2.0-flash',
  apiKey: '',
  clearApiKey: false,
  temperature: 0.6,
  maxTokens: 1024,
  systemPrompt: '',
  apiKeyMasked: null,
  hasApiKey: false,
  updatedAt: null,
};

const buildPayload = (settings) => ({
  enabled: Boolean(settings.enabled),
  provider: settings.provider,
  model: settings.model?.trim() || MODEL_OPTIONS[settings.provider][0],
  apiKey: settings.apiKey?.trim() || '',
  clearApiKey: Boolean(settings.clearApiKey),
  temperature: Number(settings.temperature),
  maxTokens: Number(settings.maxTokens),
  systemPrompt: settings.systemPrompt?.trim() || '',
});

const ChatbotSettings = () => {
  const { token } = useSelector((state) => state.auth);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [showKey, setShowKey] = useState(false);

  const authHeaders = useMemo(
    () => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }),
    [token]
  );

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${apiUrl}/AdminChatbotSettings`, {
        headers: authHeaders,
      });

      const result = data?.data;
      if (!result) throw new Error('empty response');

      setSettings({
        ...DEFAULT_SETTINGS,
        ...result,
        apiKey: '',
        clearApiKey: false,
        temperature: Number(result.temperature ?? 0.6),
        maxTokens: Number(result.maxTokens ?? 1024),
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'تعذر تحميل إعدادات المساعد');
    } finally {
      setLoading(false);
    }
  }, [authHeaders]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleChange = (field, value) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
  };

  const handleProviderChange = (provider) => {
    setSettings((prev) => ({
      ...prev,
      provider,
      model: MODEL_OPTIONS[provider][0],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await axios.put(
        `${apiUrl}/AdminChatbotSettings`,
        buildPayload(settings),
        { headers: authHeaders }
      );

      toast.success(data?.message || 'تم حفظ الإعدادات بنجاح');
      setSettings((prev) => ({
        ...prev,
        ...data?.data,
        apiKey: '',
        clearApiKey: false,
      }));
    } catch (error) {
      toast.error(error.response?.data?.message || 'تعذر حفظ الإعدادات');
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    try {
      const { data } = await axios.post(
        `${apiUrl}/AdminChatbotSettings/Test`,
        buildPayload(settings),
        { headers: authHeaders }
      );

      toast.success(data?.message || 'الاتصال ناجح');
    } catch (error) {
      toast.error(error.response?.data?.message || 'فشل اختبار الاتصال');
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-light-50">
        <div className="h-12 w-12 animate-spin rounded-full border-t-2 border-b-2 border-primary-500" />
      </div>
    );
  }

  const models = MODEL_OPTIONS[settings.provider] || MODEL_OPTIONS.Gemini;

  return (
    <div dir="rtl" className="min-h-screen bg-light-50 p-4 sm:p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-light-900">
              <FaRobot className="text-primary-500" />
              إعدادات المساعد الذكي
            </h1>
            <p className="mt-1 text-sm text-light-600">
              اضبط مزوّد الذكاء الاصطناعي الذي يستخدمه مساعد المتجر للإجابة عن المنتجات والأسعار.
            </p>
          </div>
          <span
            className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${
              settings.enabled
                ? 'bg-green-50 text-green-700'
                : 'bg-light-200 text-light-700'
            }`}
          >
            {settings.enabled ? <FaCheckCircle /> : <FaInfoCircle />}
            {settings.enabled ? 'المساعد مفعّل' : 'المساعد متوقف'}
          </span>
        </div>

        <section className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between gap-4 rounded-xl border border-light-200 p-4">
            <div>
              <h2 className="font-semibold text-light-900">تشغيل المساعد الذكي</h2>
              <p className="mt-1 text-xs leading-relaxed text-light-600">
                عند الإيقاف يعود المتجر إلى الردود التلقائية الأساسية.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.enabled}
              onClick={() => handleChange('enabled', !settings.enabled)}
              className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                settings.enabled ? 'bg-primary-500' : 'bg-light-300'
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                  settings.enabled ? 'start-6' : 'start-1'
                }`}
              />
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-light-800">مزوّد الخدمة</label>
              <select
                value={settings.provider}
                onChange={(e) => handleProviderChange(e.target.value)}
                className="w-full rounded-lg border border-light-300 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="Gemini">Google Gemini</option>
                <option value="OpenRouter">OpenRouter</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-light-800">اسم النموذج</label>
              <input
                type="text"
                list="chatbot-models"
                value={settings.model || ''}
                onChange={(e) => handleChange('model', e.target.value)}
                placeholder={models[0]}
                className="w-full rounded-lg border border-light-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <datalist id="chatbot-models">
                {models.map((model) => (
                  <option key={model} value={model} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-light-800">
              <FaKey className="text-primary-500" />
              مفتاح API
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={settings.apiKey || ''}
                  onChange={(e) => handleChange('apiKey', e.target.value)}
                  placeholder={settings.hasApiKey ? settings.apiKeyMasked || 'مفتاح محفوظ' : 'أدخل المفتاح هنا'}
                  autoComplete="off"
                  className="w-full rounded-lg border border-light-300 px-4 py-2.5 pe-12 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((value) => !value)}
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-light-500 hover:text-primary-500"
                  aria-label={showKey ? 'إخفاء المفتاح' : 'إظهار المفتاح'}
                >
                  {showKey ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {settings.hasApiKey && (
                <label className="flex items-center gap-2 rounded-lg border border-light-200 px-3 py-2 text-xs text-light-700">
                  <input
                    type="checkbox"
                    checked={settings.clearApiKey}
                    onChange={(e) => handleChange('clearApiKey', e.target.checked)}
                    className="accent-primary-500"
                  />
                  <FaTrash className="text-danger-500" />
                  إزالة المفتاح المحفوظ
                </label>
              )}
            </div>
            <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-light-500">
              <FaExclamationTriangle className="mt-0.5 shrink-0 text-amber-500" />
              يُحفظ المفتاح على الخادم ولا يُعرض كاملاً مرة أخرى. اترك الحقل فارغاً للاحتفاظ بالمفتاح الحالي.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-medium text-light-800">حرارة الإجابة</label>
                <span className="rounded-md bg-primary-50 px-2 py-0.5 text-xs font-bold text-primary-600">
                  {Number(settings.temperature).toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={settings.temperature}
                onChange={(e) => handleChange('temperature', Number(e.target.value))}
                className="w-full accent-primary-500"
              />
              <div className="mt-1 flex justify-between text-[11px] text-light-500">
                <span>دقيق</span>
                <span>متوازن</span>
                <span>إبداعي</span>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-light-800">أقصى عدد رموز</label>
              <input
                type="number"
                min="64"
                max="8192"
                step="64"
                value={settings.maxTokens}
                onChange={(e) => handleChange('maxTokens', Number(e.target.value))}
                className="w-full rounded-lg border border-light-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-sm font-medium text-light-800">
              تعليمات إضافية للمساعد <span className="text-light-500">(اختياري)</span>
            </label>
            <textarea
              rows={4}
              value={settings.systemPrompt || ''}
              onChange={(e) => handleChange('systemPrompt', e.target.value)}
              placeholder="مثال: فضّل Products ذات التقييم الأعلى واذكر دائماً السعر بعد الخصم..."
              className="w-full resize-y rounded-lg border border-light-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 border-t border-light-200 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleTest}
              disabled={testing || saving}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-primary-500 px-5 py-2.5 text-sm font-medium text-primary-600 transition-colors hover:bg-primary-50 disabled:opacity-50"
            >
              <FaVial />
              {testing ? 'جارٍ الاختبار...' : 'اختبار الاتصال'}
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || testing}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-600 disabled:opacity-50"
            >
              <FaSave />
              {saving ? 'جارٍ الحفظ...' : 'حفظ الإعدادات'}
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-primary-100 bg-primary-50/60 p-5 text-sm leading-relaxed text-light-700">
          <h2 className="mb-2 flex items-center gap-2 font-semibold text-light-900">
            <FaInfoCircle className="text-primary-500" />
            كيف يعمل المساعد؟
          </h2>
          <p>
            يعتمد المساعد على منتجات المتجر واسماء العلامات التجارية والفئات والأسعار الحالية،
            ويجيب بالعربية أو الإنجليزية حسب لغة السؤال. إذا تعذّر الاتصال بمزوّد الذكاء الاصطناعي
            أو كان المساعد متوقفاً، يعود المتجر تلقائياً إلى الردود التلقائية المعتادة.
          </p>
        </section>
      </div>
    </div>
  );
};

export default ChatbotSettings;
