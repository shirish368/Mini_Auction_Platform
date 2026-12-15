import { useState } from 'react';
import { userService } from '../../services';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { storage } from '../../utils/storage';
import { validateProfile } from '../../utils/validators';
import { formatDate } from '../../utils/formatDate';
import { PageHeader } from '../../components/common/PageHeader';
import { Avatar } from '../../components/common/Avatar';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Textarea } from '../../components/common/Textarea';
import { FormField } from '../../components/forms/FormField';
import { PasswordInput } from '../../components/forms/PasswordInput';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { toast } = useToast();

  const [values, setValues] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    city: user?.city || '',
    address: user?.address || '',
  });
  const [errors, setErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwValues, setPwValues] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwError, setPwError] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const errs = validateProfile(values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSavingProfile(true);
    try {
      await updateProfile(values);
      toast.success('Profile details saved.');
    } catch (err) {
      if (err?.fieldErrors) setErrors(err.fieldErrors);
      toast.error(err?.message || 'Unable to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwError('');
    if (!pwValues.currentPassword) {
      setPwError('Enter your current password.');
      return;
    }
    if (pwValues.newPassword.length < 8) {
      setPwError('New password must be at least 8 characters.');
      return;
    }
    if (pwValues.newPassword !== pwValues.confirmPassword) {
      setPwError('New passwords do not match.');
      return;
    }

    setSavingPw(true);
    try {
      const res = await userService.changePassword(pwValues);
      if (res?.token) storage.setToken(res.token);
      setPwValues({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success(res?.message || 'Password updated.');
    } catch (err) {
      setPwError(err?.message || 'Failed to update password.');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile & Settings"
        description="Manage your personal information, shipping address, and account password."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Account Overview Card */}
        <div className="rounded-card border border-line bg-surface p-6 shadow-card h-fit space-y-4">
          <div className="flex items-center gap-4">
            <Avatar name={user?.name} src={user?.avatarUrl} size="xl" />
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-ink truncate">{user?.name}</h2>
              <p className="text-xs text-muted truncate">{user?.email}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Badge tone="brand" className="capitalize">
                  {user?.role}
                </Badge>
                {user?.isVerified && <Badge tone="success">Verified</Badge>}
              </div>
            </div>
          </div>

          <div className="border-t border-line pt-4 space-y-2 text-xs text-muted">
            <div className="flex justify-between">
              <span>Member since</span>
              <strong className="text-ink">{formatDate(user?.createdAt)}</strong>
            </div>
            <div className="flex justify-between">
              <span>City</span>
              <strong className="text-ink">{user?.city || '—'}</strong>
            </div>
          </div>
        </div>

        {/* Forms Column */}
        <div className="lg:col-span-2 space-y-6">
          <form
            onSubmit={handleSaveProfile}
            noValidate
            className="rounded-card border border-line bg-surface p-6 shadow-card space-y-4"
          >
            <h3 className="font-display text-base font-bold text-ink">Personal details</h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField id="prof-name" label="Full name" required error={errors.name}>
                <Input
                  id="prof-name"
                  value={values.name}
                  hasError={Boolean(errors.name)}
                  onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
                />
              </FormField>

              <FormField id="prof-email" label="Email address" required error={errors.email}>
                <Input
                  id="prof-email"
                  type="email"
                  value={values.email}
                  hasError={Boolean(errors.email)}
                  onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
                />
              </FormField>

              <FormField id="prof-phone" label="Phone number" error={errors.phone}>
                <Input
                  id="prof-phone"
                  value={values.phone}
                  hasError={Boolean(errors.phone)}
                  placeholder="+91 98765 43210"
                  onChange={(e) => setValues((v) => ({ ...v, phone: e.target.value }))}
                />
              </FormField>

              <FormField id="prof-city" label="City">
                <Input
                  id="prof-city"
                  value={values.city}
                  placeholder="Bengaluru"
                  onChange={(e) => setValues((v) => ({ ...v, city: e.target.value }))}
                />
              </FormField>
            </div>

            <FormField id="prof-address" label="Shipping / Pickup address">
              <Textarea
                id="prof-address"
                rows={3}
                value={values.address}
                placeholder="Street, locality, city, and PIN code"
                onChange={(e) => setValues((v) => ({ ...v, address: e.target.value }))}
              />
            </FormField>

            <div className="flex justify-end">
              <Button type="submit" variant="primary" isLoading={savingProfile}>
                Save Changes
              </Button>
            </div>
          </form>

          {/* Change Password */}
          <form
            onSubmit={handlePasswordChange}
            noValidate
            className="rounded-card border border-line bg-surface p-6 shadow-card space-y-4"
          >
            <h3 className="font-display text-base font-bold text-ink">Change password</h3>

            {pwError && (
              <p className="rounded-control border border-danger/25 bg-danger-tint px-3 py-2 text-xs font-semibold text-danger">
                {pwError}
              </p>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField id="pw-curr" label="Current password">
                <PasswordInput
                  id="pw-curr"
                  value={pwValues.currentPassword}
                  onChange={(e) =>
                    setPwValues((p) => ({ ...p, currentPassword: e.target.value }))
                  }
                />
              </FormField>
              <FormField id="pw-new" label="New password">
                <PasswordInput
                  id="pw-new"
                  value={pwValues.newPassword}
                  onChange={(e) => setPwValues((p) => ({ ...p, newPassword: e.target.value }))}
                />
              </FormField>
              <FormField id="pw-confirm" label="Confirm password">
                <PasswordInput
                  id="pw-confirm"
                  value={pwValues.confirmPassword}
                  onChange={(e) =>
                    setPwValues((p) => ({ ...p, confirmPassword: e.target.value }))
                  }
                />
              </FormField>
            </div>

            <div className="flex justify-end">
              <Button type="submit" variant="secondary" isLoading={savingPw}>
                Update Password
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
