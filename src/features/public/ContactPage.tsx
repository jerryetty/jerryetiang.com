import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiClient } from '../../lib/api/client';
import { ApiRequestError } from '../../mocks/store';
import { ApiErrorDetail, Service } from '../../types';
import { validateEnquiryInput } from '../../lib/validation';
import { SeoHead } from '../../components/layout/SeoHead';
import { FormField } from '../../components/ui/FormField';
import { Select, TextInput, Textarea } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';

export const ContactPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const linkedServiceId = searchParams.get('service') || '';

  const [services, setServices] = useState<Service[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subjectCategory, setSubjectCategory] = useState('Advisory');
  const [organisation, setOrganisation] = useState('');
  const [telephone, setTelephone] = useState('');
  const [serviceId, setServiceId] = useState(linkedServiceId);
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [fieldErrors, setFieldErrors] = useState<ApiErrorDetail>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [serverError, setServerError] = useState<{ message: string; requestId?: string } | null>(null);
  const [receiptRef, setReceiptRef] = useState<string | null>(null);
  const [cooldownUntil, setCooldownUntil] = useState<number>(0);

  useEffect(() => {
    apiClient.getServices().then((res) => {
      setServices(res.items);
      if (linkedServiceId) setServiceId(linkedServiceId);
    });
  }, [linkedServiceId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Date.now() < cooldownUntil) {
      setStatus('error');
      setServerError({ message: 'Please wait a few seconds before submitting another enquiry.' });
      return;
    }

    const clientErrors = validateEnquiryInput({
      name,
      email,
      subject_category: subjectCategory,
      message,
      honeypot,
    });
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setStatus('error');
      setServerError({ message: 'Please review the highlighted fields before submitting.' });
      return;
    }

    setFieldErrors({});
    setServerError(null);
    setStatus('submitting');

    try {
      const res = await apiClient.submitEnquiry({
        name,
        email,
        subject_category: subjectCategory,
        message,
        organisation: organisation || undefined,
        telephone: telephone || undefined,
        service_id: serviceId || undefined,
        honeypot,
      });
      setStatus('success');
      setReceiptRef(res.reference_id);
      setCooldownUntil(Date.now() + 10000);
      setName('');
      setEmail('');
      setOrganisation('');
      setTelephone('');
      setMessage('');
    } catch (err) {
      setStatus('error');
      if (err instanceof ApiRequestError) {
        setFieldErrors(err.envelope.error.details ?? {});
        setServerError({
          message: err.envelope.error.message,
          requestId: err.envelope.error.request_id,
        });
      } else {
        setServerError({ message: 'Unable to submit enquiry right now. Please try again.' });
      }
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-14">
      <SeoHead
        title="Contact — Dr. Jerry R. Etiang"
        description="Submit a structured advisory, research, speaking, or general enquiry."
        canonicalPath="/contact"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5">
          <p className="text-xs uppercase tracking-[0.14em] text-slate-500">Direct Correspondence</p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl sm:text-5xl font-semibold text-slate-900">
            Contact & Enquiries
          </h1>
          <p className="mt-4 text-base text-slate-600 leading-relaxed">
            Use this form for advisory commissions, independent research collaborations, executive briefings, or media requests. Validated submissions are logged in the CMS enquiry queue.
          </p>
        </div>

        <div className="lg:col-span-7">
          {status === 'success' && (
            <Alert
              tone="success"
              title="Enquiry received"
              description="Your enquiry has been recorded and routed for review."
              requestId={receiptRef ?? undefined}
              className="mb-6"
            />
          )}

          {status === 'error' && serverError && (
            <Alert
              tone="error"
              title="Submission could not be completed"
              description={serverError.message}
              requestId={serverError.requestId}
              className="mb-6"
            />
          )}

          <form onSubmit={handleSubmit} noValidate className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8 space-y-5">
            {/* Anti-spam honeypot field */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="company-website-hp">Leave this field empty</label>
              <input
                id="company-website-hp"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <FormField label="Full Name" htmlFor="enq-name" required error={fieldErrors.name}>
                <TextInput
                  id="enq-name"
                  value={name}
                  hasError={Boolean(fieldErrors.name)}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                />
              </FormField>

              <FormField label="Email Address" htmlFor="enq-email" required error={fieldErrors.email}>
                <TextInput
                  id="enq-email"
                  type="email"
                  value={email}
                  hasError={Boolean(fieldErrors.email)}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@organisation.org"
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <FormField
                label="Subject Category"
                htmlFor="enq-category"
                required
                error={fieldErrors.subject_category}
              >
                <Select
                  id="enq-category"
                  value={subjectCategory}
                  onChange={(e) => setSubjectCategory(e.target.value)}
                >
                  <option value="Advisory">Advisory</option>
                  <option value="Research Collaboration">Research Collaboration</option>
                  <option value="Speaking / Briefing">Speaking / Briefing</option>
                  <option value="Press / Publications">Press / Publications</option>
                  <option value="General">General</option>
                </Select>
              </FormField>

              <FormField label="Related Service (Optional)" htmlFor="enq-service">
                <Select
                  id="enq-service"
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                >
                  <option value="">None specified</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </Select>
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <FormField label="Organisation (Optional)" htmlFor="enq-org">
                <TextInput
                  id="enq-org"
                  value={organisation}
                  onChange={(e) => setOrganisation(e.target.value)}
                  placeholder="Institution or company"
                />
              </FormField>

              <FormField label="Telephone (Optional)" htmlFor="enq-phone">
                <TextInput
                  id="enq-phone"
                  type="tel"
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                  placeholder="+44 ..."
                />
              </FormField>
            </div>

            <FormField label="Message" htmlFor="enq-message" required error={fieldErrors.message}>
              <Textarea
                id="enq-message"
                rows={5}
                value={message}
                hasError={Boolean(fieldErrors.message)}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Outline your scope, timeframe, and objectives..."
              />
            </FormField>

            <div className="pt-2 flex items-center justify-between gap-4">
              <p className="text-xs text-slate-500">
                Required fields are marked with *.
              </p>
              <Button type="submit" loading={status === 'submitting'}>
                Send Enquiry
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
