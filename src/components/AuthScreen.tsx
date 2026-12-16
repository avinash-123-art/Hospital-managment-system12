import React, {useState} from 'react';
import {ShieldCheck, Stethoscope, Lock, ArrowRight, UserPlus} from 'lucide-react';
import {api, setAuthToken} from '../api/client';
import type {BootstrapStatus, PublicUser} from '../types/hospital';

interface AuthScreenProps {
  bootstrapStatus: BootstrapStatus;
  onAuthenticated: (user: PublicUser) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({bootstrapStatus, onAuthenticated}) => {
  const [fullName, setFullName] = useState('Hospital Administrator');
  const [email, setEmail] = useState('admin@medicare.local');
  const [password, setPassword] = useState('');
  const [includeStarterRoles, setIncludeStarterRoles] = useState(true);
  const [doctorEmail, setDoctorEmail] = useState('doctor@medicare.local');
  const [doctorPassword, setDoctorPassword] = useState('');
  const [receptionistEmail, setReceptionistEmail] = useState('reception@medicare.local');
  const [receptionistPassword, setReceptionistPassword] = useState('');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await api.bootstrapAdmin({
        fullName,
        email,
        password,
        ...(includeStarterRoles
          ? {
              doctorEmail,
              doctorPassword,
              receptionistEmail,
              receptionistPassword,
            }
          : {}),
      });
      setAuthToken(result.token);
      onAuthenticated(result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to initialize hospital workspace.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await api.login(loginEmail, loginPassword);
      setAuthToken(result.token);
      onAuthenticated(result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Left Institutional Panel */}
      <div className="lg:w-[46%] bg-blue-900 text-white p-8 lg:p-14 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center">
              <Stethoscope className="w-5 h-5 text-blue-100" />
            </div>
            <span className="text-xl font-semibold tracking-tight">MediCare</span>
          </div>

          <div className="mt-14 max-w-md">
            <p className="text-sm font-medium text-blue-200">
              Hospital Management System
            </p>
            <h1 className="mt-3 text-3xl lg:text-4xl font-bold leading-tight text-white">
              Coordinated clinical care, scheduling, and billing in one workspace.
            </h1>
            <p className="mt-4 text-base text-blue-100/90 leading-relaxed">
              Built with role-based access control for hospital administrators, physicians, and
              front-desk reception teams.
            </p>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 border-t border-white/15">
          <div>
            <p className="text-sm font-semibold text-white">Administrator</p>
            <p className="mt-1 text-xs text-blue-200 leading-relaxed">
              Full oversight of staff, doctors, departments, records, and invoicing.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Doctor</p>
            <p className="mt-1 text-xs text-blue-200 leading-relaxed">
              Consultation schedule, visit diagnoses, clinical notes, and prescriptions.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Receptionist</p>
            <p className="mt-1 text-xs text-blue-200 leading-relaxed">
              Patient intake, conflict-free appointment booking, and payment collection.
            </p>
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-8">
          {!bootstrapStatus.initialized ? (
            <>
              <div className="flex items-center gap-2.5 text-blue-700 text-sm font-medium">
                <UserPlus className="w-4 h-4" />
                <span>First-Run Workspace Setup</span>
              </div>
              <h2 className="mt-2 text-2xl font-bold text-slate-900">
                Create Administrator Account
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Set your primary hospital administrator credentials. Passwords are hashed on the
                server before storage.
              </p>

              {error && (
                <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-800">
                  {error}
                </div>
              )}

              <form onSubmit={handleBootstrap} className="mt-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Administrator Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    placeholder="Hospital Administrator"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Administrator Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    placeholder="admin@medicare.local"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Administrator Password (min 6 characters)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    placeholder="Create a secure password"
                  />
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeStarterRoles}
                      onChange={(e) => setIncludeStarterRoles(e.target.checked)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                    />
                    <span className="font-medium">
                      Also set up Doctor & Receptionist test accounts
                    </span>
                  </label>

                  {includeStarterRoles && (
                    <div className="mt-3 space-y-3 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-xs font-medium text-slate-600 mb-1">
                            Doctor Email
                          </label>
                          <input
                            type="email"
                            value={doctorEmail}
                            onChange={(e) => setDoctorEmail(e.target.value)}
                            className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-600 mb-1">
                            Doctor Password
                          </label>
                          <input
                            type="password"
                            minLength={6}
                            value={doctorPassword}
                            onChange={(e) => setDoctorPassword(e.target.value)}
                            placeholder="Optional (min 6)"
                            className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-xs font-medium text-slate-600 mb-1">
                            Receptionist Email
                          </label>
                          <input
                            type="email"
                            value={receptionistEmail}
                            onChange={(e) => setReceptionistEmail(e.target.value)}
                            className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-600 mb-1">
                            Receptionist Password
                          </label>
                          <input
                            type="password"
                            minLength={6}
                            value={receptionistPassword}
                            onChange={(e) => setReceptionistPassword(e.target.value)}
                            placeholder="Optional (min 6)"
                            className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
                >
                  <span>{loading ? 'Initializing Workspace...' : 'Initialize & Enter MediCare'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 text-blue-700 text-sm font-medium">
                <Lock className="w-4 h-4" />
                <span>Staff Portal Sign In</span>
              </div>
              <h2 className="mt-2 text-2xl font-bold text-slate-900">Sign in to MediCare</h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Enter your hospital staff email and password to continue.
              </p>

              {error && (
                <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-800">
                  {error}
                </div>
              )}

              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Staff Email
                  </label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    placeholder="name@medicare.local"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    placeholder="Enter your password"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
                >
                  <span>{loading ? 'Signing in...' : 'Sign In'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-slate-200 flex items-start gap-2.5 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                <span>
                  Role-based permissions are verified on the server. Administrators can add Doctor
                  and Receptionist accounts under Staff & Access.
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
