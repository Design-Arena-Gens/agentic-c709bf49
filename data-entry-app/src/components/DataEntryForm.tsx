'use client';

import {
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { entrySchema, type EntryInput } from '@/lib/validation';

const initialFormState: EntryInput = {
  fullName: '',
  email: '',
  phone: '',
  company: '',
  role: '',
  city: '',
  state: '',
  pinCode: '',
  deadline: '',
  notes: '',
  tags: [],
};

export type DataEntryFormProps = {
  onSubmit: (data: EntryInput) => void;
};

type FormErrors = Partial<Record<keyof EntryInput, string>>;

export function DataEntryForm({ onSubmit }: DataEntryFormProps) {
  const [formData, setFormData] = useState<EntryInput>(initialFormState);
  const [errors, setErrors] = useState<FormErrors>({});
  const [tagDraft, setTagDraft] = useState('');

  const handleChange = (field: keyof EntryInput) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value;
      setFormData((old) => ({ ...old, [field]: value }));
    };

  const handleAddTag = () => {
    const trimmed = tagDraft.trim();
    if (!trimmed || formData.tags.includes(trimmed)) {
      setTagDraft('');
      return;
    }

    setFormData((old) => ({ ...old, tags: [...old.tags, trimmed] }));
    setTagDraft('');
  };

  const handleTagKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleAddTag();
    }
  };

  const removeTag = (tag: string) => {
    setFormData((old) => ({ ...old, tags: old.tags.filter((current) => current !== tag) }));
  };

  const validate = (data: EntryInput) => {
    const parsed = entrySchema.safeParse({
      ...data,
      email: data.email?.trim() || '',
      notes: data.notes?.trim() || '',
    });

    if (!parsed.success) {
      const issueMap: FormErrors = {};
      parsed.error.issues.forEach((issue) => {
        const path = issue.path[0] as keyof EntryInput;
        issueMap[path] = issue.message;
      });
      setErrors(issueMap);
      return null;
    }

    setErrors({});
    return parsed.data;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const valid = validate(formData);
    if (!valid) {
      return;
    }

    onSubmit(valid);
    setFormData(initialFormState);
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      <div className="form-grid">
        <label className="field">
          <span>पूरा नाम *</span>
          <input
            type="text"
            value={formData.fullName}
            onChange={handleChange('fullName')}
            placeholder="उदा. राम कुमार"
            required
          />
          {errors.fullName && <small>{errors.fullName}</small>}
        </label>

        <label className="field">
          <span>ईमेल</span>
          <input
            type="email"
            value={formData.email ?? ''}
            onChange={handleChange('email')}
            placeholder="name@example.com"
          />
          {errors.email && <small>{errors.email}</small>}
        </label>

        <label className="field">
          <span>मोबाइल नंबर *</span>
          <input
            type="tel"
            value={formData.phone}
            onChange={handleChange('phone')}
            placeholder="98765 43210"
            required
          />
          {errors.phone && <small>{errors.phone}</small>}
        </label>

        <label className="field">
          <span>कंपनी *</span>
          <input
            type="text"
            value={formData.company}
            onChange={handleChange('company')}
            placeholder="कंपनी का नाम"
            required
          />
          {errors.company && <small>{errors.company}</small>}
        </label>

        <label className="field">
          <span>भूमिका *</span>
          <input
            type="text"
            value={formData.role}
            onChange={handleChange('role')}
            placeholder="उदा. प्रोजेक्ट मैनेजर"
            required
          />
          {errors.role && <small>{errors.role}</small>}
        </label>

        <label className="field">
          <span>शहर *</span>
          <input
            type="text"
            value={formData.city}
            onChange={handleChange('city')}
            placeholder="उदा. जयपुर"
            required
          />
          {errors.city && <small>{errors.city}</small>}
        </label>

        <label className="field">
          <span>राज्य *</span>
          <input
            type="text"
            value={formData.state}
            onChange={handleChange('state')}
            placeholder="उदा. राजस्थान"
            required
          />
          {errors.state && <small>{errors.state}</small>}
        </label>

        <label className="field">
          <span>पिनकोड *</span>
          <input
            type="text"
            value={formData.pinCode}
            onChange={handleChange('pinCode')}
            placeholder="302001"
            required
          />
          {errors.pinCode && <small>{errors.pinCode}</small>}
        </label>

        <label className="field">
          <span>अंतिम तिथि *</span>
          <input
            type="date"
            value={formData.deadline}
            onChange={handleChange('deadline')}
            required
          />
          {errors.deadline && <small>{errors.deadline}</small>}
        </label>

        <label className="field field-notes">
          <span>नोट्स</span>
          <textarea
            value={formData.notes ?? ''}
            onChange={handleChange('notes')}
            placeholder="कैसे डेटा का उपयोग करना है"
            rows={4}
          />
          {errors.notes && <small>{errors.notes}</small>}
        </label>
      </div>

      <div className="tags-wrapper">
        <div className="field">
          <span>टैग जोड़ें</span>
          <div className="tags-input">
            <input
              type="text"
              value={tagDraft}
              onChange={(event) => setTagDraft(event.target.value)}
              onKeyDown={handleTagKeyDown}
              placeholder="उदा. हाई-प्रायोरिटी"
            />
            <button type="button" onClick={handleAddTag}>
              जोड़ें
            </button>
          </div>
        </div>
        <div className="tags-list">
          {formData.tags.map((tag) => (
            <button key={tag} type="button" onClick={() => removeTag(tag)}>
              {tag} ✕
            </button>
          ))}
        </div>
      </div>

      <div className="actions">
        <button type="submit">फॉर्म सेव करें</button>
      </div>
    </form>
  );
}
