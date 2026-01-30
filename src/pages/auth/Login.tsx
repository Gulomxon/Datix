import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import Button from '../../components/common/Button.tsx';
import Input from '../../components/common/Input.tsx';
import DemoDropdown from '../../components/common/DemoDropdown.tsx';
import LanguageSwitcher from '../../components/common/LanguageSwitcher.tsx';
import { useAuth } from '../../hooks/useAuth.ts';
import { useTranslation } from '../../hooks/useTranslation.ts';
import { rolesList } from '../../data/roles.ts';
import { ROUTES } from '../../utils/constants.ts';
import type { Role } from '../../types/user.ts';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { t, language, setLanguage } = useTranslation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [demoRole, setDemoRole] = useState<Role>('user');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username || !password) {
      setError('Please fill in all fields');
      return;
    }

    setIsLoading(true);

    try {
      await login(username, password, demoRole);
      navigate(ROUTES.DASHBOARD);
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const roleOptions = rolesList.map(role => ({
    value: role.value,
    label: t(`roles.${role.value}`)
  }));

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {/* Language Switcher */}
        <div className="flex justify-end mb-6">
          <LanguageSwitcher
            currentLanguage={language}
            onLanguageChange={setLanguage}
          />
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          {/* Logo & Title */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mb-4">
              <Building2 className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">{t('common.appName')}</h1>
            <p className="text-gray-600 mt-1">{t('common.appDescription')}</p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              type="text"
              placeholder={t('auth.username')}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              fullWidth
              disabled={isLoading}
            />

            <Input
              type="password"
              placeholder={t('auth.password')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
              disabled={isLoading}
            />

            {/* Forgot Password & Sign Up */}
            <div className="flex items-center justify-between text-sm">
              <a
                href={ROUTES.FORGOT_PASSWORD}
                className="text-indigo-600 hover:text-indigo-700 flex items-center"
              >
                <span className="mr-1">ℹ️</span>
                {t('auth.forgotPassword')}
              </a>
              <a
                href={ROUTES.REGISTER}
                className="text-indigo-600 hover:text-indigo-700"
              >
                {t('auth.signUp')}
              </a>
            </div>

            {/* Sign In Button */}
            <Button
              type="submit"
              variant="primary"
              fullWidth
              disabled={isLoading}
            >
              {isLoading ? t('common.loading') : t('auth.login')}
            </Button>

            {/* Error Message */}
            {error && (
              <div className="text-red-600 text-sm text-center bg-red-50 py-2 rounded-lg">
                {error}
              </div>
            )}

            {/* Demo Role Selector */}
            <div className="pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-600 mb-3">
                {t('auth.demoRole')}
              </p>
              <DemoDropdown
                options={roleOptions}
                value={demoRole}
                onChange={(value) => setDemoRole(value as Role)}
                placeholder={t('auth.selectDemoRole')}
                fullWidth
              />
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;